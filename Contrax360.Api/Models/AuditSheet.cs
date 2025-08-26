// Models/AuditSheet.cs
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class AuditSheet
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; }

        public bool RepeatForEachMonth { get; set; }

        // Foreign Key to the parent AuditProcess
        public int AuditProcessId { get; set; }
        [JsonIgnore]
        public AuditProcess? AuditProcess { get; set; }
        
        // Navigation properties for one-to-many relationships
        public ICollection<AuditRow> Rows { get; set; } = new List<AuditRow>();
        public ICollection<AuditColumn> Columns { get; set; } = new List<AuditColumn>();
    }
}
