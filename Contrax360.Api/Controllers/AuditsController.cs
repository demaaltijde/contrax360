// // Controllers/AuditsController.cs
// using Amazon.S3;
// using Amazon.S3.Model;
// using Contrax360.Api.Data;
// using Contrax360.Api.Models;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;
// using System;
// using System.Collections.Generic;
// using System.ComponentModel.DataAnnotations;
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
//         private readonly IAmazonS3 _s3Client;
//         private readonly IConfiguration _configuration;

//         public AuditsController(ApplicationDbContext context, IAmazonS3 s3Client, IConfiguration configuration)
//         {
//             _context = context;
//             _s3Client = s3Client;
//             _configuration = configuration;
//         }

//         // POST: api/audits
//         [HttpPost]
//         public async Task<IActionResult> CreateAudit([FromBody] AuditCreationDto auditDto)
//         {
//             if (!ModelState.IsValid) return BadRequest(ModelState);

//             var audit = new Audit
//             {
//                 SubcontractorYearId = auditDto.SubcontractorYearId,
//                 FileRequests = auditDto.FileIds.Select(id => new AuditFileRequest { StoredFileId = id }).ToList(),
//                 ProcessStatuses = auditDto.ProcessIds.Select(id => new AuditProcessStatus { AuditProcessId = id }).ToList()
//             };

//             _context.Audits.Add(audit);
//             await _context.SaveChangesAsync();

//             return Ok(audit);
//         }

//         // GET: api/audits
//         [HttpGet]
//         public async Task<IActionResult> GetAudits()
//         {
//             var audits = await _context.Audits
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Subcontractor)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Company)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Mine)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Year)
//                 .Select(a => new 
//                 {
//                     a.Id,
//                     Subcontractor = a.SubcontractorYear != null && a.SubcontractorYear.Subcontractor != null ? a.SubcontractorYear.Subcontractor.Name : "N/A",
//                     Company = a.SubcontractorYear != null && a.SubcontractorYear.Company != null ? a.SubcontractorYear.Company.Name : "N/A",
//                     Mine = a.SubcontractorYear != null && a.SubcontractorYear.Mine != null ? a.SubcontractorYear.Mine.Name : "N/A",
//                     Year = a.SubcontractorYear != null && a.SubcontractorYear.Year != null ? a.SubcontractorYear.Year.Name : "N/A",
//                     a.Status,
//                     a.CreatedAt
//                 })
//                 .OrderByDescending(a => a.CreatedAt)
//                 .ToListAsync();

//             return Ok(audits);
//         }

//         // GET: api/audits/{id}
//         [HttpGet("{id}")]
//         public async Task<IActionResult> GetAuditById(int id)
//         {
//             var audit = await _context.Audits
//                 .Include(a => a.ProcessStatuses).ThenInclude(ps => ps.AuditProcess)
//                 .Include(a => a.FileRequests).ThenInclude(fr => fr.StoredFile) // Include StoredFile relationship
//                 .Include(a => a.SampleTypes).ThenInclude(st => st.Samples)
//                 .Include(a => a.CompanyDataItems).ThenInclude(cd => cd.UploadedByUser)
//                 .AsSplitQuery()
//                 .FirstOrDefaultAsync(a => a.Id == id);

//             if (audit == null) return NotFound();

//             // Manually shape the response to prevent circular references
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
//                     AuditProcess = new { ps.AuditProcess.Id, ps.AuditProcess.Name }
//                 }),
//                 FileRequests = audit.FileRequests.Select(fr => new {
//                     fr.Id,
//                     fr.FileName,
//                     fr.Status,
//                     fr.S3ObjectKey,
//                     StoredFile = fr.StoredFile != null ? new { fr.StoredFile.Id, fr.StoredFile.Name } : null
//                 }),
//                 SampleTypes = audit.SampleTypes.Select(st => new {
//                     st.Id,
//                     st.Name,
//                     Samples = st.Samples.Select(s => new { s.Id, s.Name, s.Description, s.IsUploaded })
//                 }),
//                 CompanyDataItems = audit.CompanyDataItems.Select(cd => new {
//                     cd.Id,
//                     cd.FileName,
//                     cd.Status,
//                     cd.S3ObjectKey,
//                     cd.CompletedAt,
//                     UploadedByUser = cd.UploadedByUser != null ? new { cd.UploadedByUser.FirstName, cd.UploadedByUser.LastName } : null
//                 })
//             };
            
//             return Ok(response);
//         }

//         // GET: api/audits/{id}/upload-status
//         [HttpGet("{id}/upload-status")]
//         public async Task<IActionResult> GetAuditUploadStatus(int id)
//         {
//             var audit = await _context.Audits
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Company)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Subcontractor)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Mine)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Year)
//                 .AsNoTracking()
//                 .FirstOrDefaultAsync(a => a.Id == id);

//             if (audit == null) return NotFound();

//             var bucketName = _configuration["AWS:BucketName"];
//             if (string.IsNullOrEmpty(bucketName)) return StatusCode(500, "S3 Bucket not configured.");

