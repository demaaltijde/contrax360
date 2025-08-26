// Models/AuditColumn.cs
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class AuditColumn
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; }
        
        public string ColumnType { get; set; }

        // NEW: Property to store the column order
        public int DisplayOrder { get; set; }

        // Foreign Key to the parent AuditSheet
        public int AuditSheetId { get; set; }
        [JsonIgnore]
        public AuditSheet? AuditSheet { get; set; }
    }
}
