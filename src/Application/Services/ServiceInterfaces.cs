using Application.DTOs;
using Domain.Entities;

namespace Application.Services;

public interface IVideoProjectService
{
    Task<IReadOnlyCollection<VideoProjectResponse>> ListAsync(CancellationToken cancellationToken);
    Task<VideoProjectResponse> CreateAsync(CreateVideoProjectRequest request, CancellationToken cancellationToken);
    Task<VideoProjectResponse> GetAsync(Guid id, CancellationToken cancellationToken);
    Task<VideoProjectResponse> AddAssetAsync(Guid id, UploadVideoAssetRequest request, CancellationToken cancellationToken);
    Task<VideoProjectResponse> GenerateStoryboardAsync(Guid id, GenerateStoryboardRequest request, CancellationToken cancellationToken);
    Task<RenderStatusResponse> GetStatusAsync(Guid id, CancellationToken cancellationToken);
    Task<string> GetDownloadUrlAsync(Guid id, CancellationToken cancellationToken);
}

public interface IAssetStorageService
{
    Task<string> UploadAsync(string objectName, string mimeType, Stream content, CancellationToken cancellationToken);
    Task<string> GetPresignedUrlAsync(string objectName, TimeSpan expiresIn, CancellationToken cancellationToken);
    Task<StoredAssetFile?> ReadAsync(string objectNameOrUrl, CancellationToken cancellationToken);
}

public sealed record StoredAssetFile(string FileName, string MimeType, byte[] Content);

public interface IStoryboardGeneratorService
{
    Task<string> GenerateAsync(VideoProject project, IReadOnlyCollection<VideoAsset> assets, string? instructions, CancellationToken cancellationToken);
}

public interface IGeminiService
{
    Task<string> GenerateStoryboardAsync(VideoProject project, IReadOnlyCollection<VideoAsset> assets, string? instructions, CancellationToken cancellationToken);
    Task<string> GenerateCaptionAsync(VideoProject project, string sceneDescription, CancellationToken cancellationToken);
    Task<string> GenerateVideoTitleAsync(VideoProject project, CancellationToken cancellationToken);
    Task<string> GenerateProductSummaryAsync(VideoProject project, CancellationToken cancellationToken);
    Task<string> AnalyzeProductImagesAsync(IReadOnlyCollection<VideoAsset> assets, CancellationToken cancellationToken);
    Task<string> GeneratePromptForRemotionAsync(VideoProject project, string storyboardJson, CancellationToken cancellationToken);
}

public interface IRemotionRenderService
{
    Task<string> RenderAsync(VideoProject project, RenderJob job, string storyboardJson, IProgress<int> progress, CancellationToken cancellationToken);
}

public interface IRenderJobService
{
    Task<RenderStatusResponse> QueueRenderAsync(Guid videoProjectId, RenderVideoRequest request, CancellationToken cancellationToken);
}
