// Models/DefaultAuditColumn.cs
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class DefaultAuditColumn
    {
        public int Id { get; set; }
        [Required]
        public string Name { get; set; }
        public string ColumnType { get; set; }
        
        // NEW: Property to store the column order
        public int DisplayOrder { get; set; }

        public int DefaultAuditSheetId { get; set; }
        [JsonIgnore]
        public DefaultAuditSheet? DefaultAuditSheet { get; set; }
    }
}