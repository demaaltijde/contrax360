// // Controllers/ContributorController.cs
// using Contrax360.Api.Data;
// using Contrax360.Api.Models; // Add this using directive to find ApplicationUser
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Identity;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;
// using System.Linq;
// using System.Security.Claims;
// using System.Threading.Tasks;

// namespace Contrax360.Api.Controllers
// {
//     [Authorize(Roles = "Contributor,Admin")]
//     [Route("api/[controller]")]
//     [ApiController]
//     public class ContributorController : ControllerBase
//     {
//         private readonly ApplicationDbContext _context;
//         private readonly UserManager<ApplicationUser> _userManager;

//         public ContributorController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
//         {
//             _context = context;
//             _userManager = userManager;
//         }

//         // GET: api/contributor/my-data
//         [HttpGet("my-data")]
//         public async Task<IActionResult> GetMyAuditData()
//         {
//             var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
//             if (userId == null)
//             {
//                 return Unauthorized();
//             }

//             var assignedSubYearIds = await _context.UserSubcontractorYears
//                 .Where(usy => usy.ApplicationUserId == userId)
//                 .Select(usy => usy.SubcontractorYearId)
//                 .ToListAsync();

//             if (!assignedSubYearIds.Any())
//             {
//                 return Ok(new List<object>()); // Return empty list if no assignments
//             }

//             var audits = await _context.Audits
//                 .Where(a => assignedSubYearIds.Contains(a.SubcontractorYearId))
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Subcontractor)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Company)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Mine)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Year)
//                 .Select(a => new 
//                 {
//                     a.Id,
//                     Subcontractor = a.SubcontractorYear.Subcontractor.Name,
//                     Company = a.SubcontractorYear.Company.Name,
//                     Mine = a.SubcontractorYear.Mine.Name,
//                     Year = a.SubcontractorYear.Year.Name,
//                     a.Status,
//                     a.CreatedAt
//                 })
//                 .OrderByDescending(a => a.CreatedAt)
//                 .ToListAsync();

//             return Ok(audits);
//         }

//         // GET: api/contributor/audit-details/{auditId}
//         [HttpGet("audit-details/{auditId}")]
//         public async Task<IActionResult> GetAuditDetails(int auditId)
//         {
//              var audit = await _context.Audits
//                 .Include(a => a.ProcessStatuses)
//                     .ThenInclude(ps => ps.AuditProcess)
//                         .ThenInclude(p => p.Sheets)
//                             .ThenInclude(s => s.Rows.OrderBy(r => r.DisplayOrder))
//                 .Include(a => a.ProcessStatuses)
//                     .ThenInclude(ps => ps.AuditProcess)
//                         .ThenInclude(p => p.Sheets)
//                             .ThenInclude(s => s.Columns.OrderBy(c => c.DisplayOrder))
//                 .Include(a => a.ProcessStatuses)
//                     .ThenInclude(ps => ps.UploadedByUser)
//                 .Include(a => a.FileRequests)
//                     .ThenInclude(fr => fr.UploadedByUser)
//                 .Include(a => a.SampleTypes)
//                     .ThenInclude(st => st.Samples)
//                 .AsSplitQuery()
//                 .FirstOrDefaultAsync(a => a.Id == auditId);

//             if (audit == null) return NotFound();
            
//             var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
//             var isAssigned = await _context.UserSubcontractorYears
//                 .AnyAsync(usy => usy.ApplicationUserId == userId && usy.SubcontractorYearId == audit.SubcontractorYearId);
            
//             if (!isAssigned) return Forbid();

//             // Manually shape the response to include the uploader's name
//             var response = new
//             {
//                 audit.Id,
//                 audit.SubcontractorYearId,
//                 audit.Status,
//                 audit.CreatedAt,
//                 audit.SamplesActivated,
//                 ProcessStatuses = audit.ProcessStatuses.Select(ps => new {
//                     ps.Id,
//                     ps.Status,
//                     ps.CreatedAt,
//                     ps.CompletedAt,
//                     AuditProcess = ps.AuditProcess,
//                     UploadedBy = ps.UploadedByUser != null ? $"{ps.UploadedByUser.FirstName} {ps.UploadedByUser.LastName}" : null
//                 }),
//                 FileRequests = audit.FileRequests.Select(fr => new {
//                     fr.Id,
//                     fr.FileName,
//                     fr.Status,
//                     fr.CreatedAt,
//                     fr.CompletedAt,
//                     UploadedBy = fr.UploadedByUser != null ? $"{fr.UploadedByUser.FirstName} {fr.UploadedByUser.LastName}" : null
//                 }),
//                 SampleTypes = audit.SampleTypes
//             };

//             return Ok(response);
//         }
//     }
// }


