using Domain.Entities;

namespace Application.DTOs;

public sealed record CreateVideoProjectRequest(
    string Title,
    string ProductName,
    string ProductDescription,
    string Tone,
    int DurationSeconds,
    string AspectRatio);

public sealed record UploadVideoAssetRequest(
    VideoAssetType AssetType,
    string FileName,
    string MimeType,
    string Base64Content);

public sealed record GenerateStoryboardRequest(string? Instructions);

public sealed record RenderVideoRequest(string? StoryboardJson);

public sealed record VideoAssetResponse(
    Guid Id,
    VideoAssetType AssetType,
    string AssetRef,
    string FileName,
    string FileUrl,
    string MimeType,
    DateTimeOffset CreatedAt);

public sealed record VideoProjectResponse(
    Guid Id,
    string Title,
    string ProductName,
    string ProductDescription,
    string Tone,
    int DurationSeconds,
    string AspectRatio,
    VideoProjectStatus Status,
    string? StoryboardJson,
    string? OutputVideoUrl,
    DateTimeOffset CreatedAt,
    DateTimeOffset UpdatedAt,
    IReadOnlyCollection<VideoAssetResponse> Assets);

public sealed record RenderStatusResponse(
    Guid? RenderJobId,
    Guid VideoProjectId,
    RenderJobStatus? Status,
    int Progress,
    string? ErrorMessage,
    string? OutputVideoUrl,
    DateTimeOffset? FinishedAt);
