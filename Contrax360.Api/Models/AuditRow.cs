// Models/AuditRow.cs
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class AuditRow
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; }

        public int DisplayOrder { get; set; }

        // Foreign Key to the parent AuditSheet
        public int AuditSheetId { get; set; }
        [JsonIgnore]
        public AuditSheet? AuditSheet { get; set; }
    }
}