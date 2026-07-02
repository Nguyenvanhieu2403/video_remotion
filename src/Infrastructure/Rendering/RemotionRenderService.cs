using System.Diagnostics;
using System.Text.Json;
using System.Text.Json.Nodes;
using Application.Services;
using Domain.Entities;
using Infrastructure.Services;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Infrastructure.Rendering;

public sealed class RemotionRenderService(
    IOptions<RemotionOptions> options,
    IAssetStorageService storage,
    ILogger<RemotionRenderService> logger) : IRemotionRenderService
{
    private readonly RemotionOptions _options = options.Value;

    public async Task<string> RenderAsync(VideoProject project, RenderJob job, string storyboardJson, IProgress<int> progress, CancellationToken cancellationToken)
    {
        var rendererDir = Path.GetFullPath(_options.RendererDirectory, AppContext.BaseDirectory);
        var inputDir = Path.Combine(rendererDir, "input");
        var outputDir = Path.Combine(rendererDir, _options.OutputDirectory);
        Directory.CreateDirectory(inputDir);
        Directory.CreateDirectory(outputDir);

        var inputPath = Path.Combine(inputDir, $"{project.Id:N}-{job.Id:N}.json");
        var outputPath = Path.Combine(outputDir, $"{project.Id:N}-{job.Id:N}.mp4");
        var normalizedStoryboardJson = await EnrichStoryboardAssetsAsync(storyboardJson, project, rendererDir, cancellationToken);
        await File.WriteAllTextAsync(inputPath, normalizedStoryboardJson, cancellationToken);

        progress.Report(15);
        var startInfo = new ProcessStartInfo
        {
            FileName = _options.NodeExecutable,
            WorkingDirectory = rendererDir,
            RedirectStandardError = true,
            RedirectStandardOutput = true
        };
        startInfo.ArgumentList.Add(_options.RenderScript);
        startInfo.ArgumentList.Add("--input");
        startInfo.ArgumentList.Add(inputPath);
        startInfo.ArgumentList.Add("--output");
        startInfo.ArgumentList.Add(outputPath);

        using var process = Process.Start(startInfo) ?? throw new InvalidOperationException("Could not start Remotion render process.");
        var stdoutTask = process.StandardOutput.ReadToEndAsync(cancellationToken);
        var stderrTask = process.StandardError.ReadToEndAsync(cancellationToken);
        await process.WaitForExitAsync(cancellationToken);

        var stdout = await stdoutTask;
        var stderr = await stderrTask;
        logger.LogInformation("Remotion stdout: {Stdout}", stdout);
        if (process.ExitCode != 0)
        {
            throw new InvalidOperationException($"Remotion render failed: {stderr}");
        }

        progress.Report(85);
        await using var stream = File.OpenRead(outputPath);
        var objectName = $"{project.Id:N}/outputs/{Path.GetFileName(outputPath)}";
        var storedPath = await storage.UploadAsync(objectName, "video/mp4", stream, cancellationToken);
        progress.Report(100);
        return storedPath;
    }

    private async Task<string> EnrichStoryboardAssetsAsync(string storyboardJson, VideoProject project, string rendererDir, CancellationToken cancellationToken)
    {
        var root = JsonNode.Parse(storyboardJson)?.AsObject()
            ?? throw new InvalidOperationException("Storyboard JSON must be an object.");

        var assets = new JsonArray();
        foreach (var asset in project.Assets.OrderBy(asset => asset.CreatedAt))
        {
            var assetRef = ResolveAssetRef(project, asset);
            var renderUrl = await PrepareRemotionAssetAsync(project, asset, assetRef, rendererDir, cancellationToken);
            assets.Add(new JsonObject
            {
                ["assetRef"] = assetRef,
                ["id"] = assetRef,
                ["type"] = asset.AssetType.ToString(),
                ["fileUrl"] = renderUrl,
                ["url"] = renderUrl,
                ["fileName"] = asset.FileName,
                ["mimeType"] = asset.MimeType
            });
        }

        root["assets"] = assets;
        return root.ToJsonString(new JsonSerializerOptions { WriteIndented = true });
    }

    private async Task<string> PrepareRemotionAssetAsync(VideoProject project, VideoAsset asset, string assetRef, string rendererDir, CancellationToken cancellationToken)
    {
        if (!asset.MimeType.StartsWith("image/", StringComparison.OrdinalIgnoreCase))
        {
            return asset.FileUrl;
        }

        var storedFile = await storage.ReadAsync(asset.FileUrl, cancellationToken);
        if (storedFile is null)
        {
            logger.LogWarning("Could not materialize asset {AssetRef} for Remotion. Falling back to URL {FileUrl}", assetRef, asset.FileUrl);
            return asset.FileUrl;
        }

        var extension = Path.GetExtension(asset.FileName);
        if (string.IsNullOrWhiteSpace(extension))
        {
            extension = ExtensionFromMimeType(storedFile.MimeType);
        }

        var safeFileName = $"{assetRef}{extension}";
        var relativePath = Path.Combine("render-assets", project.Id.ToString("N"), safeFileName);
        var publicPath = Path.Combine(rendererDir, "public", relativePath);
        Directory.CreateDirectory(Path.GetDirectoryName(publicPath)!);
        await File.WriteAllBytesAsync(publicPath, storedFile.Content, cancellationToken);

        return relativePath.Replace('\\', '/');
    }

    private static string ExtensionFromMimeType(string mimeType)
        => mimeType.ToLowerInvariant() switch
        {
            "image/jpeg" => ".jpg",
            "image/png" => ".png",
            "image/webp" => ".webp",
            "image/gif" => ".gif",
            "image/svg+xml" => ".svg",
            _ => ".img"
        };

    private static string ResolveAssetRef(VideoProject project, VideoAsset asset)
    {
        if (!string.IsNullOrWhiteSpace(asset.AssetRef))
        {
            return asset.AssetRef;
        }

        var index = project.Assets
            .OrderBy(existing => existing.CreatedAt)
            .Where(existing => existing.AssetType == asset.AssetType)
            .TakeWhile(existing => existing.Id != asset.Id)
            .Count() + 1;

        return asset.AssetType switch
        {
            VideoAssetType.ProductImage => $"product-image-{index}",
            VideoAssetType.ReferenceImage => $"reference-image-{index}",
            VideoAssetType.Logo => $"logo-{index}",
            VideoAssetType.Audio => $"audio-{index}",
            _ => $"asset-{index}"
        };
    }
}