//             var companyName = new string(audit.SubcontractorYear.Company.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var subName = new string(audit.SubcontractorYear.Subcontractor.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var mineName = new string(audit.SubcontractorYear.Mine.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var yearName = new string(audit.SubcontractorYear.Year.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            
//             var prefixes = new[]
//             {
//                 $"{companyName}/{subName}_{mineName}_{yearName}/Data/",
//                 $"{companyName}/{subName}_{mineName}_{yearName}/Files/",
//                 $"{companyName}/{subName}_{mineName}_{yearName}/Samples/"
//             };

//             try
//             {
//                 foreach (var prefix in prefixes)
//                 {
//                     var request = new ListObjectsV2Request { BucketName = bucketName, Prefix = prefix, MaxKeys = 1 };
//                     var response = await _s3Client.ListObjectsV2Async(request);
//                     if (response.S3Objects.Any())
//                     {
//                         return Ok(new { hasUploads = true });
//                     }
//                 }
//                 return Ok(new { hasUploads = false });
//             }
//             catch (Exception e)
//             {
//                 return StatusCode(500, $"Error checking S3: {e.Message}");
//             }
//         }

//         // GET: api/audits/{id}/downloadable-files
//         [HttpGet("{id}/downloadable-files")]
//         public async Task<IActionResult> GetDownloadableFiles(int id)
//         {
//             var audit = await _context.Audits
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Company)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Subcontractor)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Mine)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Year)
//                 .AsNoTracking()
//                 .FirstOrDefaultAsync(a => a.Id == id);

//             if (audit == null) return NotFound();

//             var bucketName = _configuration["AWS:BucketName"];
//             var companyName = new string(audit.SubcontractorYear.Company.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var subName = new string(audit.SubcontractorYear.Subcontractor.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var mineName = new string(audit.SubcontractorYear.Mine.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var yearName = new string(audit.SubcontractorYear.Year.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var prefix = $"{companyName}/{subName}_{mineName}_{yearName}/";

//             var downloadableFiles = new List<object>();

//             try
//             {
//                 var request = new ListObjectsV2Request { BucketName = bucketName, Prefix = prefix };
//                 ListObjectsV2Response response;
//                 do
//                 {
//                     response = await _s3Client.ListObjectsV2Async(request);
//                     foreach (var obj in response.S3Objects)
//                     {
//                         var presignedUrlRequest = new GetPreSignedUrlRequest
//                         {
//                             BucketName = bucketName,
//                             Key = obj.Key,
//                             Expires = DateTime.UtcNow.AddHours(1)
//                         };
//                         downloadableFiles.Add(new {
//                             FileName = obj.Key.Split('/').Last(),
//                             DownloadUrl = _s3Client.GetPreSignedURL(presignedUrlRequest)
//                         });
//                     }
//                     request.ContinuationToken = response.NextContinuationToken;
//                 } while (response.IsTruncated == true);

//                 return Ok(downloadableFiles);
//             }
//             catch (Exception e)
//             {
//                 return StatusCode(500, $"Error listing files from S3: {e.Message}");
//             }
//         }

//         // GET: api/audits/{auditId}/files/{itemType}/{itemId}
//         [HttpGet("{auditId}/files/{itemType}/{itemId}")]
//         public async Task<IActionResult> GetItemFiles(int auditId, string itemType, int itemId)
//         {
//             var audit = await _context.Audits
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Company)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Subcontractor)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Mine)
//                 .Include(a => a.SubcontractorYear).ThenInclude(sy => sy.Year)
//                 .AsNoTracking()
//                 .FirstOrDefaultAsync(a => a.Id == auditId);

//             if (audit == null) return NotFound("Audit not found.");

//             string baseName = "Unknown";
//             if (itemType == "process")
//             {
//                 var processStatus = await _context.AuditProcessStatuses.Include(ps => ps.AuditProcess).FirstOrDefaultAsync(ps => ps.Id == itemId);
//                 baseName = processStatus?.AuditProcess?.Name ?? "UnknownProcess";
//             }
//             else if (itemType == "file")
//             {
//                 var fileRequest = await _context.AuditFileRequests.FindAsync(itemId);
//                 baseName = fileRequest?.FileName ?? "UnknownFile";
//             }
//             else if (itemType == "sample")
//             {
//                  var sample = await _context.Samples.FindAsync(itemId);
//                  baseName = sample?.Name ?? "UnknownSample";
//             }
//             else if (itemType == "companydata")
//             {
//                 var companyData = await _context.CompanyDataItems.FindAsync(itemId);
//                 baseName = companyData?.FileName ?? "UnknownCompanyData";
//             }

