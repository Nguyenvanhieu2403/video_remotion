namespace Domain.Entities;

public sealed class VideoAsset
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid VideoProjectId { get; set; }
    public VideoAssetType AssetType { get; set; }
    public string AssetRef { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public string FileUrl { get; set; } = string.Empty;
    public string MimeType { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public enum VideoAssetType
{
    ProductImage,
    ReferenceImage,
    Logo,
    Audio
}
