// Models/Mine.cs
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class Mine
    {
        public int Id { get; set; }
        
        [Required]
        public string Name { get; set; }
        
        public string? Country { get; set; }
        
        public string? Location { get; set; }
        
        // Foreign Key to Company
        public int CompanyId { get; set; }
        
        [JsonIgnore]
        // This navigation property is now optional (nullable)
        public Company? Company { get; set; }

        public ICollection<Year> Years { get; set; } = new List<Year>();
    }
}