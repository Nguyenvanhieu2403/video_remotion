using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Application.Services;
using Domain.Entities;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Infrastructure.Services;

public sealed class GeminiService(
    HttpClient httpClient,
    IOptions<GeminiOptions> options,
    IConfiguration configuration,
    IAssetStorageService storage,
    ILogger<GeminiService> logger) : IGeminiService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    private readonly GeminiOptions _options = options.Value;

    public Task<string> GenerateStoryboardAsync(VideoProject project, IReadOnlyCollection<VideoAsset> assets, string? instructions, CancellationToken cancellationToken)
        => GenerateWithGeminiAsync(_options.VisionModel, PromptBuilder.BuildStoryboardPrompt(project, assets, instructions), assets.Where(IsVisionAsset).ToArray(), cancellationToken);

    public Task<string> GenerateCaptionAsync(VideoProject project, string sceneDescription, CancellationToken cancellationToken)
        => GenerateWithGeminiAsync(_options.CaptionModel, PromptBuilder.BuildCaptionPrompt(project, sceneDescription), [], cancellationToken);

    public Task<string> GenerateVideoTitleAsync(VideoProject project, CancellationToken cancellationToken)
        => GenerateWithGeminiAsync(_options.CaptionModel, $"Return only valid JSON with shape: {{\"title\":\"string\"}}. ProductName: {project.ProductName}. ProductDescription: {project.ProductDescription}. Tone: {project.Tone}.", [], cancellationToken);

    public Task<string> GenerateProductSummaryAsync(VideoProject project, CancellationToken cancellationToken)
        => GenerateWithGeminiAsync(_options.Model, PromptBuilder.BuildProductSummaryPrompt(project), [], cancellationToken);

    public Task<string> AnalyzeProductImagesAsync(IReadOnlyCollection<VideoAsset> assets, CancellationToken cancellationToken)
        => GenerateWithGeminiAsync(_options.VisionModel, PromptBuilder.BuildImageAnalysisPrompt(assets), assets.Where(IsVisionAsset).ToArray(), cancellationToken);

    public Task<string> GeneratePromptForRemotionAsync(VideoProject project, string storyboardJson, CancellationToken cancellationToken)
        => GenerateWithGeminiAsync(_options.Model, PromptBuilder.BuildRemotionPrompt(project, storyboardJson), [], cancellationToken);

    private async Task<string> GenerateWithGeminiAsync(string model, string prompt, IReadOnlyCollection<VideoAsset> imageAssets, CancellationToken cancellationToken)
    {
        var apiKey = ResolveApiKey();
        var request = await BuildRequestAsync(prompt, imageAssets, cancellationToken);
        var endpoint = $"{_options.BaseUrl.TrimEnd('/')}/models/{Uri.EscapeDataString(model)}:generateContent?key={Uri.EscapeDataString(apiKey)}";

        using var response = await httpClient.PostAsJsonAsync(endpoint, request, JsonOptions, cancellationToken);
        var responseText = await response.Content.ReadAsStringAsync(cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            logger.LogWarning("Gemini API failed with status {StatusCode}: {Response}", response.StatusCode, responseText);
            throw new InvalidOperationException($"Gemini API request failed with status {(int)response.StatusCode}.");
        }

        var geminiResponse = JsonSerializer.Deserialize<GeminiGenerateResponse>(responseText, JsonOptions)
            ?? throw new InvalidOperationException("Gemini API returned an empty response.");

        var text = geminiResponse.Candidates?
            .SelectMany(candidate => candidate.Content?.Parts ?? [])
            .FirstOrDefault(part => !string.IsNullOrWhiteSpace(part.Text))
            ?.Text;

        if (string.IsNullOrWhiteSpace(text))
        {
            throw new InvalidOperationException("Gemini API response did not include text content.");
        }

        return text;
    }

    private async Task<GeminiGenerateRequest> BuildRequestAsync(string prompt, IReadOnlyCollection<VideoAsset> imageAssets, CancellationToken cancellationToken)
    {
        var parts = new List<GeminiPart> { GeminiPart.FromText(prompt) };
        foreach (var asset in imageAssets)
        {
            var file = await storage.ReadAsync(asset.FileUrl, cancellationToken);
            if (file is null)
            {
                logger.LogWarning("Could not read image asset {AssetId} for Gemini Vision. FileUrl={FileUrl}", asset.Id, asset.FileUrl);
                continue;
            }

            parts.Add(GeminiPart.FromInlineData(file.MimeType, Convert.ToBase64String(file.Content)));
        }

        return new GeminiGenerateRequest(
            [new GeminiContent("user", parts)],
            new GeminiGenerationConfig("application/json", 0.7, 8192));
    }

    private string ResolveApiKey()
    {
        var apiKey = configuration["Gemini:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            apiKey = configuration["GEMINI_API_KEY"];
        }

        if (string.IsNullOrWhiteSpace(apiKey))
        {
            throw new InvalidOperationException("Gemini API key is missing. Set Gemini:ApiKey or GEMINI_API_KEY.");
        }

        return apiKey;
    }

    private static bool IsVisionAsset(VideoAsset asset)
        => asset.AssetType is VideoAssetType.ProductImage or VideoAssetType.ReferenceImage or VideoAssetType.Logo
            && asset.MimeType.StartsWith("image/", StringComparison.OrdinalIgnoreCase);

    private sealed record GeminiGenerateRequest(
        IReadOnlyCollection<GeminiContent> Contents,
        GeminiGenerationConfig GenerationConfig);

    private sealed record GeminiContent(string Role, IReadOnlyCollection<GeminiPart> Parts);

    private sealed record GeminiGenerationConfig(
        string ResponseMimeType,
        double Temperature,
        int MaxOutputTokens);

    private sealed record GeminiPart(
        string? Text,
        [property: JsonPropertyName("inline_data")] GeminiInlineData? InlineData)
    {
        public static GeminiPart FromText(string text) => new(text, null);
        public static GeminiPart FromInlineData(string mimeType, string data) => new(null, new GeminiInlineData(mimeType, data));
    }

    private sealed record GeminiInlineData(
        [property: JsonPropertyName("mime_type")] string MimeType,
        string Data);

    private sealed record GeminiGenerateResponse(IReadOnlyCollection<GeminiCandidate>? Candidates);
    private sealed record GeminiCandidate(GeminiResponseContent? Content);
    private sealed record GeminiResponseContent(IReadOnlyCollection<GeminiResponsePart>? Parts);
    private sealed record GeminiResponsePart(string? Text);
}
