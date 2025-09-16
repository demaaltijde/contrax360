// // Controllers/ReportingController.cs
// using Contrax360.Api.Data;
// using Contrax360.Api.Models;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;
// using System.ComponentModel.DataAnnotations;
// using System.Diagnostics;
// using System.IO;
// using System.Threading.Tasks;
// using System.Collections.Concurrent;
// using System;
// using System.Text.RegularExpressions;
// using System.Text; // Added for StringBuilder

// namespace Contrax360.Api.Controllers
// {
//     // =================================================================================
//     // In-Memory Job Management
//     // NOTE: For a production environment, consider a more persistent store like Redis or a database.
//     // =================================================================================
//     public class JobStatus
//     {
//         public string Status { get; set; } // e.g., "Pending", "Running", "Completed", "Failed"
//         public int Progress { get; set; }
//         public string Message { get; set; }
//         public byte[] Result { get; set; }
//         public string OutputFileName { get; set; }
//     }

//     public static class JobManager
//     {
//         public static readonly ConcurrentDictionary<string, JobStatus> Jobs = new ConcurrentDictionary<string, JobStatus>();
//     }

//     // =================================================================================
//     // Reporting Controller
//     // =================================================================================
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

//         [HttpPost("start-lead-schedule")]
//         public async Task<IActionResult> StartLeadSchedule([FromBody] RunAnalysisDto dto)
//         {
//             var subYear = await _context.SubcontractorYears
//                 .Include(sy => sy.Year)
//                 .FirstOrDefaultAsync(sy => sy.Id == dto.SubcontractorYearId);

//             if (subYear == null) return NotFound("Subcontractor year not found.");

//             var jobId = Guid.NewGuid().ToString();
//             var jobStatus = new JobStatus { Status = "Pending", Progress = 0, Message = "Job is queued." };
//             JobManager.Jobs[jobId] = jobStatus;

//             // Run the process in the background
//             _ = Task.Run(() => RunPythonProcess(
//                 jobId,
//                 "create_lead_schedules.py",
//                 dto,
//                 subYear,
//                 $"Lead_Schedule_{DateTime.UtcNow:yyyyMMddHHmmss}.xlsx"
//             ));

//             return Accepted(new { jobId });
//         }

//         [HttpPost("start-report-input")]
//         public async Task<IActionResult> StartReportInput([FromBody] RunAnalysisDto dto)
//         {
//             var subYear = await _context.SubcontractorYears
//                 .Include(sy => sy.Year)
//                 .FirstOrDefaultAsync(sy => sy.Id == dto.SubcontractorYearId);

//             if (subYear == null) return NotFound("Subcontractor year not found.");

//             var jobId = Guid.NewGuid().ToString();
//             var jobStatus = new JobStatus { Status = "Pending", Progress = 0, Message = "Job is queued." };
//             JobManager.Jobs[jobId] = jobStatus;

//             // Run the process in the background
//             _ = Task.Run(() => RunPythonProcess(
//                 jobId,
//                 "create_report_input.py", // Use the new script
//                 dto,
//                 subYear,
//                 $"Report_Input_{DateTime.UtcNow:yyyyMMddHHmmss}.xlsx" // Use a different output name
//             ));

//             return Accepted(new { jobId });
//         }


//         [HttpGet("status/{jobId}")]
//         public IActionResult GetStatus(string jobId)
//         {
//             if (JobManager.Jobs.TryGetValue(jobId, out var jobStatus))
//             {
//                 return Ok(new {
//                     jobStatus.Status,
//                     jobStatus.Progress,
//                     jobStatus.Message
//                 });
//             }
//             return NotFound();
//         }

//         [HttpGet("result/{jobId}")]
//         public IActionResult GetResult(string jobId)
//         {
//             if (JobManager.Jobs.TryGetValue(jobId, out var jobStatus) && jobStatus.Status == "Completed")
//             {
//                 // Optionally remove the job after retrieval to clean up memory
//                 JobManager.Jobs.TryRemove(jobId, out _);

//                 return File(jobStatus.Result, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", jobStatus.OutputFileName);
//             }
//             return NotFound("Job not found or not completed.");
//         }

