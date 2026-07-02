using Application.DTOs;
using Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/videos")]
public sealed class VideosController(IVideoProjectService videoProjects, IRenderJobService renderJobs) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyCollection<VideoProjectResponse>>> List(CancellationToken cancellationToken)
        => Ok(await videoProjects.ListAsync(cancellationToken));

    [HttpPost("create")]
    public async Task<ActionResult<VideoProjectResponse>> Create(CreateVideoProjectRequest request, CancellationToken cancellationToken)
    {
        var project = await videoProjects.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(Get), new { id = project.Id }, project);
    }

    [HttpPost("{id:guid}/upload-assets")]
    public async Task<ActionResult<VideoProjectResponse>> UploadAssets(Guid id, UploadVideoAssetRequest request, CancellationToken cancellationToken)
        => Ok(await videoProjects.AddAssetAsync(id, request, cancellationToken));

    [HttpPost("{id:guid}/generate-storyboard")]
    public async Task<ActionResult<VideoProjectResponse>> GenerateStoryboard(Guid id, GenerateStoryboardRequest request, CancellationToken cancellationToken)
        => Ok(await videoProjects.GenerateStoryboardAsync(id, request, cancellationToken));

    [HttpPost("{id:guid}/render")]
    public async Task<ActionResult<RenderStatusResponse>> Render(Guid id, RenderVideoRequest request, CancellationToken cancellationToken)
        => Accepted(await renderJobs.QueueRenderAsync(id, request, cancellationToken));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<VideoProjectResponse>> Get(Guid id, CancellationToken cancellationToken)
        => Ok(await videoProjects.GetAsync(id, cancellationToken));

    [HttpGet("{id:guid}/status")]
    public async Task<ActionResult<RenderStatusResponse>> Status(Guid id, CancellationToken cancellationToken)
        => Ok(await videoProjects.GetStatusAsync(id, cancellationToken));

    [HttpGet("{id:guid}/download")]
    public async Task<ActionResult<object>> Download(Guid id, CancellationToken cancellationToken)
        => Ok(new { url = await videoProjects.GetDownloadUrlAsync(id, cancellationToken) });
}
