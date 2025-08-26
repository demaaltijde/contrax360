// Models/InviteUserModel.cs
using System.ComponentModel.DataAnnotations;

namespace Contrax360.Api.Models
{
    public class InviteUserModel
    {
        [Required, EmailAddress]
        public string Email { get; set; }
        [Required]
        public string FirstName { get; set; }
        [Required]
        public string LastName { get; set; }
        public string? Company { get; set; }
        [Required]
        public string Role { get; set; }
    }
}