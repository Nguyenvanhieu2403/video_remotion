using System.Collections.Concurrent;
using Application.Abstractions;
using Domain.Entities;

namespace Infrastructure.Repositories;

public sealed class InMemoryVideoProjectRepository : IVideoProjectRepository
{
    private readonly ConcurrentDictionary<Guid, VideoProject> _items = new();

    public Task<IReadOnlyCollection<VideoProject>> ListAsync(CancellationToken cancellationToken)
        => Task.FromResult<IReadOnlyCollection<VideoProject>>(_items.Values.ToArray());

    public Task<VideoProject?> GetAsync(Guid id, CancellationToken cancellationToken)
    {
        _items.TryGetValue(id, out var project);
        return Task.FromResult(project);
    }

    public Task<VideoProject> AddAsync(VideoProject project, CancellationToken cancellationToken)
    {
        _items[project.Id] = project;
        return Task.FromResult(project);
    }

    public Task UpdateAsync(VideoProject project, CancellationToken cancellationToken)
    {
        _items[project.Id] = project;
        return Task.CompletedTask;
    }
}