//         private async Task RunPythonProcess(string jobId, string scriptName, RunAnalysisDto dto, SubcontractorYear subYear, string outputFileName)
//         {
//             var errorMessages = new StringBuilder();
//             try
//             {
//                 JobManager.Jobs[jobId].Status = "Running";
//                 JobManager.Jobs[jobId].Message = "Starting process...";

//                 var bucketName = _configuration["AWS:BucketName"];
//                 var scriptPath = Path.Combine("ReportingService", scriptName);
//                 var pythonExecutable = GetPythonExecutablePath();

//                 var startInfo = new ProcessStartInfo
//                 {
//                     FileName = pythonExecutable,
//                     Arguments = $"\"{scriptPath}\" \"{bucketName}\" \"{dto.SourceFileKey}\" \"{subYear.Year.StartDate:o}\" \"{subYear.Year.EndDate:o}\"",
//                     RedirectStandardOutput = true,
//                     RedirectStandardError = true,
//                     UseShellExecute = false,
//                     CreateNoWindow = true,
//                     WorkingDirectory = Directory.GetCurrentDirectory()
//                 };

//                 using var process = new Process { StartInfo = startInfo };

//                 process.ErrorDataReceived += (sender, args) =>
//                 {
//                     if (!string.IsNullOrEmpty(args.Data))
//                     {
//                         // Parse progress from stderr
//                         var match = Regex.Match(args.Data, @"^PROGRESS:(\d+):(.*)$");
//                         if (match.Success && int.TryParse(match.Groups[1].Value, out int progress))
//                         {
//                             if (JobManager.Jobs.TryGetValue(jobId, out var jobStatus))
//                             {
//                                 jobStatus.Progress = progress;
//                                 jobStatus.Message = match.Groups[2].Value.Trim();
//                             }
//                         }
//                         else
//                         {
//                             // If it's not a progress update, it's a real error message.
//                             errorMessages.AppendLine(args.Data);
//                         }
//                     }
//                 };

//                 process.Start();
//                 process.BeginErrorReadLine(); // Asynchronously read the error stream

//                 using var memoryStream = new MemoryStream();
//                 // Asynchronously read the output stream
//                 await process.StandardOutput.BaseStream.CopyToAsync(memoryStream);

//                 // Wait for the process to finish
//                 await process.WaitForExitAsync();

//                 if (process.ExitCode == 0)
//                 {
//                     var jobStatus = JobManager.Jobs[jobId];
//                     jobStatus.Status = "Completed";
//                     jobStatus.Progress = 100;
//                     jobStatus.Message = "File processed successfully.";
//                     jobStatus.Result = memoryStream.ToArray();
//                     jobStatus.OutputFileName = outputFileName;
//                 }
//                 else
//                 {
//                     JobManager.Jobs[jobId].Status = "Failed";
//                     JobManager.Jobs[jobId].Message = $"Script failed: {errorMessages.ToString()}";
//                 }
//             }
//             catch (Exception ex)
//             {
//                 JobManager.Jobs[jobId].Status = "Failed";
//                 JobManager.Jobs[jobId].Message = $"An internal error occurred: {ex.Message}";
//             }
//         }

//         private string GetPythonExecutablePath()
//         {
//             var scriptDir = "ReportingService";
//             if (System.Runtime.InteropServices.RuntimeInformation.IsOSPlatform(System.Runtime.InteropServices.OSPlatform.Windows))
//             {
//                 return Path.Combine(scriptDir, "venv", "Scripts", "python.exe");
//             }
//             return Path.Combine(scriptDir, "venv", "bin", "python");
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
using Contrax360.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.Diagnostics;
using System.IO;
using System.Threading.Tasks;
using System.Collections.Concurrent;
using System;
using System.Text.RegularExpressions;
using System.Text;
using Amazon.S3;
using Amazon.S3.Model;
using System.Collections.Generic;

namespace Contrax360.Api.Controllers
{
    // =================================================================================
    // In-Memory Job Management
    // =================================================================================
    public class JobStatus
    {
        public string Status { get; set; } // e.g., "Pending", "Running", "Completed", "Failed"
        public int Progress { get; set; }
        public string Message { get; set; }
        public string ResultUrl { get; set; } // Changed from byte[] to a URL
        public string OutputFileName { get; set; }
    }

