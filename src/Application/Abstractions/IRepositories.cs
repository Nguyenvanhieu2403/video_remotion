using Domain.Entities;

namespace Application.Abstractions;

public interface IVideoProjectRepository
{
    Task<IReadOnlyCollection<VideoProject>> ListAsync(CancellationToken cancellationToken);
    Task<VideoProject?> GetAsync(Guid id, CancellationToken cancellationToken);
    Task<VideoProject> AddAsync(VideoProject project, CancellationToken cancellationToken);
    Task UpdateAsync(VideoProject project, CancellationToken cancellationToken);
}

public interface IRenderJobRepository
{
    Task<RenderJob> AddAsync(RenderJob job, CancellationToken cancellationToken);
    Task<RenderJob?> GetAsync(Guid id, CancellationToken cancellationToken);
    Task<RenderJob?> GetLatestForProjectAsync(Guid videoProjectId, CancellationToken cancellationToken);
    Task UpdateAsync(RenderJob job, CancellationToken cancellationToken);
}
