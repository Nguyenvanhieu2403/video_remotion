using System.Text;
using Application.Abstractions;
using Application.DTOs;
using Domain.Entities;

namespace Application.Services;

public sealed class VideoProjectService(
    IVideoProjectRepository projects,
    IRenderJobRepository renderJobs,
    IAssetStorageService storage,
    IStoryboardGeneratorService storyboardGenerator) : IVideoProjectService
{
    public async Task<IReadOnlyCollection<VideoProjectResponse>> ListAsync(CancellationToken cancellationToken)
    {
        var items = await projects.ListAsync(cancellationToken);
        return items.OrderByDescending(x => x.CreatedAt).Select(Map).ToArray();
    }

    public async Task<VideoProjectResponse> CreateAsync(CreateVideoProjectRequest request, CancellationToken cancellationToken)
    {
        ValidateCreate(request);
        var project = new VideoProject
        {
            Title = request.Title.Trim(),
            ProductName = request.ProductName.Trim(),
            ProductDescription = request.ProductDescription.Trim(),
            Tone = request.Tone.Trim(),
            DurationSeconds = request.DurationSeconds,
            AspectRatio = request.AspectRatio.Trim()
        };

        await projects.AddAsync(project, cancellationToken);
        return Map(project);
    }

    public async Task<VideoProjectResponse> GetAsync(Guid id, CancellationToken cancellationToken)
        => Map(await GetProjectOrThrow(id, cancellationToken));

    public async Task<VideoProjectResponse> AddAssetAsync(Guid id, UploadVideoAssetRequest request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.FileName) || string.IsNullOrWhiteSpace(request.Base64Content))
        {
            throw new ArgumentException("FileName and Base64Content are required.");
        }

        var project = await GetProjectOrThrow(id, cancellationToken);
        var bytes = Convert.FromBase64String(request.Base64Content);
        await using var stream = new MemoryStream(bytes);
        var safeName = $"{project.Id:N}/{Guid.NewGuid():N}-{Path.GetFileName(request.FileName)}";
        var url = await storage.UploadAsync(safeName, request.MimeType, stream, cancellationToken);
        var assetRef = GenerateAssetRef(project.Assets, request.AssetType);

        project.Assets.Add(new VideoAsset
        {
            VideoProjectId = project.Id,
            AssetType = request.AssetType,
            AssetRef = assetRef,
            FileName = request.FileName,
            FileUrl = url,
            MimeType = request.MimeType
        });
        project.Status = VideoProjectStatus.AssetsUploaded;
        Touch(project);
        await projects.UpdateAsync(project, cancellationToken);
        return Map(project);
    }

    public async Task<VideoProjectResponse> GenerateStoryboardAsync(Guid id, GenerateStoryboardRequest request, CancellationToken cancellationToken)
    {
        var project = await GetProjectOrThrow(id, cancellationToken);
        project.StoryboardJson = await storyboardGenerator.GenerateAsync(project, project.Assets, request.Instructions, cancellationToken);
        project.Status = VideoProjectStatus.StoryboardGenerated;
        Touch(project);
        await projects.UpdateAsync(project, cancellationToken);
        return Map(project);
    }

    public async Task<RenderStatusResponse> GetStatusAsync(Guid id, CancellationToken cancellationToken)
    {
        var project = await GetProjectOrThrow(id, cancellationToken);
        var job = await renderJobs.GetLatestForProjectAsync(id, cancellationToken);
        return new RenderStatusResponse(job?.Id, id, job?.Status, job?.Progress ?? 0, job?.ErrorMessage, project.OutputVideoUrl, job?.FinishedAt);
    }

    public async Task<string> GetDownloadUrlAsync(Guid id, CancellationToken cancellationToken)
    {
        var project = await GetProjectOrThrow(id, cancellationToken);
        if (string.IsNullOrWhiteSpace(project.OutputVideoUrl))
        {
            throw new InvalidOperationException("Video output is not available yet.");
        }

        return await storage.GetPresignedUrlAsync(project.OutputVideoUrl, TimeSpan.FromHours(1), cancellationToken);
    }

    private async Task<VideoProject> GetProjectOrThrow(Guid id, CancellationToken cancellationToken)
        => await projects.GetAsync(id, cancellationToken) ?? throw new KeyNotFoundException($"Video project {id} was not found.");

    private static void ValidateCreate(CreateVideoProjectRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.ProductName)) throw new ArgumentException("ProductName is required.");
        if (request.DurationSeconds is < 5 or > 120) throw new ArgumentException("DurationSeconds must be between 5 and 120.");
        if (request.AspectRatio is not ("9:16" or "1:1" or "16:9")) throw new ArgumentException("AspectRatio must be 9:16, 1:1, or 16:9.");
    }

    private static void Touch(VideoProject project) => project.UpdatedAt = DateTimeOffset.UtcNow;

    private static string GenerateAssetRef(IReadOnlyCollection<VideoAsset> existingAssets, VideoAssetType assetType)
    {
        var index = existingAssets.Count(asset => asset.AssetType == assetType) + 1;
        return assetType switch
        {
            VideoAssetType.ProductImage => $"product-image-{index}",
            VideoAssetType.ReferenceImage => $"reference-image-{index}",
            VideoAssetType.Logo => $"logo-{index}",
            VideoAssetType.Audio => $"audio-{index}",
            _ => $"asset-{index}"
        };
    }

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

    private static VideoProjectResponse Map(VideoProject project)
        => new(
            project.Id,
            project.Title,
            project.ProductName,
            project.ProductDescription,
            project.Tone,
            project.DurationSeconds,
            project.AspectRatio,
            project.Status,
            project.StoryboardJson,
            project.OutputVideoUrl,
            project.CreatedAt,
            project.UpdatedAt,
            project.Assets.Select(a => new VideoAssetResponse(a.Id, a.AssetType, ResolveAssetRef(project, a), a.FileName, a.FileUrl, a.MimeType, a.CreatedAt)).ToArray());
}
