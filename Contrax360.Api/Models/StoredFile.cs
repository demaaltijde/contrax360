// Models/StoredFile.cs
using System;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class StoredFile
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; }

        [Required]
        public string S3ObjectKey { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Foreign Key to the user who created the file
        public string CreatedByUserId { get; set; }
        [JsonIgnore]
        public ApplicationUser? CreatedByUser { get; set; }
    }
}
