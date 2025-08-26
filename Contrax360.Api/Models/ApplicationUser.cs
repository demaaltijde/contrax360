// Models/ApplicationUser.cs
using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;

namespace Contrax360.Api.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Company { get; set; }

        // Navigation property for the many-to-many relationship
        public ICollection<UserSubcontractorYear> UserSubcontractorYears { get; set; } = new List<UserSubcontractorYear>();
    }
}