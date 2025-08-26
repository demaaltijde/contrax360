// // Controllers/ReportingController.cs
// using Contrax360.Api.Data;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;
// using System.ComponentModel.DataAnnotations;
// using System.Diagnostics;
// using System.IO; // Required for Path.Combine
// using System.Threading.Tasks;

// namespace Contrax360.Api.Controllers
// {
//     [Authorize(Roles = "Admin")]
//     [Route("api/[controller]")]
//     [ApiController]
//     public class ReportingController : ControllerBase
//     {
//         private readonly ApplicationDbContext _context;
//         private readonly IConfiguration _configuration;

//         public ReportingController(ApplicationDbContext context, IConfiguration configuration)
//         {
//             _context = context;
//             _configuration = configuration;
//         }

//         [HttpPost("run-lead-schedule")]
//         public async Task<IActionResult> RunLeadSchedule([FromBody] RunAnalysisDto dto)
//         {
//             var subYear = await _context.SubcontractorYears
//                 .Include(sy => sy.Year)
//                 .Include(sy => sy.Company)
//                 .Include(sy => sy.Subcontractor)
//                 .Include(sy => sy.Mine)
//                 .FirstOrDefaultAsync(sy => sy.Id == dto.SubcontractorYearId);

//             if (subYear == null) return NotFound("Subcontractor year not found.");

//             var bucketName = _configuration["AWS:BucketName"];
            
//             // --- START OF CHANGE ---
//             // Reconstruct the S3 path from database details to ensure correctness.
//             var companyName = new string(subYear.Company.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var subName = new string(subYear.Subcontractor.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var mineName = new string(subYear.Mine.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var yearName = new string(subYear.Year.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());

//             // Define the output directory based on the file type being analyzed.
//             // For a requested file, the output should go in the "Files" folder.
//             var outputDirectory = $"{companyName}/{subName}_{mineName}_{yearName}/Files";
//             var outputFileName = $"Lead_Schedule_{Guid.NewGuid()}.xlsx";
//             var outputKey = $"{outputDirectory}/{outputFileName}";
//             // --- END OF CHANGE ---
            
//             // Determine the correct path to the Python executable based on the OS
//             var pythonExecutable = "python"; // Default for systems where 'python' is in the PATH
//             var scriptPath = Path.Combine("ReportingService", "create_lead_schedules.py");

//             if (System.Runtime.InteropServices.RuntimeInformation.IsOSPlatform(System.Runtime.InteropServices.OSPlatform.Windows))
//             {
//                 pythonExecutable = Path.Combine("ReportingService", "venv", "Scripts", "python.exe");
//             }
//             else // macOS or Linux
//             {
//                 pythonExecutable = Path.Combine("ReportingService", "venv", "bin", "python");
//             }

//             var startInfo = new ProcessStartInfo
//             {
//                 FileName = pythonExecutable,
//                 Arguments = $"\"{scriptPath}\" \"{bucketName}\" \"{dto.SourceFileKey}\" \"{outputKey}\" \"{subYear.Year.StartDate:o}\" \"{subYear.Year.EndDate:o}\"",
//                 RedirectStandardOutput = true,
//                 RedirectStandardError = true,
//                 UseShellExecute = false,
//                 CreateNoWindow = true,
//                 WorkingDirectory = Directory.GetCurrentDirectory()
//             };
            
//             using var process = Process.Start(startInfo);
//             if (process == null) return StatusCode(500, "Failed to start reporting process.");

//             string output = await process.StandardOutput.ReadToEndAsync();
//             string errors = await process.StandardError.ReadToEndAsync();
//             await process.WaitForExitAsync();

//             if (process.ExitCode != 0)
//             {
//                 // Return the actual error from the Python script for easier debugging
//                 return StatusCode(500, $"Python script failed with exit code {process.ExitCode}:\n--- STDOUT ---\n{output}\n--- STDERR ---\n{errors}");
//             }

//             return Ok(new { message = "Lead schedule generated successfully.", outputKey, scriptOutput = output });
//         }
//     }

//     public class RunAnalysisDto
//     {
//         [Required]
//         public string SourceFileKey { get; set; }
//         [Required]
//         public int SubcontractorYearId { get; set; }
//     }
// }

// Controllers/ReportingController.cs
using Contrax360.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.Diagnostics;
using System.IO;
using System.Threading.Tasks;

