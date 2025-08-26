// Controllers/UserAssignmentsController.cs
using Contrax360.Api.Data;
using Contrax360.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;

namespace Contrax360.Api.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class UserAssignmentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public UserAssignmentsController(ApplicationDbContext context) { _context = context; }

        [HttpPost]
        public async Task<IActionResult> UpdateUserAssignments([FromBody] UserAssignmentUpdateDto dto)
        {
            // Find existing assignments for this user
            var existingAssignments = await _context.UserSubcontractorYears
                .Where(usy => usy.ApplicationUserId == dto.UserId)
                .ToListAsync();

            // Remove all old assignments
            _context.UserSubcontractorYears.RemoveRange(existingAssignments);

            // Add the new assignments
            foreach (var subYearId in dto.SubcontractorYearIds)
            {
                _context.UserSubcontractorYears.Add(new UserSubcontractorYear
                {
                    ApplicationUserId = dto.UserId,
                    SubcontractorYearId = subYearId
                });
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Assignments updated successfully." });
        }
    }

    public class UserAssignmentUpdateDto
    {
        public string UserId { get; set; }
        public int[] SubcontractorYearIds { get; set; }
    }
}
