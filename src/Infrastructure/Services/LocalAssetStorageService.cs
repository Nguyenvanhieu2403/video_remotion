using Application.Services;
using Microsoft.Extensions.Options;

namespace Infrastructure.Services;

public sealed class LocalAssetStorageService(IOptions<StorageOptions> options) : IAssetStorageService
{
    private readonly StorageOptions _options = options.Value;

    public async Task<string> UploadAsync(string objectName, string mimeType, Stream content, CancellationToken cancellationToken)
    {
        var relative = objectName.Replace('\\', '/');
        var path = Path.Combine(_options.LocalPath, relative.Replace('/', Path.DirectorySeparatorChar));
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        await using var file = File.Create(path);
        await content.CopyToAsync(file, cancellationToken);
        return await GetPresignedUrlAsync(relative, TimeSpan.FromHours(1), cancellationToken);
    }

    public Task<string> GetPresignedUrlAsync(string objectName, TimeSpan expiresIn, CancellationToken cancellationToken)
    {
        if (Uri.TryCreate(objectName, UriKind.Absolute, out _))
        {
            return Task.FromResult(objectName);
        }

        var encoded = Uri.EscapeDataString(objectName);
        var url = $"{_options.PublicBaseUrl.TrimEnd('/')}/api/files/{encoded}";
        return Task.FromResult(url);
    }

    public async Task<StoredAssetFile?> ReadAsync(string objectNameOrUrl, CancellationToken cancellationToken)
    {
        var objectName = ExtractObjectName(objectNameOrUrl);
        var path = Path.Combine(_options.LocalPath, objectName.Replace('/', Path.DirectorySeparatorChar));
        if (!File.Exists(path))
        {
            return null;
        }

        var bytes = await File.ReadAllBytesAsync(path, cancellationToken);
        return new StoredAssetFile(Path.GetFileName(path), GetContentType(path), bytes);
    }

    private static string ExtractObjectName(string objectNameOrUrl)
    {
        if (Uri.TryCreate(objectNameOrUrl, UriKind.Absolute, out var uri))
        {
            const string filesPrefix = "/api/files/";
            var path = uri.AbsolutePath;
            if (path.StartsWith(filesPrefix, StringComparison.OrdinalIgnoreCase))
            {
                return Uri.UnescapeDataString(path[filesPrefix.Length..]);
            }
        }

        return objectNameOrUrl.Replace('\\', '/').TrimStart('/');
    }

    private static string GetContentType(string path)
    {
        var ext = Path.GetExtension(path).ToLowerInvariant();
        return ext switch
        {
            ".png" => "image/png",
            ".jpg" or ".jpeg" => "image/jpeg",
            ".webp" => "image/webp",
            ".gif" => "image/gif",
            ".mp4" => "video/mp4",
            ".mp3" => "audio/mpeg",
            _ => "application/octet-stream"
        };
    }
}
