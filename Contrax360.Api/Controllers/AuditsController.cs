// // Controllers/AuditsController.cs
// using Contrax360.Api.Data;
// using Contrax360.Api.Models;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;
// using System;
// using System.Linq;
// using System.Threading.Tasks;

// namespace Contrax360.Api.Controllers
// {
//     [Authorize(Roles = "Admin")]
//     [Route("api/[controller]")]
//     [ApiController]
//     public class AuditsController : ControllerBase
//     {
//         private readonly ApplicationDbContext _context;
//         public AuditsController(ApplicationDbContext context) { _context = context; }

//         [HttpPost]
//         public async Task<IActionResult> CreateAudit([FromBody] AuditCreationDto auditDto)
//         {
//             if (!ModelState.IsValid) return BadRequest(ModelState);
//             var audit = new Audit
//             {
//                 SubcontractorYearId = auditDto.SubcontractorYearId,
//                 FileRequests = auditDto.FileRequests.Select(fr => new AuditFileRequest { FileName = fr.FileName }).ToList(),
//                 ProcessStatuses = auditDto.ProcessIds.Select(id => new AuditProcessStatus { AuditProcessId = id }).ToList()
//             };
//             _context.Audits.Add(audit);
//             await _context.SaveChangesAsync();
//             return Ok(audit);
//         }
        
//         [HttpGet]
//         public async Task<IActionResult> GetAudits()
//         {
//             var audits = await _context.Audits
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Subcontractor)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Company)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Mine)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Year)
//                 .Select(a => new {
//                     a.Id, 
//                     Subcontractor = a.SubcontractorYear.Subcontractor.Name, 
//                     Company = a.SubcontractorYear.Company.Name,
//                     Mine = a.SubcontractorYear.Mine.Name, 
//                     Year = a.SubcontractorYear.Year.Name, 
//                     a.Status, 
//                     a.CreatedAt
//                 }).OrderByDescending(a => a.CreatedAt).ToListAsync();
//             return Ok(audits);
//         }

//         [HttpGet("{id}")]
//         public async Task<IActionResult> GetAuditById(int id)
//         {
//             var audit = await _context.Audits
//                 .Include(a => a.ProcessStatuses).ThenInclude(ps => ps.AuditProcess)
//                 .Include(a => a.FileRequests)
//                 .Include(a => a.SampleTypes).ThenInclude(st => st.Samples)
//                 .AsSplitQuery().FirstOrDefaultAsync(a => a.Id == id);
//             if (audit == null) return NotFound();
//             return Ok(audit);
//         }

//         [HttpPut("process-status/{id}")]
//         public async Task<IActionResult> UpdateProcessStatus(int id, [FromBody] StatusUpdateDto dto)
//         {
//             var item = await _context.AuditProcessStatuses.FindAsync(id);
//             if (item == null) return NotFound();
            
//             item.Status = dto.Status;
//             if (item.Status == "Uploaded" || item.Status == "Uploaded - Changes Made")
//             {
//                 item.CompletedAt = DateTime.UtcNow;
//             } 
//             else
//             {
//                 item.CompletedAt = null;
//             }

//             await _context.SaveChangesAsync();
//             return Ok(item);
//         }

//         [HttpPut("file-status/{id}")]
//         public async Task<IActionResult> UpdateFileStatus(int id, [FromBody] StatusUpdateDto dto)
//         {
//             var item = await _context.AuditFileRequests.FindAsync(id);
//             if (item == null) return NotFound();

//             item.Status = dto.Status;
//             if (item.Status != "Not Uploaded")
//             {
//                 item.CompletedAt = DateTime.UtcNow;
//             }
//             else
//             {
//                 item.CompletedAt = null;
//             }

//             await _context.SaveChangesAsync();
//             return Ok(item);
//         }

//         [HttpPost("{id}/processes")]
//         public async Task<IActionResult> AddProcessesToAudit(int id, [FromBody] AddProcessesDto dto)
//         {
//             var audit = await _context.Audits.FindAsync(id);
//             if (audit == null) return NotFound();

//             foreach (var processId in dto.ProcessIds)
//             {
//                 var processExists = await _context.AuditProcessStatuses
//                     .AnyAsync(ps => ps.AuditId == id && ps.AuditProcessId == processId);
                
//                 if (!processExists)
//                 {
//                     _context.AuditProcessStatuses.Add(new AuditProcessStatus { AuditId = id, AuditProcessId = processId });
//                 }
//             }
//             await _context.SaveChangesAsync();
//             return Ok();
//         }

