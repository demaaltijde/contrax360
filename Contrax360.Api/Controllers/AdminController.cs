// Controllers/AdminController.cs
using Contrax360.Api.Data;
using Contrax360.Api.Models;
using Contrax360.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace Contrax360.Api.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _emailService;

        public AdminController(UserManager<ApplicationUser> userManager, ApplicationDbContext context, IEmailService emailService)
        {
            _userManager = userManager;
            _context = context;
            _emailService = emailService;
        }
        
        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            var users = await _userManager.Users.ToListAsync();
            var userList = new List<object>();

            foreach (var user in users)
            {
                var roles = await _userManager.GetRolesAsync(user);
                userList.Add(new
                {
                    Id = user.Id,
                    Username = user.UserName,
                    Email = user.Email,
                    FirstName = user.FirstName,
                    LastName = user.LastName,
                    Company = user.Company,
                    Role = roles.FirstOrDefault(),
                    EmailConfirmed = user.EmailConfirmed,
                    AssignedSubcontractorYears = await _context.UserSubcontractorYears
                        .Where(usy => usy.ApplicationUserId == user.Id)
                        .Select(usy => usy.SubcontractorYearId)
                        .ToListAsync()
                });
            }

            return Ok(userList);
        }

        [HttpPut("users/{id}")]
        public async Task<IActionResult> UpdateUser(string id, [FromBody] UpdateUserDto dto)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null)
            {
                return NotFound(new Response { Status = "Error", Message = "User not found." });
            }

            user.UserName = dto.Username;
            user.FirstName = dto.FirstName;
            user.LastName = dto.LastName;
            user.Company = dto.Company;

            var result = await _userManager.UpdateAsync(user);

            if (result.Succeeded)
            {
                return NoContent(); // Success
            }

            return BadRequest(result.Errors);
        }

        [HttpPost("invite-user")]
        public async Task<IActionResult> InviteUser([FromBody] InviteUserModel model)
        {
            var userExists = await _userManager.FindByEmailAsync(model.Email);
            if (userExists != null) return BadRequest(new Response { Status = "Error", Message = "User with this email already exists." });

            var user = new ApplicationUser
            {
                UserName = model.Email, Email = model.Email, FirstName = model.FirstName,
                LastName = model.LastName, Company = model.Company
            };

            var result = await _userManager.CreateAsync(user);
            if (!result.Succeeded) return StatusCode(StatusCodes.Status500InternalServerError, new Response { Status = "Error", Message = "User creation failed." });

            await _userManager.AddToRoleAsync(user, model.Role);
            await SendInvitationEmail(user);

            return Ok(new Response { Status = "Success", Message = "Invitation sent successfully." });
        }
        
        [HttpPost("resend-invitation")]
        public async Task<IActionResult> ResendInvitation([FromBody] ResendInvitationDto dto)
        {
            var user = await _userManager.FindByIdAsync(dto.UserId);
            if (user == null) return NotFound("User not found.");

            await SendInvitationEmail(user);
            return Ok(new Response { Status = "Success", Message = "Invitation resent successfully." });
        }

        [HttpPost("assign-role")]
        public async Task<IActionResult> AssignRole([FromBody] AssignRoleModel model)
        {
            var user = await _userManager.FindByIdAsync(model.UserId);
            if (user == null) return NotFound(new Response { Status = "Error", Message = "User not found." });
            
            var currentRoles = await _userManager.GetRolesAsync(user);
            await _userManager.RemoveFromRolesAsync(user, currentRoles);
            var addRoleResult = await _userManager.AddToRoleAsync(user, model.Role);

            if (addRoleResult.Succeeded) return Ok(new Response { Status = "Success", Message = $"Role '{model.Role}' assigned successfully." });
            return BadRequest(new Response { Status = "Error", Message = "Failed to assign role." });
        }

        [HttpDelete("users/{id}")]
        public async Task<IActionResult> DeleteUser(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null) return NotFound(new Response { Status = "Error", Message = "User not found." });
            
            var result = await _userManager.DeleteAsync(user);
            if (result.Succeeded) return Ok(new Response { Status = "Success", Message = "User deleted successfully." });
            return BadRequest(new Response { Status = "Error", Message = "Failed to delete user." });
        }

        private async Task SendInvitationEmail(ApplicationUser user)
        {
            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            var encodedToken = Uri.EscapeDataString(token);
            var registrationLink = $"http://localhost:5173/set-password?userId={user.Id}&token={encodedToken}";
            
            var subject = "You're Invited to Join Contrax360!";
            var body = $@"
                <!DOCTYPE html>
                <html lang=""en"">
                <head>
                    <meta charset=""UTF-8"">
                    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
                    <style>
                        body {{ font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4; }}
                        .container {{ max-width: 600px; margin: 20px auto; background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }}
                        .header {{ text-align: center; padding-bottom: 20px; border-bottom: 1px solid #eeeeee; }}
                        .header h1 {{ color: #0f172a; }}
                        .content {{ padding: 20px 0; line-height: 1.6; color: #333333; }}
                        .button-container {{ text-align: center; margin-top: 30px; }}
                        .button {{ background-color: #0284c7; color: #ffffff !important; padding: 15px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; }}
                        .footer {{ text-align: center; padding-top: 20px; border-top: 1px solid #eeeeee; font-size: 12px; color: #888888; }}
                    </style>
                </head>
                <body>
                    <div class=""container"">
                        <div class=""header"">
                            <h1>Welcome to Contrax360!</h1>
                        </div>
                        <div class=""content"">
                            <p>Hello {user.FirstName},</p>
                            <p>You have been invited to join the Contrax360 platform. To complete your registration and set up your password, please click the button below.</p>
                            <div class=""button-container"">
                                <a href=""{registrationLink}"" class=""button"">Register Account</a>
                            </div>
                            <p>If you did not expect this invitation, you can safely ignore this email.</p>
                            <p>Best regards,<br>The Contrax360 Team</p>
                        </div>
                        <div class=""footer"">
                            <p>&copy; {DateTime.Now.Year} Contrax360. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>";
            
            await _emailService.SendEmailAsync(user.Email, subject, body);
        }
    }

    public class UpdateUserDto
    {
        [Required]
        public string Username { get; set; }
        [Required]
        public string FirstName { get; set; }
        [Required]
        public string LastName { get; set; }
        public string Company { get; set; }
    }

    public class ResendInvitationDto 
    {
        public string UserId { get; set; }
    }
    public class AssignRoleModel 
    {
        public string UserId { get; set; }
        public string Role { get; set; }
    }
}