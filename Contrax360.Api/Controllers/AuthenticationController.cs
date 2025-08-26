// Controllers/AuthenticationController.cs
using Contrax360.Api.Models;
using Contrax360.Api.Services; // Assuming IEmailService is in this namespace
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.ComponentModel.DataAnnotations;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace Contrax360.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthenticationController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _emailService;

        public AuthenticationController(
            UserManager<ApplicationUser> userManager,
            IConfiguration configuration,
            IEmailService emailService) // Inject IEmailService
        {
            _userManager = userManager;
            _configuration = configuration;
            _emailService = emailService;
        }

        // NEW: Endpoint to handle forgot password requests
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto dto)
        {
            var user = await _userManager.FindByEmailAsync(dto.Email);
            if (user == null)
            {
                // Don't reveal that the user doesn't exist for security reasons
                return Ok(new Response { Status = "Success", Message = "If an account with this email exists, a password reset link has been sent." });
            }

            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            var encodedToken = Uri.EscapeDataString(token);
            var resetLink = $"http://localhost:5173/reset-password?userId={user.Id}&token={encodedToken}";

            var subject = "Reset Your Contrax360 Password";
            var body = $"<p>Hello {user.FirstName},</p><p>Please reset your password by clicking the following link: <a href='{resetLink}'>Reset Password</a></p>";
            
            await _emailService.SendEmailAsync(user.Email, subject, body);

            return Ok(new Response { Status = "Success", Message = "If an account with this email exists, a password reset link has been sent." });
        }

        // NEW: Endpoint to handle the actual password reset
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
        {
            var user = await _userManager.FindByIdAsync(dto.UserId);
            if (user == null)
            {
                return BadRequest(new Response { Status = "Error", Message = "Invalid password reset request." });
            }
            
            var decodedToken = Uri.UnescapeDataString(dto.Token);
            var result = await _userManager.ResetPasswordAsync(user, decodedToken, dto.Password);

            if (result.Succeeded)
            {
                return Ok(new Response { Status = "Success", Message = "Your password has been reset successfully." });
            }

            var errors = string.Join(", ", result.Errors.Select(e => e.Description));
            return BadRequest(new Response { Status = "Error", Message = $"Password reset failed: {errors}" });
        }


        [HttpPost]
        [Route("login")]
        public async Task<IActionResult> Login([FromBody] LoginModel model)
        {
            var user = await _userManager.FindByNameAsync(model.Username);
            if (user != null && await _userManager.CheckPasswordAsync(user, model.Password))
            {
                var userRoles = await _userManager.GetRolesAsync(user);
                var primaryRole = userRoles.FirstOrDefault();
                var authClaims = new List<Claim>
                {
                    new Claim(ClaimTypes.Name, user.UserName),
                    new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                    new Claim(ClaimTypes.NameIdentifier, user.Id) 
                };
                if (primaryRole != null) { authClaims.Add(new Claim(ClaimTypes.Role, primaryRole)); }
                var token = GetToken(authClaims);
                return Ok(new {
                    token = new JwtSecurityTokenHandler().WriteToken(token),
                    expiration = token.ValidTo,
                    role = primaryRole,
                    user = new { firstName = user.FirstName, lastName = user.LastName, email = user.Email }
                });
            }
            return Unauthorized();
        }
        
        [HttpPost("set-initial-password")]
        public async Task<IActionResult> SetInitialPassword([FromBody] SetInitialPasswordModel model)
        {
            var user = await _userManager.FindByIdAsync(model.UserId);
            if (user == null) return BadRequest(new Response { Status = "Error", Message = "Invalid user." });
            var decodedToken = Uri.UnescapeDataString(model.Token);
            var result = await _userManager.ResetPasswordAsync(user, decodedToken, model.Password);
            if (result.Succeeded) return Ok(new Response { Status = "Success", Message = "Password has been set successfully." });
            var errors = string.Join(", ", result.Errors.Select(e => e.Description));
            return BadRequest(new Response { Status = "Error", Message = $"Password reset failed: {errors}" });
        }
        
        private JwtSecurityToken GetToken(List<Claim> authClaims)
        {
            var authSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["JWT:Secret"]));
            var token = new JwtSecurityToken(
                issuer: _configuration["JWT:ValidIssuer"],
                audience: _configuration["JWT:ValidAudience"],
                expires: DateTime.Now.AddHours(3),
                claims: authClaims,
                signingCredentials: new SigningCredentials(authSigningKey, SecurityAlgorithms.HmacSha256)
            );
            return token;
        }
    }

    // --- NEW DTOs for Password Reset ---
    public class ForgotPasswordDto
    {
        [Required, EmailAddress]
        public string Email { get; set; }
    }
    public class ResetPasswordDto
    {
        [Required]
        public string UserId { get; set; }
        [Required]
        public string Token { get; set; }
        [Required]
        public string Password { get; set; }
    }
}
