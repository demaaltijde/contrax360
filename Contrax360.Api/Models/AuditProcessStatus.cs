// Models/AuditProcessStatus.cs
using System;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class AuditProcessStatus
    {
        public int Id { get; set; }

        [Required]
        public string Status { get; set; } = "Not Uploaded";
        
        // NEW: Property to store the path of the file in S3
        public string? S3ObjectKey { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? CompletedAt { get; set; }

        public string? UploadedByUserId { get; set; }
        [JsonIgnore]
        public ApplicationUser? UploadedByUser { get; set; }

        public int AuditId { get; set; }
        [JsonIgnore]
        public Audit? Audit { get; set; }

        public int AuditProcessId { get; set; }
        public AuditProcess? AuditProcess { get; set; }
    }
}
