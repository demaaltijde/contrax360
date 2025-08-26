// Models/AuditFileRequest.cs
using System;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class AuditFileRequest
    {
        public int Id { get; set; }

        // This is for ad-hoc, manually entered file names
        public string? FileName { get; set; }
        
        [Required]
        public string Status { get; set; } = "Not Uploaded";
        
        public string? S3ObjectKey { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? CompletedAt { get; set; }

        public string? UploadedByUserId { get; set; }
        [JsonIgnore]
        public ApplicationUser? UploadedByUser { get; set; }

        public int AuditId { get; set; }
        [JsonIgnore]
        public Audit? Audit { get; set; }
        
        // NEW: Foreign Key to the StoredFile table
        public int? StoredFileId { get; set; }
        [JsonIgnore]
        public StoredFile? StoredFile { get; set; }
    }
}
