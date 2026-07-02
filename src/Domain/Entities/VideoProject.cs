namespace Domain.Entities;

public sealed class VideoProject
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Title { get; set; } = string.Empty;
    public string ProductName { get; set; } = string.Empty;
    public string ProductDescription { get; set; } = string.Empty;
    public string Tone { get; set; } = "modern";
    public int DurationSeconds { get; set; } = 15;
    public string AspectRatio { get; set; } = "9:16";
    public VideoProjectStatus Status { get; set; } = VideoProjectStatus.Draft;
    public string? StoryboardJson { get; set; }
    public string? OutputVideoUrl { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    public List<VideoAsset> Assets { get; set; } = [];
    public List<VideoScene> Scenes { get; set; } = [];
    public List<RenderJob> RenderJobs { get; set; } = [];
}

public enum VideoProjectStatus
{
    Draft,
    AssetsUploaded,
    StoryboardGenerated,
    Rendering,
    Completed,
    Failed
}
