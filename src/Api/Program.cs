using System.Net;
using System.Text.Json.Serialization;
using Application;
using Application.DTOs;
using Application.Services;
using Infrastructure;
using Infrastructure.Services;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });
builder.Services.AddCors(options =>
{
    options.AddPolicy("Angular", policy =>
        policy.WithOrigins(builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? ["http://localhost:4200"])
            .AllowAnyHeader()
            .AllowAnyMethod());
});
builder.Services.AddApplicationServices();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddProblemDetails();

var app = builder.Build();

app.UseExceptionHandler(exceptionApp =>
{
    exceptionApp.Run(async context =>
    {
        var exception = context.Features.Get<Microsoft.AspNetCore.Diagnostics.IExceptionHandlerFeature>()?.Error;
        context.Response.ContentType = "application/problem+json";
        context.Response.StatusCode = exception switch
        {
            ArgumentException or InvalidOperationException => (int)HttpStatusCode.BadRequest,
            KeyNotFoundException => (int)HttpStatusCode.NotFound,
            _ => (int)HttpStatusCode.InternalServerError
        };

        await context.Response.WriteAsJsonAsync(new
        {
            title = exception?.GetType().Name ?? "ServerError",
            status = context.Response.StatusCode,
            detail = exception?.Message
        });
    });
});

app.UseCors("Angular");

var storageOptions = app.Services.GetRequiredService<IOptions<StorageOptions>>().Value;
Directory.CreateDirectory(storageOptions.LocalPath);
app.MapGet("/api/files/{**objectName}", async (string objectName, IAssetStorageService storage, CancellationToken cancellationToken) =>
{
    var decoded = Uri.UnescapeDataString(objectName);
    var file = await storage.ReadAsync(decoded, cancellationToken);
    return file is null ? Results.NotFound() : Results.File(file.Content, contentType: file.MimeType, fileDownloadName: file.FileName);
});
app.MapControllers();
app.MapGet("/health", () => Results.Ok(new { status = "ok", service = "ai-video-generator-api" }));
app.Run();
