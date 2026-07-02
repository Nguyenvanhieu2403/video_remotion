using System.Text.Json;
using Application.Services;
using Domain.Entities;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Services;

public sealed class StoryboardGeneratorService(
    IGeminiService geminiService,
    ILogger<StoryboardGeneratorService> logger) : IStoryboardGeneratorService
{
    private const int MaxAttempts = 3;

    public async Task<string> GenerateAsync(VideoProject project, IReadOnlyCollection<VideoAsset> assets, string? instructions, CancellationToken cancellationToken)
    {
        Exception? lastError = null;

        for (var attempt = 1; attempt <= MaxAttempts; attempt++)
        {
            try
            {
                var geminiText = await geminiService.GenerateStoryboardAsync(project, assets, instructions, cancellationToken);
                var json = ExtractJson(geminiText);
                ValidateStoryboardJson(json, project);
                return NormalizeJson(json);
            }
            catch (Exception ex) when (attempt < MaxAttempts)
            {
                lastError = ex;
                logger.LogWarning(ex, "Gemini storyboard JSON was invalid on attempt {Attempt}. Retrying.", attempt);
            }
        }

        throw new InvalidOperationException("Gemini did not return a valid storyboard JSON after 3 attempts.", lastError);
    }

    private static string ExtractJson(string text)
    {
        var trimmed = text.Trim();
        if (trimmed.StartsWith("```", StringComparison.Ordinal))
        {
            var firstLineEnd = trimmed.IndexOf('\n');
            var lastFence = trimmed.LastIndexOf("```", StringComparison.Ordinal);
            if (firstLineEnd >= 0 && lastFence > firstLineEnd)
            {
                return trimmed[(firstLineEnd + 1)..lastFence].Trim();
            }
        }

        var firstObject = trimmed.IndexOf('{');
        var lastObject = trimmed.LastIndexOf('}');
        if (firstObject >= 0 && lastObject > firstObject)
        {
            return trimmed[firstObject..(lastObject + 1)].Trim();
        }

        throw new JsonException("Gemini response did not contain a JSON object.");
    }

    private static void ValidateStoryboardJson(string json, VideoProject project)
    {
        using var document = JsonDocument.Parse(json);
        var root = document.RootElement;
        RequireString(root, "title");
        RequireNumber(root, "durationSeconds");
        RequireString(root, "aspectRatio");
        RequireString(root, "style");

        if (root.GetProperty("durationSeconds").GetInt32() != project.DurationSeconds)
        {
            throw new JsonException("Storyboard durationSeconds must match the requested project duration.");
        }

        if (!string.Equals(root.GetProperty("aspectRatio").GetString(), project.AspectRatio, StringComparison.Ordinal))
        {
            throw new JsonException("Storyboard aspectRatio must match the requested project aspect ratio.");
        }

        if (!root.TryGetProperty("scenes", out var scenes) || scenes.ValueKind != JsonValueKind.Array || scenes.GetArrayLength() == 0)
        {
            throw new JsonException("Storyboard scenes must be a non-empty array.");
        }

        foreach (var scene in scenes.EnumerateArray())
        {
            RequireNumber(scene, "index");
            RequireNumber(scene, "start");
            RequireNumber(scene, "end");
            RequireString(scene, "type");
            RequireString(scene, "headline");
            RequireString(scene, "description");
            RequireString(scene, "animation");
            RequireString(scene, "caption");
            if (!scene.TryGetProperty("assetRefs", out var assetRefs) || assetRefs.ValueKind != JsonValueKind.Array)
            {
                throw new JsonException("Each scene must contain assetRefs array.");
            }
        }

        if (!root.TryGetProperty("cta", out var cta) || cta.ValueKind != JsonValueKind.Object)
        {
            throw new JsonException("Storyboard must contain cta object.");
        }

        RequireString(cta, "text");
        RequireString(cta, "position");
    }

    private static string NormalizeJson(string json)
    {
        using var document = JsonDocument.Parse(json);
        return JsonSerializer.Serialize(document.RootElement, new JsonSerializerOptions { WriteIndented = true });
    }

    private static void RequireString(JsonElement element, string propertyName)
    {
        if (!element.TryGetProperty(propertyName, out var property) || property.ValueKind != JsonValueKind.String || string.IsNullOrWhiteSpace(property.GetString()))
        {
            throw new JsonException($"Required string property '{propertyName}' is missing or empty.");
        }
    }

    private static void RequireNumber(JsonElement element, string propertyName)
    {
        if (!element.TryGetProperty(propertyName, out var property) || property.ValueKind is not JsonValueKind.Number)
        {
            throw new JsonException($"Required number property '{propertyName}' is missing.");
        }
    }
}
