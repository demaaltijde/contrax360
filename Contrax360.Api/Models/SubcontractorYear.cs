// Models/SubcontractorYear.cs
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class SubcontractorYear
    {
        public int Id { get; set; }
        
        public int SubcontractorId { get; set; }
        [JsonIgnore]
        public Subcontractor? Subcontractor { get; set; }
        
        public int CompanyId { get; set; }
        [JsonIgnore]
        public Company? Company { get; set; }
        
        public int MineId { get; set; }
        [JsonIgnore]
        public Mine? Mine { get; set; }
        
        public int YearId { get; set; }
        [JsonIgnore]
        public Year? Year { get; set; }

        // Navigation property for the many-to-many relationship
        public ICollection<UserSubcontractorYear> UserSubcontractorYears { get; set; } = new List<UserSubcontractorYear>();
    }
}
