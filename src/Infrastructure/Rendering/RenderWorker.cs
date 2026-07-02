using Application.Abstractions;
using Application.Services;
using Domain.Entities;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Rendering;

public sealed class RenderWorker(
    IRenderTaskQueue queue,
    IServiceScopeFactory scopeFactory,
    ILogger<RenderWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            var task = await queue.DequeueAsync(stoppingToken);
            using var scope = scopeFactory.CreateScope();
            var projects = scope.ServiceProvider.GetRequiredService<IVideoProjectRepository>();
            var jobs = scope.ServiceProvider.GetRequiredService<IRenderJobRepository>();
            var renderer = scope.ServiceProvider.GetRequiredService<IRemotionRenderService>();

            var project = await projects.GetAsync(task.VideoProjectId, stoppingToken);
            var job = await jobs.GetAsync(task.RenderJobId, stoppingToken);
            if (project is null || job is null)
            {
                logger.LogWarning("Skipping render task with missing project/job. Project={ProjectId} Job={JobId}", task.VideoProjectId, task.RenderJobId);
                continue;
            }

            try
            {
                job.Status = RenderJobStatus.Running;
                job.Progress = 5;
                await jobs.UpdateAsync(job, stoppingToken);

                var progress = new Progress<int>(value =>
                {
                    job.Progress = value;
                    _ = jobs.UpdateAsync(job, CancellationToken.None);
                });
                var output = await renderer.RenderAsync(project, job, task.StoryboardJson, progress, stoppingToken);

                job.Status = RenderJobStatus.Completed;
                job.Progress = 100;
                job.OutputPath = output;
                job.FinishedAt = DateTimeOffset.UtcNow;
                project.OutputVideoUrl = output;
                project.Status = VideoProjectStatus.Completed;
                project.UpdatedAt = DateTimeOffset.UtcNow;
                await jobs.UpdateAsync(job, stoppingToken);
                await projects.UpdateAsync(project, stoppingToken);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Render failed for project {ProjectId}", project.Id);
                job.Status = RenderJobStatus.Failed;
                job.ErrorMessage = ex.Message;
                job.FinishedAt = DateTimeOffset.UtcNow;
                project.Status = VideoProjectStatus.Failed;
                project.UpdatedAt = DateTimeOffset.UtcNow;
                await jobs.UpdateAsync(job, CancellationToken.None);
                await projects.UpdateAsync(project, CancellationToken.None);
            }
        }
    }
}