// Controllers/ContributorController.cs
using Contrax360.Api.Data;
using Contrax360.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace Contrax360.Api.Controllers
{
    [Authorize(Roles = "Contributor,Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class ContributorController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public ContributorController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        // GET: api/contributor/my-data
        [HttpGet("my-data")]
        public async Task<IActionResult> GetMyAuditData()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var assignedSubYearIds = await _context.UserSubcontractorYears
                .Where(usy => usy.ApplicationUserId == userId)
                .Select(usy => usy.SubcontractorYearId)
                .ToListAsync();

            if (!assignedSubYearIds.Any()) return Ok(new List<object>());

            var audits = await _context.Audits
                .Where(a => assignedSubYearIds.Contains(a.SubcontractorYearId))
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Subcontractor)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Company)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Mine)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Year)
                .Include(a => a.ProcessStatuses)
                .Include(a => a.FileRequests)
                .Include(a => a.SampleTypes).ThenInclude(st => st.Samples)
                .OrderByDescending(a => a.CreatedAt)
                .ToListAsync();

            var result = audits.Select(a => {
                int totalItems = a.ProcessStatuses.Count + a.FileRequests.Count + a.SampleTypes.SelectMany(st => st.Samples).Count();
                int completedItems = 
                    a.ProcessStatuses.Count(ps => ps.Status != "Not Uploaded") +
                    a.FileRequests.Count(fr => fr.Status != "Not Uploaded") +
                    a.SampleTypes.SelectMany(st => st.Samples).Count(s => s.IsUploaded);
                
                return new 
                {
                    a.Id,
                    Subcontractor = a.SubcontractorYear.Subcontractor.Name,
                    Company = a.SubcontractorYear.Company.Name,
                    Mine = a.SubcontractorYear.Mine.Name,
                    Year = a.SubcontractorYear.Year.Name,
                    a.Status,
                    a.CreatedAt,
                    TotalItems = totalItems,
                    CompletedItems = completedItems
                };
            }).ToList();

            return Ok(result);
        }

        // GET: api/contributor/audit-details/{auditId}
        [HttpGet("audit-details/{auditId}")]
        public async Task<IActionResult> GetAuditDetails(int auditId)
        {
             var audit = await _context.Audits
                .Include(a => a.ProcessStatuses).ThenInclude(ps => ps.AuditProcess).ThenInclude(p => p.Sheets).ThenInclude(s => s.Rows.OrderBy(r => r.DisplayOrder))
                .Include(a => a.ProcessStatuses).ThenInclude(ps => ps.AuditProcess).ThenInclude(p => p.Sheets).ThenInclude(s => s.Columns.OrderBy(c => c.DisplayOrder))
                .Include(a => a.ProcessStatuses).ThenInclude(ps => ps.UploadedByUser)
                .Include(a => a.FileRequests).ThenInclude(fr => fr.UploadedByUser)
                .Include(a => a.FileRequests).ThenInclude(fr => fr.StoredFile) // Include StoredFile relationship
                .Include(a => a.SampleTypes).ThenInclude(st => st.Samples)
                .AsSplitQuery()
                .FirstOrDefaultAsync(a => a.Id == auditId);

            if (audit == null) return NotFound();
            
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var isAssigned = await _context.UserSubcontractorYears
                .AnyAsync(usy => usy.ApplicationUserId == userId && usy.SubcontractorYearId == audit.SubcontractorYearId);
            
            if (!isAssigned) return Forbid();

            var response = new
            {
                audit.Id,
                audit.SubcontractorYearId,
                audit.Status,
                audit.CreatedAt,
                audit.SamplesActivated,
                IsDataComplete = audit.ProcessStatuses.Any() && audit.ProcessStatuses.All(ps => ps.Status != "Not Uploaded"),
                AreFilesComplete = audit.FileRequests.Any() && audit.FileRequests.All(fr => fr.Status != "Not Uploaded"),
                AreSamplesComplete = audit.SampleTypes.Any() && audit.SampleTypes.All(st => st.Samples.Any() && st.Samples.All(s => s.IsUploaded)),
                ProcessStatuses = audit.ProcessStatuses.Select(ps => new {
                    ps.Id, ps.Status, ps.CreatedAt, ps.CompletedAt,
                    AuditProcess = new { ps.AuditProcess.Id, ps.AuditProcess.Name, ps.AuditProcess.Sheets },
                    UploadedByUser = ps.UploadedByUser != null ? new { ps.UploadedByUser.FirstName, ps.UploadedByUser.LastName } : null
                }),
                FileRequests = audit.FileRequests.Select(fr => new {
                    fr.Id,
                    FileName = fr.StoredFile != null ? fr.StoredFile.Name : fr.FileName, // Use StoredFile name if available
                    fr.Status,
                    fr.CreatedAt,
                    fr.CompletedAt,
                    UploadedByUser = fr.UploadedByUser != null ? new { fr.UploadedByUser.FirstName, fr.UploadedByUser.LastName } : null,
                    StoredFileId = fr.StoredFileId // Pass the ID for the download link
                }),
                SampleTypes = audit.SampleTypes.Select(st => new {
                    st.Id, st.Name,
                    Samples = st.Samples.Select(s => new { s.Id, s.Name, s.Description, s.IsUploaded, s.CreatedAt, s.CompletedAt })
                })
            };

            return Ok(response);
        }
    }
}
