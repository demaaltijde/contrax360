// Models/SampleType.cs
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class SampleType
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; }

        // Foreign Key to the parent Audit
        public int AuditId { get; set; }
        [JsonIgnore]
        public Audit? Audit { get; set; }

        public ICollection<Sample> Samples { get; set; } = new List<Sample>();
    }
}