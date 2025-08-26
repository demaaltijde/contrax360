// Controllers/CompaniesController.cs
using Contrax360.Api.Data;
using Contrax360.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace Contrax360.Api.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class CompaniesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CompaniesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // --- Company Endpoints ---

        [HttpPost("company")]
        public async Task<IActionResult> CreateCompany([FromBody] Company company)
        {
            if (await _context.Companies.AnyAsync(c => c.Name == company.Name))
                return BadRequest("A company with this name already exists.");
            
            _context.Companies.Add(company);
            await _context.SaveChangesAsync();
            return Ok(company);
        }

        [HttpGet("companies")]
        public async Task<IActionResult> GetCompanies()
        {
            return Ok(await _context.Companies.OrderBy(c => c.Name).ToListAsync());
        }

        // --- Mine Endpoints ---

        [HttpPost("mine")]
        public async Task<IActionResult> CreateMine([FromBody] Mine mine)
        {
            _context.Mines.Add(mine);
            await _context.SaveChangesAsync();
            return Ok(mine);
        }

        [HttpGet("company/{companyId}/mines")]
        public async Task<IActionResult> GetMinesForCompany(int companyId)
        {
            var mines = await _context.Mines
                .Where(m => m.CompanyId == companyId)
                .OrderBy(m => m.Name)
                .ToListAsync();
            return Ok(mines);
        }

        // --- Year Endpoints ---

        // DTO (Data Transfer Object) for creating a Year
        public class CreateYearDto
        {
            [Required]
            public string Name { get; set; }
            [Required]
            public DateTime StartDate { get; set; }
            [Required]
            public DateTime EndDate { get; set; }
            [Required]
            public int MineId { get; set; }
        }

        [HttpPost("year")]
        public async Task<IActionResult> CreateYear([FromBody] CreateYearDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var newYear = new Year
            {
                Name = dto.Name,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                MineId = dto.MineId
            };
            
            _context.Years.Add(newYear);
            await _context.SaveChangesAsync();
            return Ok(newYear);
        }

        [HttpGet("mine/{mineId}/years")]
        public async Task<IActionResult> GetYearsForMine(int mineId)
        {
            var years = await _context.Years
                .Where(y => y.MineId == mineId)
                .OrderBy(y => y.Name)
                .ToListAsync();
            return Ok(years);
        }
    }
}