namespace Contrax360.Api.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class ReportingController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public ReportingController(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("run-lead-schedule")]
        public async Task<IActionResult> RunLeadSchedule([FromBody] RunAnalysisDto dto)
        {
            var subYear = await _context.SubcontractorYears
                .Include(sy => sy.Year)
                .FirstOrDefaultAsync(sy => sy.Id == dto.SubcontractorYearId);

            if (subYear == null) return NotFound("Subcontractor year not found.");

            var bucketName = _configuration["AWS:BucketName"];
            
            var pythonExecutable = "python";
            var scriptPath = Path.Combine("ReportingService", "create_lead_schedules.py");

            if (System.Runtime.InteropServices.RuntimeInformation.IsOSPlatform(System.Runtime.InteropServices.OSPlatform.Windows))
            {
                pythonExecutable = Path.Combine("ReportingService", "venv", "Scripts", "python.exe");
            }
            else 
            {
                pythonExecutable = Path.Combine("ReportingService", "venv", "bin", "python");
            }

            var startInfo = new ProcessStartInfo
            {
                FileName = pythonExecutable,
                Arguments = $"\"{scriptPath}\" \"{bucketName}\" \"{dto.SourceFileKey}\" \"{subYear.Year.StartDate:o}\" \"{subYear.Year.EndDate:o}\"",
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true,
                WorkingDirectory = Directory.GetCurrentDirectory()
            };
            
            using var process = Process.Start(startInfo);
            if (process == null) return StatusCode(500, "Failed to start reporting process.");

            using var memoryStream = new MemoryStream();
            await process.StandardOutput.BaseStream.CopyToAsync(memoryStream);
            string errors = await process.StandardError.ReadToEndAsync();
            await process.WaitForExitAsync();

            if (process.ExitCode != 0)
            {
                return StatusCode(500, $"Python script failed: {errors}");
            }

            memoryStream.Seek(0, SeekOrigin.Begin);
            var outputFileName = $"Lead_Schedule_{DateTime.UtcNow:yyyyMMddHHmmss}.xlsx";
            
            return File(memoryStream.ToArray(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", outputFileName);
        }

        // NEW: Endpoint to run the Report Input script
        [HttpPost("run-report-input")]
        public async Task<IActionResult> RunReportInput([FromBody] RunAnalysisDto dto)
        {
            var subYear = await _context.SubcontractorYears
                .Include(sy => sy.Year)
                .FirstOrDefaultAsync(sy => sy.Id == dto.SubcontractorYearId);

            if (subYear == null) return NotFound("Subcontractor year not found.");

            var bucketName = _configuration["AWS:BucketName"];
            
            var pythonExecutable = "python";
            var scriptPath = Path.Combine("ReportingService", "create_report_input.py");

            if (System.Runtime.InteropServices.RuntimeInformation.IsOSPlatform(System.Runtime.InteropServices.OSPlatform.Windows))
            {
                pythonExecutable = Path.Combine("ReportingService", "venv", "Scripts", "python.exe");
            }
            else 
            {
                pythonExecutable = Path.Combine("ReportingService", "venv", "bin", "python");
            }

            var startInfo = new ProcessStartInfo
            {
                FileName = pythonExecutable,
                Arguments = $"\"{scriptPath}\" \"{bucketName}\" \"{dto.SourceFileKey}\" \"{subYear.Year.StartDate:o}\" \"{subYear.Year.EndDate:o}\"",
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true,
                WorkingDirectory = Directory.GetCurrentDirectory()
            };
            
            using var process = Process.Start(startInfo);
            if (process == null) return StatusCode(500, "Failed to start reporting process.");

            using var memoryStream = new MemoryStream();
            await process.StandardOutput.BaseStream.CopyToAsync(memoryStream);
            string errors = await process.StandardError.ReadToEndAsync();
            await process.WaitForExitAsync();

            if (process.ExitCode != 0)
            {
                return StatusCode(500, $"Python script failed: {errors}");
            }

            memoryStream.Seek(0, SeekOrigin.Begin);
            var outputFileName = $"Report_Input_{DateTime.UtcNow:yyyyMMddHHmmss}.xlsx";
            
            return File(memoryStream.ToArray(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", outputFileName);
        }
    }

    public class RunAnalysisDto
    {
        [Required]
        public string SourceFileKey { get; set; }
        [Required]
        public int SubcontractorYearId { get; set; }
    }
}