    public static class JobManager
    {
        public static readonly ConcurrentDictionary<string, JobStatus> Jobs = new ConcurrentDictionary<string, JobStatus>();
    }

    // =================================================================================
    // Reporting Controller
    // =================================================================================
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class ReportingController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly IAmazonS3 _s3Client; // Inject S3 client

        public ReportingController(ApplicationDbContext context, IConfiguration configuration, IAmazonS3 s3Client)
        {
            _context = context;
            _configuration = configuration;
            _s3Client = s3Client;
        }

        [HttpPost("start-lead-schedule")]
        public async Task<IActionResult> StartLeadSchedule([FromBody] RunAnalysisDto dto)
        {
            var subYear = await GetSubcontractorYear(dto.SubcontractorYearId);
            if (subYear == null) return NotFound("Subcontractor year not found.");
            if (subYear.Year == null) return BadRequest("The selected Subcontractor Year assignment is missing a valid Year. Please check data integrity.");


            var jobId = Guid.NewGuid().ToString();
            JobManager.Jobs[jobId] = new JobStatus { Status = "Pending", Progress = 0, Message = "Job is queued." };

            var arguments = new List<string> {
                $"\"{_configuration["AWS:BucketName"]}\"",
                $"\"{dto.SourceFileKey}\"",
                $"\"{subYear.Year.StartDate:o}\"",
                $"\"{subYear.Year.EndDate:o}\""
            };

            _ = Task.Run(() => RunPythonProcess(jobId, "create_lead_schedules.py", subYear, "Lead_Schedule.xlsx", arguments));

            return Accepted(new { jobId });
        }
        
        [HttpPost("start-report-input")]
        public async Task<IActionResult> StartReportInput([FromBody] RunAnalysisDto dto)
        {
            var subYear = await GetSubcontractorYear(dto.SubcontractorYearId);
            if (subYear == null) return NotFound("Subcontractor year not found.");
            if (subYear.Year == null) return BadRequest("The selected Subcontractor Year assignment is missing a valid Year. Please check data integrity.");

            var jobId = Guid.NewGuid().ToString();
            JobManager.Jobs[jobId] = new JobStatus { Status = "Pending", Progress = 0, Message = "Job is queued." };

            var arguments = new List<string> {
                $"\"{_configuration["AWS:BucketName"]}\"",
                $"\"{dto.SourceFileKey}\"",
                $"\"{subYear.Year.StartDate:o}\"",
                $"\"{subYear.Year.EndDate:o}\""
            };

            _ = Task.Run(() => RunPythonProcess(jobId, "create_report_input.py", subYear, "Report_Input.xlsx", arguments));

            return Accepted(new { jobId });
        }

        [HttpPost("start-labour-cost")]
        public async Task<IActionResult> StartLabourCost([FromBody] RunLabourCostAnalysisDto dto)
        {
             var subYear = await GetSubcontractorYear(dto.SubcontractorYearId);
            if (subYear == null) return NotFound("Subcontractor year not found.");
            if (subYear.Year == null) return BadRequest("The selected Subcontractor Year assignment is missing a valid Year. Please check data integrity.");


            var jobId = Guid.NewGuid().ToString();
            JobManager.Jobs[jobId] = new JobStatus { Status = "Pending", Progress = 0, Message = "Job is queued." };

            var arguments = new List<string> {
                $"\"{_configuration["AWS:BucketName"]}\"",
                $"\"{dto.NationalsCostKey}\"",
                $"\"{dto.ExpatsCostKey}\"",
                $"\"{dto.AllowedNationalsKey}\"",
                $"\"{dto.AllowedExpatsKey}\""
            };

            _ = Task.Run(() => RunPythonProcess(jobId, "create_labour_cost_analysis.py", subYear, "LabourAnalysis.xlsx", arguments));

            return Accepted(new { jobId });
        }