//         [HttpPost("{id}/files")]
//         public async Task<IActionResult> AddFilesToAudit(int id, [FromBody] AddFilesDto dto)
//         {
//             var audit = await _context.Audits.FindAsync(id);
//             if (audit == null) return NotFound();

//             foreach (var fileName in dto.FileNames)
//             {
//                 _context.AuditFileRequests.Add(new AuditFileRequest { AuditId = id, FileName = fileName });
//             }
//             await _context.SaveChangesAsync();
//             return Ok();
//         }

//         [HttpDelete("process-status/{id}")]
//         public async Task<IActionResult> DeleteProcessFromAudit(int id)
//         {
//             var item = await _context.AuditProcessStatuses.FindAsync(id);
//             if (item == null) return NotFound();
//             _context.AuditProcessStatuses.Remove(item);
//             await _context.SaveChangesAsync();
//             return NoContent();
//         }

//         [HttpDelete("file-request/{id}")]
//         public async Task<IActionResult> DeleteFileRequestFromAudit(int id)
//         {
//             var item = await _context.AuditFileRequests.FindAsync(id);
//             if (item == null) return NotFound();
//             _context.AuditFileRequests.Remove(item);
//             await _context.SaveChangesAsync();
//             return NoContent();
//         }
        
//         [HttpPut("{id}/activate-samples")]
//         public async Task<IActionResult> ActivateSamples(int id)
//         {
//             var audit = await _context.Audits.FindAsync(id);
//             if (audit == null) return NotFound();
//             audit.SamplesActivated = true;
//             await _context.SaveChangesAsync();
//             return Ok(new { message = "Sampling activated for this audit." });
//         }

//         [HttpPost("{id}/sample-types")]
//         public async Task<IActionResult> CreateSampleType(int id, [FromBody] SampleType sampleType)
//         {
//             var audit = await _context.Audits.FindAsync(id);
//             if (audit == null) return NotFound("Audit not found.");
//             sampleType.AuditId = id;
//             _context.SampleTypes.Add(sampleType);
//             await _context.SaveChangesAsync();
//             return Ok(sampleType);
//         }

//         [HttpPost("/api/sample-types/{sampleTypeId}/samples")]
//         public async Task<IActionResult> CreateSample(int sampleTypeId, [FromBody] Sample sample)
//         {
//             var sampleType = await _context.SampleTypes.FindAsync(sampleTypeId);
//             if (sampleType == null) return NotFound("Sample Type not found.");
//             sample.SampleTypeId = sampleTypeId;
//             _context.Samples.Add(sample);
//             await _context.SaveChangesAsync();
//             return Ok(sample);
//         }
//     }

//     // --- DTOs ---
//     public class AuditCreationDto 
//     {
//         public int SubcontractorYearId { get; set; }
//         public int[] ProcessIds { get; set; }
//         public AuditFileRequestDto[] FileRequests { get; set; }
//     }
//     public class AuditFileRequestDto 
//     {
//         public string FileName { get; set; }
//     }
//     public class StatusUpdateDto 
//     {
//         public string Status { get; set; }
//     }
//     public class AddProcessesDto 
//     {
//         public int[] ProcessIds { get; set; }
//     }
//     public class AddFilesDto 
//     {
//         public string[] FileNames { get; set; }
//     }
// }

