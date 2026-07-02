using Application.Abstractions;
using Application.DTOs;
using Domain.Entities;

namespace Application.Services;

public sealed class RenderJobService(
    IVideoProjectRepository projects,
    IRenderJobRepository renderJobs,
    IRenderTaskQueue queue) : IRenderJobService
{
    public async Task<RenderStatusResponse> QueueRenderAsync(Guid videoProjectId, RenderVideoRequest request, CancellationToken cancellationToken)
    {
        var project = await projects.GetAsync(videoProjectId, cancellationToken)
            ?? throw new KeyNotFoundException($"Video project {videoProjectId} was not found.");

        var storyboard = string.IsNullOrWhiteSpace(request.StoryboardJson)
            ? project.StoryboardJson
            : request.StoryboardJson;

        if (string.IsNullOrWhiteSpace(storyboard))
        {
            throw new InvalidOperationException("Generate or provide a storyboard before rendering.");
        }

        project.StoryboardJson = storyboard;
        project.Status = VideoProjectStatus.Rendering;
        project.UpdatedAt = DateTimeOffset.UtcNow;
        await projects.UpdateAsync(project, cancellationToken);

        var job = await renderJobs.AddAsync(new RenderJob { VideoProjectId = videoProjectId }, cancellationToken);
        project.RenderJobs.Add(job);
        await queue.QueueAsync(new RenderTask(videoProjectId, job.Id, storyboard), cancellationToken);

        return new RenderStatusResponse(job.Id, videoProjectId, job.Status, job.Progress, null, project.OutputVideoUrl, job.FinishedAt);
    }
}
