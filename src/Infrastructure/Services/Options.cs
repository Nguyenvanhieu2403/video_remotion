namespace Infrastructure.Services;

public sealed class StorageOptions
{
    public string PublicBaseUrl { get; set; } = "http://localhost:5000";
    public string LocalPath { get; set; } = "storage";
    public string BucketName { get; set; } = "ai-video-generator";
    public string Endpoint { get; set; } = "localhost:9000";
    public string AccessKey { get; set; } = "";
    public string SecretKey { get; set; } = "";
}

public sealed class RemotionOptions
{
    public string RendererDirectory { get; set; } = "../../remotion";
    public string NodeExecutable { get; set; } = "node";
    public string RenderScript { get; set; } = "render.js";
    public string OutputDirectory { get; set; } = "render-output";
}

public sealed class GeminiOptions
{
    public string ApiKey { get; set; } = "";
    public string Model { get; set; } = "gemini-2.5-pro";
    public string VisionModel { get; set; } = "gemini-2.5-pro";
    public string CaptionModel { get; set; } = "gemini-2.5-flash";
    public string BaseUrl { get; set; } = "https://generativelanguage.googleapis.com/v1beta";
}
