// Controllers/SubcontractorsController.cs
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
    public class SubcontractorsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public SubcontractorsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // --- Subcontractor Endpoints ---

        [HttpPost]
        public async Task<IActionResult> CreateSubcontractor([FromBody] Subcontractor subcontractor)
        {
            if (await _context.Subcontractors.AnyAsync(s => s.Name == subcontractor.Name))
                return BadRequest("A subcontractor with this name already exists.");
            
            _context.Subcontractors.Add(subcontractor);
            await _context.SaveChangesAsync();
            return Ok(subcontractor);
        }

        [HttpGet]
        public async Task<IActionResult> GetSubcontractors()
        {
            return Ok(await _context.Subcontractors.OrderBy(s => s.Name).ToListAsync());
        }
        
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSubcontractor(int id, [FromBody] Subcontractor subcontractorUpdate)
        {
            var subcontractor = await _context.Subcontractors.FindAsync(id);
            if (subcontractor == null) return NotFound();

            subcontractor.Name = subcontractorUpdate.Name;
            await _context.SaveChangesAsync();
            return Ok(subcontractor);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSubcontractor(int id)
        {
            var subcontractor = await _context.Subcontractors.FindAsync(id);
            if (subcontractor == null) return NotFound();

            _context.Subcontractors.Remove(subcontractor);
            await _context.SaveChangesAsync();
            return NoContent();
        }


        // --- SubcontractorYear Endpoints ---

        [HttpPost("year")]
        public async Task<IActionResult> CreateSubcontractorYear([FromBody] SubcontractorYear subcontractorYear)
        {
            _context.SubcontractorYears.Add(subcontractorYear);
            await _context.SaveChangesAsync();

            var defaultProcesses = await _context.DefaultAuditProcesses
                .Include(p => p.Sheets)
                    .ThenInclude(s => s.Rows)
                .Include(p => p.Sheets)
                    .ThenInclude(s => s.Columns)
                .AsNoTracking()
                .ToListAsync();

            foreach (var defaultProcess in defaultProcesses)
            {
                var newAuditProcess = new AuditProcess
                {
                    Name = defaultProcess.Name,
                    SubcontractorYearId = subcontractorYear.Id,
                    Sheets = defaultProcess.Sheets.Select(defaultSheet => new AuditSheet
                    {
                        Name = defaultSheet.Name,
                        RepeatForEachMonth = defaultSheet.RepeatForEachMonth,
                        Rows = defaultSheet.Rows.Select(defaultRow => new AuditRow
                        {
                            Name = defaultRow.Name,
                            DisplayOrder = defaultRow.DisplayOrder
                        }).ToList(),
                        Columns = defaultSheet.Columns.Select(defaultCol => new AuditColumn
                        {
                            Name = defaultCol.Name,
                            ColumnType = defaultCol.ColumnType,
                            DisplayOrder = defaultCol.DisplayOrder
                        }).ToList()
                    }).ToList()
                };
                _context.AuditProcesses.Add(newAuditProcess);
            }

            await _context.SaveChangesAsync();
            return Ok(subcontractorYear);
        }

        [HttpGet("year")]
        public async Task<IActionResult> GetSubcontractorYears()
        {
            var result = await _context.SubcontractorYears
                .Include(sy => sy.Subcontractor)
                .Include(sy => sy.Company)
                .Include(sy => sy.Mine)
                .Include(sy => sy.Year)
                .Select(sy => new {
                    sy.Id,
                    SubcontractorName = sy.Subcontractor.Name,
                    CompanyName = sy.Company.Name,
                    MineName = sy.Mine.Name,
                    YearName = sy.Year.Name
                })
                .ToListAsync();
            
            return Ok(result);
        }
        
        // *** NEW: Endpoint to get a single SubcontractorYear by its ID ***
        [HttpGet("year/{id}")]
        public async Task<IActionResult> GetSubcontractorYearById(int id)
        {
            var subcontractorYear = await _context.SubcontractorYears
                .Include(sy => sy.Year) // We need the Year to get StartDate and EndDate
                .FirstOrDefaultAsync(sy => sy.Id == id);
            
            if (subcontractorYear == null) return NotFound();

            // Return an object with just the data the frontend needs
            return Ok(new 
            {
                subcontractorYear.Id,
                subcontractorYear.Year.StartDate,
                subcontractorYear.Year.EndDate
            });
        }

        [HttpDelete("year/{id}")]
        public async Task<IActionResult> DeleteSubcontractorYear(int id)
        {
            var subcontractorYear = await _context.SubcontractorYears.FindAsync(id);
            if (subcontractorYear == null) return NotFound();

            _context.SubcontractorYears.Remove(subcontractorYear);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}


