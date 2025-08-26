// Models/SetInitialPasswordModel.cs
using System.ComponentModel.DataAnnotations;

namespace Contrax360.Api.Models
{
    public class SetInitialPasswordModel
    {
        [Required]
        public string UserId { get; set; }
        [Required]
        public string Token { get; set; }
        [Required]
        public string Password { get; set; }
    }
}