// Controllers/AuditsController.cs
using Amazon.S3;
using Amazon.S3.Model;
using Contrax360.Api.Data;
using Contrax360.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Contrax360.Api.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class AuditsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IAmazonS3 _s3Client;
        private readonly IConfiguration _configuration;

        public AuditsController(ApplicationDbContext context, IAmazonS3 s3Client, IConfiguration configuration)
        {
            _context = context;
            _s3Client = s3Client;
            _configuration = configuration;
        }

        // POST: api/audits
        [HttpPost]
        public async Task<IActionResult> CreateAudit([FromBody] AuditCreationDto auditDto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var audit = new Audit
            {
                SubcontractorYearId = auditDto.SubcontractorYearId,
                FileRequests = auditDto.FileIds.Select(id => new AuditFileRequest { StoredFileId = id }).ToList(),
                ProcessStatuses = auditDto.ProcessIds.Select(id => new AuditProcessStatus { AuditProcessId = id }).ToList()
            };

            _context.Audits.Add(audit);
            await _context.SaveChangesAsync();

            return Ok(audit);
        }

        // GET: api/audits
        [HttpGet]
        public async Task<IActionResult> GetAudits()
        {
            var audits = await _context.Audits
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Subcontractor)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Company)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Mine)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Year)
                .Select(a => new 
                {
                    a.Id,
                    Subcontractor = a.SubcontractorYear != null && a.SubcontractorYear.Subcontractor != null ? a.SubcontractorYear.Subcontractor.Name : "N/A",
                    Company = a.SubcontractorYear != null && a.SubcontractorYear.Company != null ? a.SubcontractorYear.Company.Name : "N/A",
                    Mine = a.SubcontractorYear != null && a.SubcontractorYear.Mine != null ? a.SubcontractorYear.Mine.Name : "N/A",
                    Year = a.SubcontractorYear != null && a.SubcontractorYear.Year != null ? a.SubcontractorYear.Year.Name : "N/A",
                    a.Status,
                    a.CreatedAt
                })
                .OrderByDescending(a => a.CreatedAt)
                .ToListAsync();

            return Ok(audits);
        }

        // GET: api/audits/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetAuditById(int id)
        {
            var audit = await _context.Audits
                .Include(a => a.ProcessStatuses).ThenInclude(ps => ps.AuditProcess)
                .Include(a => a.FileRequests).ThenInclude(fr => fr.StoredFile) // Include StoredFile relationship
                .Include(a => a.SampleTypes).ThenInclude(st => st.Samples)
                .AsSplitQuery()
                .FirstOrDefaultAsync(a => a.Id == id);

            if (audit == null) return NotFound();

            // Manually shape the response to prevent circular references
            var response = new 
            {
                audit.Id,
                audit.SubcontractorYearId,
                audit.Status,
                audit.CreatedAt,
                audit.SamplesActivated,
                ProcessStatuses = audit.ProcessStatuses.Select(ps => new {
                    ps.Id,
                    ps.Status,
                    AuditProcess = new { ps.AuditProcess.Id, ps.AuditProcess.Name }
                }),
                FileRequests = audit.FileRequests.Select(fr => new {
                    fr.Id,
                    fr.FileName,
                    fr.Status,
                    fr.S3ObjectKey,
                    StoredFile = fr.StoredFile != null ? new { fr.StoredFile.Id, fr.StoredFile.Name } : null
                }),
                SampleTypes = audit.SampleTypes.Select(st => new {
                    st.Id,
                    st.Name,
                    Samples = st.Samples.Select(s => new { s.Id, s.Name, s.Description, s.IsUploaded })
                })
            };
            
            return Ok(response);
        }

        // GET: api/audits/{id}/upload-status
        [HttpGet("{id}/upload-status")]
        public async Task<IActionResult> GetAuditUploadStatus(int id)
        {
            var audit = await _context.Audits
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Company)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Subcontractor)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Mine)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Year)
                .AsNoTracking()
                .FirstOrDefaultAsync(a => a.Id == id);

            if (audit == null) return NotFound();

            var bucketName = _configuration["AWS:BucketName"];
            if (string.IsNullOrEmpty(bucketName)) return StatusCode(500, "S3 Bucket not configured.");

            var companyName = new string(audit.SubcontractorYear.Company.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var subName = new string(audit.SubcontractorYear.Subcontractor.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var mineName = new string(audit.SubcontractorYear.Mine.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var yearName = new string(audit.SubcontractorYear.Year.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            
            var prefixes = new[]
            {
                $"{companyName}/{subName}_{mineName}_{yearName}/Data/",
                $"{companyName}/{subName}_{mineName}_{yearName}/Files/",
                $"{companyName}/{subName}_{mineName}_{yearName}/Samples/"
            };

            try
            {
                foreach (var prefix in prefixes)
                {
                    var request = new ListObjectsV2Request { BucketName = bucketName, Prefix = prefix, MaxKeys = 1 };
                    var response = await _s3Client.ListObjectsV2Async(request);
                    if (response.S3Objects.Any())
                    {
                        return Ok(new { hasUploads = true });
                    }
                }
                return Ok(new { hasUploads = false });
            }
            catch (Exception e)
            {
                return StatusCode(500, $"Error checking S3: {e.Message}");
            }
        }

        // GET: api/audits/{id}/downloadable-files
        [HttpGet("{id}/downloadable-files")]
        public async Task<IActionResult> GetDownloadableFiles(int id)
        {
            var audit = await _context.Audits
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Company)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Subcontractor)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Mine)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Year)
                .AsNoTracking()
                .FirstOrDefaultAsync(a => a.Id == id);

            if (audit == null) return NotFound();

            var bucketName = _configuration["AWS:BucketName"];
            var companyName = new string(audit.SubcontractorYear.Company.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var subName = new string(audit.SubcontractorYear.Subcontractor.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var mineName = new string(audit.SubcontractorYear.Mine.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var yearName = new string(audit.SubcontractorYear.Year.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var prefix = $"{companyName}/{subName}_{mineName}_{yearName}/";

            var downloadableFiles = new List<object>();

            try
            {
                var request = new ListObjectsV2Request { BucketName = bucketName, Prefix = prefix };
                ListObjectsV2Response response;
                do
                {
                    response = await _s3Client.ListObjectsV2Async(request);
                    foreach (var obj in response.S3Objects)
                    {
                        var presignedUrlRequest = new GetPreSignedUrlRequest
                        {
                            BucketName = bucketName,
                            Key = obj.Key,
                            Expires = DateTime.UtcNow.AddHours(1)
                        };
                        downloadableFiles.Add(new {
                            FileName = obj.Key.Split('/').Last(),
                            DownloadUrl = _s3Client.GetPreSignedURL(presignedUrlRequest)
                        });
                    }
                    request.ContinuationToken = response.NextContinuationToken;
                } while (response.IsTruncated == true);

                return Ok(downloadableFiles);
            }
            catch (Exception e)
            {
                return StatusCode(500, $"Error listing files from S3: {e.Message}");
            }
        }

        // GET: api/audits/{auditId}/files/{itemType}/{itemId}
        [HttpGet("{auditId}/files/{itemType}/{itemId}")]
        public async Task<IActionResult> GetItemFiles(int auditId, string itemType, int itemId)
        {
            var audit = await _context.Audits
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Company)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Subcontractor)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Mine)
                .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Year)
                .AsNoTracking()
                .FirstOrDefaultAsync(a => a.Id == auditId);

            if (audit == null) return NotFound("Audit not found.");

            string baseName = "Unknown";
            if (itemType == "process")
            {
                var processStatus = await _context.AuditProcessStatuses.Include(ps => ps.AuditProcess).FirstOrDefaultAsync(ps => ps.Id == itemId);
                baseName = processStatus?.AuditProcess?.Name ?? "UnknownProcess";
            }
            else if (itemType == "file")
            {
                var fileRequest = await _context.AuditFileRequests.FindAsync(itemId);
                baseName = fileRequest?.FileName ?? "UnknownFile";
            }
            else if (itemType == "sample")
            {
                 var sample = await _context.Samples.FindAsync(itemId);
                 baseName = sample?.Name ?? "UnknownSample";
            }

            var bucketName = _configuration["AWS:BucketName"];
            var companyName = new string(audit.SubcontractorYear.Company.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var subName = new string(audit.SubcontractorYear.Subcontractor.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var mineName = new string(audit.SubcontractorYear.Mine.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var yearName = new string(audit.SubcontractorYear.Year.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            
            var itemTypeFolder = itemType switch { "process" => "Data", "file" => "Files", "sample" => "Samples", _ => "Other" };
            var prefix = $"{companyName}/{subName}_{mineName}_{yearName}/{itemTypeFolder}/{baseName} - (";

            var downloadableFiles = new List<object>();
            try
            {
                var request = new ListObjectsV2Request { BucketName = bucketName, Prefix = prefix };
                ListObjectsV2Response response;
                do
                {
                    response = await _s3Client.ListObjectsV2Async(request);
                    foreach (var obj in response.S3Objects)
                    {
                        var presignedUrlRequest = new GetPreSignedUrlRequest { BucketName = bucketName, Key = obj.Key, Expires = DateTime.UtcNow.AddHours(1) };
                        downloadableFiles.Add(new { FileName = obj.Key.Split('/').Last(), DownloadUrl = _s3Client.GetPreSignedURL(presignedUrlRequest) });
                    }
                    request.ContinuationToken = response.NextContinuationToken;
                } while (response.IsTruncated == true);
                return Ok(downloadableFiles);
            }
            catch (Exception e)
            {
                return StatusCode(500, $"Error listing files from S3: {e.Message}");
            }
        }
    }

    public class AuditCreationDto
    {
        public int SubcontractorYearId { get; set; }
        public int[] ProcessIds { get; set; }
        public int[] FileIds { get; set; } 
    }
    public class AuditFileRequestDto
    {
        public string FileName { get; set; }
    }
}