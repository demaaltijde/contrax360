// Models/Sample.cs
using System;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class Sample
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; }

        public string? Description { get; set; }

        public bool IsUploaded { get; set; } = false;
        
        // NEW: Property to store the path of the file in S3
        public string? S3ObjectKey { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? CompletedAt { get; set; }

        public int SampleTypeId { get; set; }
        [JsonIgnore]
        public SampleType? SampleType { get; set; }
    }
}
