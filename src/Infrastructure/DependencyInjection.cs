using Application.Abstractions;
using Application.Services;
using Infrastructure.Rendering;
using Infrastructure.Repositories;
using Infrastructure.Services;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<StorageOptions>(configuration.GetSection("Storage"));
        services.Configure<GeminiOptions>(configuration.GetSection("Gemini"));
        services.Configure<RemotionOptions>(configuration.GetSection("Remotion"));
        services.AddSingleton<IVideoProjectRepository, InMemoryVideoProjectRepository>();
        services.AddSingleton<IRenderJobRepository, InMemoryRenderJobRepository>();
        services.AddSingleton<IRenderTaskQueue, RenderTaskQueue>();
        services.AddSingleton<IAssetStorageService, LocalAssetStorageService>();
        services.AddHttpClient<IGeminiService, GeminiService>();
        services.AddScoped<IStoryboardGeneratorService, StoryboardGeneratorService>();
        services.AddSingleton<IRemotionRenderService, RemotionRenderService>();
        services.AddHostedService<RenderWorker>();
        return services;
    }
}
