// Models/DefaultAuditSheet.cs
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class DefaultAuditSheet
    {
        public int Id { get; set; }
        [Required]
        public string Name { get; set; }
        public bool RepeatForEachMonth { get; set; }
        public int DefaultAuditProcessId { get; set; }
        [JsonIgnore]
        public DefaultAuditProcess? DefaultAuditProcess { get; set; }
        public ICollection<DefaultAuditRow> Rows { get; set; } = new List<DefaultAuditRow>();
        public ICollection<DefaultAuditColumn> Columns { get; set; } = new List<DefaultAuditColumn>();
    }
}