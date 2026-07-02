namespace Application.Abstractions;

public interface IRenderTaskQueue
{
    ValueTask QueueAsync(RenderTask task, CancellationToken cancellationToken);
    ValueTask<RenderTask> DequeueAsync(CancellationToken cancellationToken);
}

public sealed record RenderTask(Guid VideoProjectId, Guid RenderJobId, string StoryboardJson);
