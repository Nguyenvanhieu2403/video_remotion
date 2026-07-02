using System.Collections.Concurrent;
using Application.Abstractions;
using Domain.Entities;

namespace Infrastructure.Repositories;

public sealed class InMemoryRenderJobRepository : IRenderJobRepository
{
    private readonly ConcurrentDictionary<Guid, RenderJob> _items = new();

    public Task<RenderJob> AddAsync(RenderJob job, CancellationToken cancellationToken)
    {
        _items[job.Id] = job;
        return Task.FromResult(job);
    }

    public Task<RenderJob?> GetAsync(Guid id, CancellationToken cancellationToken)
    {
        _items.TryGetValue(id, out var job);
        return Task.FromResult(job);
    }

    public Task<RenderJob?> GetLatestForProjectAsync(Guid videoProjectId, CancellationToken cancellationToken)
    {
        var job = _items.Values
            .Where(x => x.VideoProjectId == videoProjectId)
            .OrderByDescending(x => x.CreatedAt)
            .FirstOrDefault();
        return Task.FromResult(job);
    }

    public Task UpdateAsync(RenderJob job, CancellationToken cancellationToken)
    {
        _items[job.Id] = job;
        return Task.CompletedTask;
    }
}
