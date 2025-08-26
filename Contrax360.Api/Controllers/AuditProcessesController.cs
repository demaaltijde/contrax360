// Controllers/AuditProcessesController.cs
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
    public class AuditProcessesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AuditProcessesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/auditprocesses?subcontractorYearId=5
        [HttpGet]
        public async Task<IActionResult> GetAuditProcesses([FromQuery] int subcontractorYearId)
        {
            if (subcontractorYearId == 0)
            {
                return Ok(new List<AuditProcess>());
            }
            
            var auditProcesses = await _context.AuditProcesses
                .Where(ap => ap.SubcontractorYearId == subcontractorYearId)
                .Include(ap => ap.Sheets)
                    .ThenInclude(s => s.Rows.OrderBy(r => r.DisplayOrder))
                .Include(ap => ap.Sheets)
                    .ThenInclude(s => s.Columns.OrderBy(c => c.DisplayOrder)) // Sort columns by DisplayOrder
                .OrderBy(ap => ap.Name)
                .AsSplitQuery() 
                .ToListAsync();

            return Ok(auditProcesses);
        }

        // POST: api/auditprocesses
        [HttpPost]
        public async Task<IActionResult> CreateAuditProcess([FromBody] AuditProcess auditProcess)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            
            _context.AuditProcesses.Add(auditProcess);
            await _context.SaveChangesAsync();
            
            return CreatedAtAction(nameof(GetAuditProcessById), new { id = auditProcess.Id }, auditProcess);
        }
        
        // GET: api/auditprocesses/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetAuditProcessById(int id)
        {
             var auditProcess = await _context.AuditProcesses
                .Where(ap => ap.Id == id)
                .Include(ap => ap.Sheets)
                    .ThenInclude(s => s.Rows.OrderBy(r => r.DisplayOrder))
                .Include(ap => ap.Sheets)
                    .ThenInclude(s => s.Columns.OrderBy(c => c.DisplayOrder)) // Sort columns by DisplayOrder
                .AsSplitQuery() 
                .FirstOrDefaultAsync();

            if (auditProcess == null) return NotFound();
            return Ok(auditProcess);
        }

        // GET: api/auditprocesses/sheet/10
        [HttpGet("sheet/{sheetId}")]
        public async Task<IActionResult> GetSheetById(int sheetId)
        {
            var sheet = await _context.AuditSheets
                .Where(s => s.Id == sheetId)
                .Include(s => s.Rows.OrderBy(r => r.DisplayOrder))
                .Include(s => s.Columns.OrderBy(c => c.DisplayOrder)) // Sort columns by DisplayOrder
                .AsSplitQuery() 
                .FirstOrDefaultAsync();

            if (sheet == null) return NotFound();
            return Ok(sheet);
        }

        // PUT: api/auditprocesses/sheet/10
        [HttpPut("sheet/{sheetId}")]
        public async Task<IActionResult> UpdateSheet(int sheetId, [FromBody] AuditSheet updatedSheet)
        {
            if (sheetId != updatedSheet.Id) return BadRequest("Sheet ID mismatch.");

            var existingSheet = await _context.AuditSheets
                .Include(s => s.Rows)
                .Include(s => s.Columns)
                .FirstOrDefaultAsync(s => s.Id == sheetId);
            
            if (existingSheet == null) return NotFound();

            _context.Entry(existingSheet).CurrentValues.SetValues(updatedSheet);

            _context.AuditRows.RemoveRange(existingSheet.Rows);
            _context.AuditColumns.RemoveRange(existingSheet.Columns);
            
            existingSheet.Rows = updatedSheet.Rows;
            existingSheet.Columns = updatedSheet.Columns;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        // DELETE: api/auditprocesses/sheet/10
        [HttpDelete("sheet/{sheetId}")]
        public async Task<IActionResult> DeleteSheet(int sheetId)
        {
            var sheet = await _context.AuditSheets.FindAsync(sheetId);
            if (sheet == null) return NotFound();
            
            _context.AuditSheets.Remove(sheet);
            await _context.SaveChangesAsync();
            
            return NoContent();
        }
    }
}