        [HttpPost("start-depreciation")]
        public async Task<IActionResult> StartDepreciation([FromBody] RunDepreciationAnalysisDto dto)
        {
            var subYear = await GetSubcontractorYear(dto.SubcontractorYearId);
            if (subYear == null) return NotFound("Subcontractor year not found.");
            if (subYear.Year == null) return BadRequest("The selected Subcontractor Year assignment is missing a valid Year. Please check data integrity.");

            var jobId = Guid.NewGuid().ToString();
            JobManager.Jobs[jobId] = new JobStatus { Status = "Pending", Progress = 0, Message = "Job is queued." };

            var arguments = new List<string> {
                $"\"{_configuration["AWS:BucketName"]}\"",
                $"\"{dto.FleetDepreciationKey}\"",
                $"\"{dto.AllowedAssetDepreciationKey}\""
            };
            
            _ = Task.Run(() => RunPythonProcess(jobId, "create_depreciation_analysis.py", subYear, "DepreciationAnalysis.xlsx", arguments));

            return Accepted(new { jobId });
        }
        
        [HttpPost("start-generate-report")]
        public async Task<IActionResult> StartGenerateReport([FromBody] RunAnalysisDto dto)
        {
            var subYear = await GetSubcontractorYear(dto.SubcontractorYearId);
            if (subYear == null) return NotFound("Subcontractor year not found.");
            if (subYear.Year == null) return BadRequest("The selected Subcontractor Year assignment is missing a valid Year.");

            var jobId = Guid.NewGuid().ToString();
            JobManager.Jobs[jobId] = new JobStatus { Status = "Pending", Progress = 0, Message = "Job is queued." };

            var arguments = new List<string> {
                $"\"{_configuration["AWS:BucketName"]}\"",
                $"\"{dto.SourceFileKey}\"",
                $"\"{subYear.Year.StartDate:o}\"",
                $"\"{subYear.Year.EndDate:o}\""
            };

            _ = Task.Run(() => RunPythonProcess(jobId, "generate_word_report.py", subYear, "Audit_Report.docx", arguments));

            return Accepted(new { jobId });
        }


        [HttpGet("status/{jobId}")]
        public IActionResult GetStatus(string jobId)
        {
            if (JobManager.Jobs.TryGetValue(jobId, out var jobStatus))
            {
                return Ok(new { jobStatus.Status, jobStatus.Progress, jobStatus.Message });
            }
            return NotFound();
        }

        [HttpGet("result/{jobId}")]
        public IActionResult GetResult(string jobId)
        {
            if (JobManager.Jobs.TryGetValue(jobId, out var jobStatus) && jobStatus.Status == "Completed")
            {
                JobManager.Jobs.TryRemove(jobId, out _);
                return Ok(new { downloadUrl = jobStatus.ResultUrl });
            }
            return NotFound("Job not found or not completed.");
        }
        
        private async Task<SubcontractorYear> GetSubcontractorYear(int subcontractorYearId)
        {
            return await _context.SubcontractorYears
                .Include(sy => sy.Year)
                .Include(sy => sy.Company)
                .Include(sy => sy.Mine)
                .Include(sy => sy.Subcontractor)
                .FirstOrDefaultAsync(sy => sy.Id == subcontractorYearId);
        }

