// Controllers/DefaultAuditProcessesController.cs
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
    public class DefaultAuditProcessesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DefaultAuditProcessesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetDefaultProcesses()
        {
            var processes = await _context.DefaultAuditProcesses
                .Include(p => p.Sheets)
                    .ThenInclude(s => s.Rows.OrderBy(r => r.DisplayOrder))
                .Include(p => p.Sheets)
                    .ThenInclude(s => s.Columns.OrderBy(c => c.DisplayOrder)) // Sort columns by DisplayOrder
                .AsSplitQuery()
                .ToListAsync();
            return Ok(processes);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetDefaultProcess(int id)
        {
            var process = await _context.DefaultAuditProcesses
                .Include(p => p.Sheets)
                    .ThenInclude(s => s.Rows.OrderBy(r => r.DisplayOrder))
                .Include(p => p.Sheets)
                    .ThenInclude(s => s.Columns.OrderBy(c => c.DisplayOrder)) // Sort columns by DisplayOrder
                .AsSplitQuery()
                .FirstOrDefaultAsync(p => p.Id == id);

            if (process == null) return NotFound();
            return Ok(process);
        }

        [HttpPost]
        public async Task<IActionResult> CreateDefaultProcess([FromBody] DefaultAuditProcess process)
        {
            _context.DefaultAuditProcesses.Add(process);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetDefaultProcess), new { id = process.Id }, process);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateDefaultProcess(int id, [FromBody] DefaultAuditProcess processUpdate)
        {
            if (id != processUpdate.Id) return BadRequest();

            var existingProcess = await _context.DefaultAuditProcesses
                .Include(p => p.Sheets)
                .ThenInclude(s => s.Rows)
                .Include(p => p.Sheets)
                .ThenInclude(s => s.Columns)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (existingProcess == null) return NotFound();

            existingProcess.Name = processUpdate.Name;

            foreach (var sheet in existingProcess.Sheets)
            {
                _context.DefaultAuditRows.RemoveRange(sheet.Rows);
                _context.DefaultAuditColumns.RemoveRange(sheet.Columns);
            }
            _context.DefaultAuditSheets.RemoveRange(existingProcess.Sheets);
            
            existingProcess.Sheets = processUpdate.Sheets;
            
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.DefaultAuditProcesses.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDefaultProcess(int id)
        {
            var process = await _context.DefaultAuditProcesses.FindAsync(id);
            if (process == null) return NotFound();
            _context.DefaultAuditProcesses.Remove(process);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}