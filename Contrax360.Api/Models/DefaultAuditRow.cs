// Models/DefaultAuditRow.cs
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class DefaultAuditRow
    {
        public int Id { get; set; }
        [Required]
        public string Name { get; set; }
        public int DisplayOrder { get; set; }
        public int DefaultAuditSheetId { get; set; }
        [JsonIgnore]
        public DefaultAuditSheet? DefaultAuditSheet { get; set; }
    }
}