//             var bucketName = _configuration["AWS:BucketName"];
//             var companyName = new string(audit.SubcontractorYear.Company.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var subName = new string(audit.SubcontractorYear.Subcontractor.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var mineName = new string(audit.SubcontractorYear.Mine.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             var yearName = new string(audit.SubcontractorYear.Year.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            
//             var itemTypeFolder = itemType switch { "process" => "Data", "file" => "Files", "sample" => "Samples", _ => "Other" };
//             var prefix = $"{companyName}/{subName}_{mineName}_{yearName}/{itemTypeFolder}/{baseName} - (";

//             var downloadableFiles = new List<object>();
//             try
//             {
//                 var request = new ListObjectsV2Request { BucketName = bucketName, Prefix = prefix };
//                 ListObjectsV2Response response;
//                 do
//                 {
//                     response = await _s3Client.ListObjectsV2Async(request);
//                     foreach (var obj in response.S3Objects)
//                     {
//                         var presignedUrlRequest = new GetPreSignedUrlRequest { BucketName = bucketName, Key = obj.Key, Expires = DateTime.UtcNow.AddHours(1) };
//                         downloadableFiles.Add(new { FileName = obj.Key.Split('/').Last(), DownloadUrl = _s3Client.GetPreSignedURL(presignedUrlRequest) });
//                     }
//                     request.ContinuationToken = response.NextContinuationToken;
//                 } while (response.IsTruncated == true);
//                 return Ok(downloadableFiles);
//             }
//             catch (Exception e)
//             {
//                 return StatusCode(500, $"Error listing files from S3: {e.Message}");
//             }
//         }

//         [HttpPost("{id}/companydata")]
//         public async Task<IActionResult> AddCompanyDataRequest(int id, [FromBody] CompanyDataDto dto)
//         {
//             var audit = await _context.Audits.FindAsync(id);
//             if (audit == null) return NotFound("Audit not found.");

//             var companyData = new CompanyData
//             {
//                 AuditId = id,
//                 FileName = dto.FileName
//             };

//             _context.CompanyDataItems.Add(companyData);
//             await _context.SaveChangesAsync();

//             return Ok(companyData);
//         }
//     }

//     public class AuditCreationDto
//     {
//         public int SubcontractorYearId { get; set; }
//         public int[] ProcessIds { get; set; }
//         public int[] FileIds { get; set; } 
//     }
//     public class AuditFileRequestDto
//     {
//         public string FileName { get; set; }
//     }
//     public class CompanyDataDto
//     {
//         [Required]
//         public string FileName { get; set; }
//     }
// }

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
                .Include(a => a.CompanyDataItems) // Include the new navigation property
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
                }),
                // Add the CompanyDataItems to the response
                CompanyDataItems = audit.CompanyDataItems.Select(cd => new {
                    cd.Id,
                    cd.FileName,
                    cd.Status,
                    cd.S3ObjectKey
                })
            };
            
            return Ok(response);
        }
        
        // POST: api/audits/{id}/companydata
        [HttpPost("{id}/companydata")]
        public async Task<IActionResult> AddCompanyData(int id, [FromBody] CompanyDataDto dto)
        {
            var audit = await _context.Audits.FindAsync(id);
            if (audit == null) return NotFound("Audit not found.");

            var companyData = new CompanyDataItem
            {
                AuditId = id,
                FileName = dto.FileName
            };

            _context.CompanyDataItems.Add(companyData);
            await _context.SaveChangesAsync();

            // Return the created object so the frontend can get its ID
            return CreatedAtAction(nameof(GetAuditById), new { id = audit.Id }, companyData); 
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
                $"{companyName}/{subName}_{mineName}_{yearName}/Samples/",
                $"{companyName}/{subName}_{mineName}_{yearName}/CompanyData/" // Added check for CompanyData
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
                var fileRequest = await _context.AuditFileRequests
                    .Include(fr => fr.StoredFile) // Include the relationship
                    .FirstOrDefaultAsync(fr => fr.Id == itemId);
                baseName = fileRequest?.StoredFile?.Name ?? fileRequest?.FileName ?? "UnknownFile";
            }
            else if (itemType == "sample")
            {
                 var sample = await _context.Samples.FindAsync(itemId);
                 baseName = sample?.Name ?? "UnknownSample";
            }
            else if (itemType == "companydata")
            {
                 var companyData = await _context.CompanyDataItems.FindAsync(itemId);
                 baseName = companyData?.FileName ?? "UnknownCompanyData";
            }

            var bucketName = _configuration["AWS:BucketName"];
            var companyName = new string(audit.SubcontractorYear.Company.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var subName = new string(audit.SubcontractorYear.Subcontractor.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var mineName = new string(audit.SubcontractorYear.Mine.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            var yearName = new string(audit.SubcontractorYear.Year.Name.Where(c => !char.IsControl(c) && c != '/').ToArray());
            
            var itemTypeFolder = itemType switch { "process" => "Data", "file" => "Files", "sample" => "Samples", "companydata" => "CompanyData", _ => "Other" };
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
    
    public class CompanyDataDto
    {
        public string FileName { get; set; }
    }

    public class AuditFileRequestDto
    {
        public string FileName { get; set; }
    }
}

