namespace Contrax360.Api.Models
{
    public class Metric
    {
        public string Id { get; set; }
        public string Title { get; set; }
        public string Value { get; set; }
        public string? Description { get; set; }
        public string Change { get; set; }
        public string? ChangeDescription { get; set; }
        public string? ChangeType { get; set; }
        public bool? IsDate { get; set; }
        public string? ActionText { get; set; }
    }
}
