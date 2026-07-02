namespace Domain.Entities;

public sealed class VideoScene
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid VideoProjectId { get; set; }
    public int Index { get; set; }
    public double Start { get; set; }
    public double End { get; set; }
    public string Type { get; set; } = "product";
    public string Headline { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Animation { get; set; } = "fade-in";
    public string Caption { get; set; } = string.Empty;
}
