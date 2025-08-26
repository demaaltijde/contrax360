// Models/Company.cs
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Contrax360.Api.Models
{
    public class Company
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; }

        // Navigation property for the one-to-many relationship with Mine
        public ICollection<Mine> Mines { get; set; } = new List<Mine>();
    }
}
