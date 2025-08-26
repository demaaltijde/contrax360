// Models/DefaultAuditProcess.cs
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Contrax360.Api.Models
{
    public class DefaultAuditProcess
    {
        public int Id { get; set; }
        [Required]
        public string Name { get; set; }
        public ICollection<DefaultAuditSheet> Sheets { get; set; } = new List<DefaultAuditSheet>();
    }
}
