using System.Text;
using Domain.Entities;

namespace Infrastructure.Services;

public static class PromptBuilder
{
    public static string BuildStoryboardPrompt(VideoProject project, IReadOnlyCollection<VideoAsset> assets, string? instructions)
    {
        var builder = new StringBuilder();
        builder.AppendLine("You are an expert advertising video director and storyboard writer.");
        builder.AppendLine("Return only valid JSON. Do not wrap the JSON in markdown. Do not add commentary.");
        builder.AppendLine();
        AppendProductContext(builder, project);
        AppendAssetList(builder, assets);
        if (!string.IsNullOrWhiteSpace(instructions))
        {
            builder.AppendLine($"Additional creative direction: {instructions}");
        }

        builder.AppendLine();
        builder.AppendLine("Output JSON schema and exact required shape:");
        builder.AppendLine(StoryboardSchema);
        builder.AppendLine();
        builder.AppendLine("Rules:");
        builder.AppendLine("- durationSeconds must equal the requested DurationSeconds.");
        builder.AppendLine("- aspectRatio must equal the requested AspectRatio.");
        builder.AppendLine("- scenes must cover the full video timeline from 0 to durationSeconds without large gaps.");
        builder.AppendLine("- scene.type must be one of: intro, product, feature, price, cta.");
        builder.AppendLine("- animation must be one of: zoom-in, fade-in, slide-up, slide-left, rotate-slow, bounce.");
        builder.AppendLine("- assetRefs should reference provided asset ids such as product-image-1, reference-image-1, logo-1.");
        builder.AppendLine("- CTA text should be short and suitable for Vietnamese commerce videos.");
        return builder.ToString();
    }

    public static string BuildCaptionPrompt(VideoProject project, string sceneDescription)
    {
        var builder = new StringBuilder();
        builder.AppendLine("Return only valid JSON with shape: {\"caption\":\"string\"}");
        AppendProductContext(builder, project);
        builder.AppendLine($"Scene description: {sceneDescription}");
        builder.AppendLine("Write one concise Vietnamese caption for an advertising video.");
        return builder.ToString();
    }

    public static string BuildProductSummaryPrompt(VideoProject project)
    {
        var builder = new StringBuilder();
        builder.AppendLine("Return only valid JSON with shape: {\"summary\":\"string\"}");
        AppendProductContext(builder, project);
        builder.AppendLine("Summarize the product in Vietnamese for video planning.");
        return builder.ToString();
    }

    public static string BuildRemotionPrompt(VideoProject project, string storyboardJson)
    {
        var builder = new StringBuilder();
        builder.AppendLine("Return only valid JSON with shape: {\"prompt\":\"string\"}");
        AppendProductContext(builder, project);
        builder.AppendLine("Create a concise implementation prompt for a Remotion renderer based on this storyboard JSON:");
        builder.AppendLine(storyboardJson);
        return builder.ToString();
    }

    public static string BuildImageAnalysisPrompt(IReadOnlyCollection<VideoAsset> assets)
    {
        var builder = new StringBuilder();
        builder.AppendLine("Return only valid JSON with shape: {\"analysis\":\"string\",\"recommendedAssetRefs\":[\"string\"]}");
        builder.AppendLine("Analyze the attached product/reference/logo images for video storyboard planning.");
        AppendAssetList(builder, assets);
        return builder.ToString();
    }

    private static void AppendProductContext(StringBuilder builder, VideoProject project)
    {
        builder.AppendLine($"ProductName: {project.ProductName}");
        builder.AppendLine($"ProductDescription: {project.ProductDescription}");
        builder.AppendLine($"Tone: {project.Tone}");
        builder.AppendLine($"DurationSeconds: {project.DurationSeconds}");
        builder.AppendLine($"AspectRatio: {project.AspectRatio}");
    }

    private static void AppendAssetList(StringBuilder builder, IReadOnlyCollection<VideoAsset> assets)
    {
        builder.AppendLine("Asset list:");
        if (assets.Count == 0)
        {
            builder.AppendLine("- No assets uploaded.");
            return;
        }

        var counters = new Dictionary<VideoAssetType, int>();
        foreach (var asset in assets.OrderBy(x => x.CreatedAt))
        {
            counters.TryGetValue(asset.AssetType, out var count);
            count++;
            counters[asset.AssetType] = count;
            var assetRef = string.IsNullOrWhiteSpace(asset.AssetRef) ? ToAssetRef(asset.AssetType, count) : asset.AssetRef;
            builder.AppendLine($"- assetRef: {assetRef}, type: {asset.AssetType}, fileName: {asset.FileName}, mimeType: {asset.MimeType}, fileUrl: {asset.FileUrl}");
        }
    }

    private static string ToAssetRef(VideoAssetType type, int index)
        => type switch
        {
            VideoAssetType.ProductImage => $"product-image-{index}",
            VideoAssetType.ReferenceImage => $"reference-image-{index}",
            VideoAssetType.Logo => $"logo-{index}",
            VideoAssetType.Audio => $"audio-{index}",
            _ => $"asset-{index}"
        };

    private const string StoryboardSchema = """
{
  "title": "string",
  "durationSeconds": 15,
  "aspectRatio": "9:16",
  "style": "modern, clean, energetic",
  "scenes": [
    {
      "index": 1,
      "start": 0,
      "end": 3,
      "type": "intro",
      "headline": "string",
      "description": "string",
      "assetRefs": ["product-image-1"],
      "animation": "zoom-in",
      "caption": "string"
    }
  ],
  "cta": {
    "text": "Mua ngay",
    "position": "bottom"
  }
}
""";
}
