using System.Threading.Channels;
using Application.Abstractions;

namespace Infrastructure.Rendering;

public sealed class RenderTaskQueue : IRenderTaskQueue
{
    private readonly Channel<RenderTask> _queue = Channel.CreateUnbounded<RenderTask>();

    public ValueTask QueueAsync(RenderTask task, CancellationToken cancellationToken)
        => _queue.Writer.WriteAsync(task, cancellationToken);

    public ValueTask<RenderTask> DequeueAsync(CancellationToken cancellationToken)
        => _queue.Reader.ReadAsync(cancellationToken);
}