        private async Task RunPythonProcess(string jobId, string scriptName, SubcontractorYear subYear, string outputFileName, List<string> scriptArgs)
        {
            var errorMessages = new StringBuilder();
            try
            {
                JobManager.Jobs[jobId].Status = "Running";
                JobManager.Jobs[jobId].Message = "Starting process...";

                var scriptPath = Path.Combine("ReportingService", scriptName);
                var pythonExecutable = GetPythonExecutablePath();

                var startInfo = new ProcessStartInfo
                {
                    FileName = pythonExecutable,
                    Arguments = $"\"{scriptPath}\" {string.Join(" ", scriptArgs)}",
                    RedirectStandardOutput = true,
                    RedirectStandardError = true,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    WorkingDirectory = Directory.GetCurrentDirectory()
                };

                using var process = new Process { StartInfo = startInfo };

                process.ErrorDataReceived += (sender, args) =>
                {
                    if (!string.IsNullOrEmpty(args.Data))
                    {
                        var match = Regex.Match(args.Data, @"^PROGRESS:(\d+):(.*)$");
                        if (match.Success && int.TryParse(match.Groups[1].Value, out int progress))
                        {
                            if (JobManager.Jobs.TryGetValue(jobId, out var jobStatus))
                            {
                                jobStatus.Progress = progress;
                                jobStatus.Message = match.Groups[2].Value.Trim();
                            }
                        }
                        else { errorMessages.AppendLine(args.Data); }
                    }
                };

                process.Start();
                process.BeginErrorReadLine();

                using var memoryStream = new MemoryStream();
                await process.StandardOutput.BaseStream.CopyToAsync(memoryStream);
                await process.WaitForExitAsync();

                if (process.ExitCode == 0)
                {
                    JobManager.Jobs[jobId].Progress = 99;
                    JobManager.Jobs[jobId].Message = "Uploading result to S3...";

                    var bucketName = _configuration["AWS:BucketName"];
                    var companyName = new string(subYear.Company.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
                    var subName = new string(subYear.Subcontractor.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
                    var mineName = new string(subYear.Mine.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
                    var yearName = new string(subYear.Year.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
                    var s3Key = $"{companyName}/{subName}_{mineName}_{yearName}/AnalyzedData/{outputFileName}";

                    var contentType = "application/octet-stream";
                    if(outputFileName.EndsWith(".xlsx"))
                    {
                        contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
                    }
                    else if (outputFileName.EndsWith(".docx"))
                    {
                        contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
                    }


                    var putRequest = new PutObjectRequest { 
                        BucketName = bucketName, 
                        Key = s3Key, 
                        InputStream = new MemoryStream(memoryStream.ToArray()),
                        ContentType = contentType
                    };
                    await _s3Client.PutObjectAsync(putRequest);

                    var presignedUrlRequest = new GetPreSignedUrlRequest { BucketName = bucketName, Key = s3Key, Expires = DateTime.UtcNow.AddHours(1) };
                    var downloadUrl = _s3Client.GetPreSignedURL(presignedUrlRequest);

                    var jobStatus = JobManager.Jobs[jobId];
                    jobStatus.Status = "Completed";
                    jobStatus.Progress = 100;
                    jobStatus.Message = "File processed successfully.";
                    jobStatus.ResultUrl = downloadUrl;
                    jobStatus.OutputFileName = outputFileName;
                }
                else
                {
                    JobManager.Jobs[jobId].Status = "Failed";
                    JobManager.Jobs[jobId].Message = $"Script failed: {errorMessages.ToString()}";
                }
            }
            catch (Exception ex)
            {
                JobManager.Jobs[jobId].Status = "Failed";
                JobManager.Jobs[jobId].Message = $"An internal error occurred: {ex.Message}";
            }
        }

        private string GetPythonExecutablePath()
        {
            var scriptDir = "ReportingService";
            if (System.Runtime.InteropServices.RuntimeInformation.IsOSPlatform(System.Runtime.InteropServices.OSPlatform.Windows))
            {
                return Path.Combine(scriptDir, "venv", "Scripts", "python.exe");
            }
            return Path.Combine(scriptDir, "venv", "bin", "python");
        }
    }

    public class RunAnalysisDto
    {
        [Required] public string SourceFileKey { get; set; }
        [Required] public int SubcontractorYearId { get; set; }
    }
    
    public class RunLabourCostAnalysisDto
    {
        [Required] public string NationalsCostKey { get; set; }
        [Required] public string ExpatsCostKey { get; set; }
        [Required] public string AllowedNationalsKey { get; set; }
        [Required] public string AllowedExpatsKey { get; set; }
        [Required] public int SubcontractorYearId { get; set; }
    }

    public class RunDepreciationAnalysisDto
    {
        [Required] public string FleetDepreciationKey { get; set; }
        [Required] public string AllowedAssetDepreciationKey { get; set; }
        [Required] public int SubcontractorYearId { get; set; }
    }
    
    public class RunRevenueCheckDto
    {
        [Required] public string SourceFileKey { get; set; }
        [Required] public int AuditId { get; set; }
    }
}

