// Models/Subcontractor.cs
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Contrax360.Api.Models
{
    public class Subcontractor
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; }

        public ICollection<SubcontractorYear> SubcontractorYears { get; set; } = new List<SubcontractorYear>();
    }
}