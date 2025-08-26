// Models/AuditProcess.cs
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class AuditProcess
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; }

        // Foreign Key to the specific Subcontractor-Year assignment
        public int SubcontractorYearId { get; set; }
        [JsonIgnore]
        public SubcontractorYear? SubcontractorYear { get; set; }

        public ICollection<AuditSheet> Sheets { get; set; } = new List<AuditSheet>();
    }
}