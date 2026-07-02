namespace Domain.Entities;

public sealed class RenderJob
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid VideoProjectId { get; set; }
    public RenderJobStatus Status { get; set; } = RenderJobStatus.Queued;
    public int Progress { get; set; }
    public string? ErrorMessage { get; set; }
    public string? OutputPath { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? FinishedAt { get; set; }
}

public enum RenderJobStatus
{
    Queued,
    Running,
    Completed,
    Failed
}
