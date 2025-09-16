// // Controllers/UploadsController.cs
// using Amazon.S3;
// using Amazon.S3.Model;
// using Contrax360.Api.Data;
// using Contrax360.Api.Models;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;
// using System;
// using System.ComponentModel.DataAnnotations;
// using System.Linq;
// using System.Security.Claims;
// using System.Threading.Tasks;

// namespace Contrax360.Api.Controllers
// {
//     [Authorize]
//     [Route("api/[controller]")]
//     [ApiController]
//     public class UploadsController : ControllerBase
//     {
//         private readonly IAmazonS3 _s3Client;
//         private readonly IConfiguration _configuration;
//         private readonly ApplicationDbContext _context;

//         public UploadsController(IAmazonS3 s3Client, IConfiguration configuration, ApplicationDbContext context)
//         {
//             _s3Client = s3Client;
//             _configuration = configuration;
//             _context = context;
//         }

//         [HttpPost("generate-presigned-url")]
//         public async Task<IActionResult> GeneratePresignedUrl([FromBody] PresignedUrlRequestDto request)
//         {
//             var bucketName = _configuration["AWS:BucketName"];
//             if (string.IsNullOrEmpty(bucketName))
//             {
//                 return StatusCode(500, "S3 Bucket name is not configured.");
//             }

//             var safeOriginalFileName = new string(request.FileName.Where(c => !char.IsControl(c) && c != '/').ToArray());
//             string key;

//             if (request.ItemType == "global")
//             {
//                 var safeBaseName = new string((request.BaseName ?? "File").Where(c => !char.IsControl(c) && c != '/').ToArray());
//                 var finalFileName = $"{safeBaseName} - ({safeOriginalFileName})";
//                 key = $"Templates/Files/{finalFileName}";
//             }
//             else 
//             {
//                 var subYearDetails = await _context.SubcontractorYears
//                     .Where(sy => sy.Id == request.SubcontractorYearId)
//                     .Select(sy => new {
//                         CompanyName = sy.Company.Name,
//                         SubcontractorName = sy.Subcontractor.Name,
//                         MineName = sy.Mine.Name,
//                         YearName = sy.Year.Name
//                     })
//                     .FirstOrDefaultAsync();

//                 if (subYearDetails == null) return NotFound("Subcontractor Year assignment not found.");
                
//                 string baseName = "Unknown";
//                 if (request.ItemType == "process")
//                 {
//                     var processStatus = await _context.AuditProcessStatuses.Include(ps => ps.AuditProcess).FirstOrDefaultAsync(ps => ps.Id == request.AuditItemId);
//                     baseName = processStatus?.AuditProcess?.Name ?? "UnknownProcess";
//                 }
//                 else if (request.ItemType == "file")
//                 {
//                     // --- START OF FIX ---
//                     // Fetch the file request and its linked StoredFile to get the correct base name
//                     var fileRequest = await _context.AuditFileRequests
//                         .Include(fr => fr.StoredFile)
//                         .FirstOrDefaultAsync(fr => fr.Id == request.AuditItemId);
                    
//                     // Prioritize the StoredFile name, fall back to the ad-hoc FileName
//                     baseName = fileRequest?.StoredFile?.Name ?? fileRequest?.FileName ?? "UnknownFile";
//                     // --- END OF FIX ---
//                 }
//                  else if (request.ItemType == "sample")
//                 {
//                     var sample = await _context.Samples.FindAsync(request.AuditItemId);
//                     baseName = sample?.Name ?? "UnknownSample";
//                 }
//                 else if (request.ItemType == "companydata")
//                 {
//                     var companyData = await _context.CompanyDataItems.FindAsync(request.AuditItemId);
//                     baseName = companyData?.FileName ?? "UnknownCompanyData";
//                 }

//                 var safeCompanyName = new string(subYearDetails.CompanyName.Where(c => !char.IsControl(c) && c != '/').ToArray());
//                 var safeSubcontractorName = new string(subYearDetails.SubcontractorName.Where(c => !char.IsControl(c) && c != '/').ToArray());
//                 var safeMineName = new string(subYearDetails.MineName.Where(c => !char.IsControl(c) && c != '/').ToArray());
//                 var safeYearName = new string(subYearDetails.YearName.Where(c => !char.IsControl(c) && c != '/').ToArray());
//                 var safeBaseName = new string(baseName.Where(c => !char.IsControl(c) && c != '/').ToArray());
                
//                 var subfolder = $"{safeSubcontractorName}_{safeMineName}_{safeYearName}";
//                 var finalFileName = $"{safeBaseName} - ({safeOriginalFileName})";

//                 var itemTypeFolder = request.ItemType switch
//                 {
//                     "process" => "Data",
//                     "file" => "Files",
//                     "sample" => "Samples",
//                         "companydata" => "CompanyData",
//                     _ => "Other"
//                 };

//                 key = $"{safeCompanyName}/{subfolder}/{itemTypeFolder}/{finalFileName}";
//             }

//             var presignedUrlRequest = new GetPreSignedUrlRequest
//             {
//                 BucketName = bucketName,
//                 Key = key,
//                 Verb = HttpVerb.PUT,
//                 Expires = DateTime.UtcNow.AddMinutes(15)
//             };

//             try
//             {
//                 var url = _s3Client.GetPreSignedURL(presignedUrlRequest);
//                 return Ok(new { uploadUrl = url, objectKey = key });
//             }
//             catch (Exception e)
//             {
//                 return StatusCode(500, $"Error generating pre-signed URL: {e.Message}");
//             }
//         }

//         [HttpPost("update-status")]
//         public async Task<IActionResult> UpdateStatus([FromBody] UpdateStatusDto dto)
//         {
//             var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

//             switch (dto.ItemType)
//             {
//                 case "process":
//                     var processStatus = await _context.AuditProcessStatuses.FindAsync(dto.AuditItemId);
//                     if (processStatus == null) return NotFound();
//                     processStatus.Status = "Uploaded";
//                     processStatus.CompletedAt = DateTime.UtcNow;
//                     processStatus.UploadedByUserId = userId;
//                     processStatus.S3ObjectKey = dto.ObjectKey;
//                     break;
//                 case "file":
//                     var fileRequest = await _context.AuditFileRequests.FindAsync(dto.AuditItemId);
//                     if (fileRequest == null) return NotFound();
//                     fileRequest.Status = "Uploaded";
//                     fileRequest.CompletedAt = DateTime.UtcNow;
//                     fileRequest.UploadedByUserId = userId;
//                     fileRequest.S3ObjectKey = dto.ObjectKey;
//                     break;
//                 case "sample":
//                     var sample = await _context.Samples.FindAsync(dto.AuditItemId);
//                     if (sample == null) return NotFound();
//                     sample.IsUploaded = true;
//                     sample.CompletedAt = DateTime.UtcNow;
//                     sample.S3ObjectKey = dto.ObjectKey;
//                     break;
//                     case "companydata":
//                         var companyData = await _context.CompanyDataItems.FindAsync(dto.AuditItemId);
//                         if (companyData == null) return NotFound();
//                         companyData.Status = "Uploaded";
//                         companyData.CompletedAt = DateTime.UtcNow;
//                         companyData.UploadedByUserId = userId;
//                         companyData.S3ObjectKey = dto.ObjectKey;
//                         break;
//                 default:
//                     return BadRequest("Invalid item type.");
//             }

//             await _context.SaveChangesAsync();
//             return Ok(new { message = "Status updated successfully." });
//         }
//     }

//     public class PresignedUrlRequestDto
//     {
//         [Required]
//         public string FileName { get; set; }
//         [Required]
//         public int AuditItemId { get; set; }
//         [Required]
//         public string ItemType { get; set; }
//         [Required]
//         public int SubcontractorYearId { get; set; }
//         public string? BaseName { get; set; } // New optional property
//     }

//     public class UpdateStatusDto
//     {
//         [Required]
//         public int AuditItemId { get; set; }
//         [Required]
//         public string ItemType { get; set; }
//         [Required]
//         public string ObjectKey { get; set; }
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
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace Contrax360.Api.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class UploadsController : ControllerBase
    {
        private readonly IAmazonS3 _s3Client;
        private readonly IConfiguration _configuration;
        private readonly ApplicationDbContext _context;

        public UploadsController(IAmazonS3 s3Client, IConfiguration configuration, ApplicationDbContext context)
        {
            _s3Client = s3Client;
            _configuration = configuration;
            _context = context;
        }

        [HttpPost("generate-presigned-url")]
        public async Task<IActionResult> GeneratePresignedUrl([FromBody] PresignedUrlRequestDto request)
        {
            var bucketName = _configuration["AWS:BucketName"];
            if (string.IsNullOrEmpty(bucketName))
            {
                return StatusCode(500, "S3 Bucket name is not configured.");
            }

            var safeOriginalFileName = new string(request.FileName.Where(c => !char.IsControl(c) && c != '/').ToArray());
            string key;

            if (request.ItemType == "global")
            {
                var safeBaseName = new string((request.BaseName ?? "File").Where(c => !char.IsControl(c) && c != '/').ToArray());
                var finalFileName = $"{safeBaseName} - ({safeOriginalFileName})";
                key = $"Templates/Files/{finalFileName}";
            }
            else 
            {
                var subYearDetails = await _context.SubcontractorYears
                    .Where(sy => sy.Id == request.SubcontractorYearId)
                    .Select(sy => new {
                        CompanyName = sy.Company.Name,
                        SubcontractorName = sy.Subcontractor.Name,
                        MineName = sy.Mine.Name,
                        YearName = sy.Year.Name
                    })
                    .FirstOrDefaultAsync();

                if (subYearDetails == null) return NotFound("Subcontractor Year assignment not found.");
                
                string baseName = "Unknown";
                if (request.ItemType == "process")
                {
                    var processStatus = await _context.AuditProcessStatuses.Include(ps => ps.AuditProcess).FirstOrDefaultAsync(ps => ps.Id == request.AuditItemId);
                    baseName = processStatus?.AuditProcess?.Name ?? "UnknownProcess";
                }
                else if (request.ItemType == "file")
                {
                    var fileRequest = await _context.AuditFileRequests
                        .Include(fr => fr.StoredFile)
                        .FirstOrDefaultAsync(fr => fr.Id == request.AuditItemId);
                    
                    baseName = fileRequest?.StoredFile?.Name ?? fileRequest?.FileName ?? "UnknownFile";
                }
                 else if (request.ItemType == "sample")
                {
                    var sample = await _context.Samples.FindAsync(request.AuditItemId);
                    baseName = sample?.Name ?? "UnknownSample";
                }
                 else if (request.ItemType == "companydata")
                {
                    var companyData = await _context.CompanyDataItems.FindAsync(request.AuditItemId);
                    baseName = companyData?.FileName ?? "UnknownCompanyData";
                }

                var safeCompanyName = new string(subYearDetails.CompanyName.Where(c => !char.IsControl(c) && c != '/').ToArray());
                var safeSubcontractorName = new string(subYearDetails.SubcontractorName.Where(c => !char.IsControl(c) && c != '/').ToArray());
                var safeMineName = new string(subYearDetails.MineName.Where(c => !char.IsControl(c) && c != '/').ToArray());
                var safeYearName = new string(subYearDetails.YearName.Where(c => !char.IsControl(c) && c != '/').ToArray());
                var safeBaseName = new string(baseName.Where(c => !char.IsControl(c) && c != '/').ToArray());
                
                var subfolder = $"{safeSubcontractorName}_{safeMineName}_{safeYearName}";
                var finalFileName = $"{safeBaseName} - ({safeOriginalFileName})";

                var itemTypeFolder = request.ItemType switch
                {
                    "process" => "Data",
                    "file" => "Files",
                    "sample" => "Samples",
                    "companydata" => "CompanyData",
                    _ => "Other"
                };

                key = $"{safeCompanyName}/{subfolder}/{itemTypeFolder}/{finalFileName}";
            }

            var presignedUrlRequest = new GetPreSignedUrlRequest
            {
                BucketName = bucketName,
                Key = key,
                Verb = HttpVerb.PUT,
                Expires = DateTime.UtcNow.AddMinutes(15)
            };

            try
            {
                var url = _s3Client.GetPreSignedURL(presignedUrlRequest);
                return Ok(new { uploadUrl = url, objectKey = key });
            }
            catch (Exception e)
            {
                return StatusCode(500, $"Error generating pre-signed URL: {e.Message}");
            }
        }

        [HttpPost("update-status")]
        public async Task<IActionResult> UpdateStatus([FromBody] UpdateStatusDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            switch (dto.ItemType)
            {
                case "process":
                    var processStatus = await _context.AuditProcessStatuses.FindAsync(dto.AuditItemId);
                    if (processStatus == null) return NotFound();
                    processStatus.Status = "Uploaded";
                    processStatus.CompletedAt = DateTime.UtcNow;
                    processStatus.UploadedByUserId = userId;
                    processStatus.S3ObjectKey = dto.ObjectKey;
                    break;
                case "file":
                    var fileRequest = await _context.AuditFileRequests.FindAsync(dto.AuditItemId);
                    if (fileRequest == null) return NotFound();
                    fileRequest.Status = "Uploaded";
                    fileRequest.CompletedAt = DateTime.UtcNow;
                    fileRequest.UploadedByUserId = userId;
                    fileRequest.S3ObjectKey = dto.ObjectKey;
                    break;
                case "sample":
                    var sample = await _context.Samples.FindAsync(dto.AuditItemId);
                    if (sample == null) return NotFound();
                    sample.IsUploaded = true;
                    sample.CompletedAt = DateTime.UtcNow;
                    sample.S3ObjectKey = dto.ObjectKey;
                    break;
                case "companydata":
                    var companyDataItem = await _context.CompanyDataItems.FindAsync(dto.AuditItemId);
                    if (companyDataItem == null) return NotFound();
                    companyDataItem.Status = "Uploaded";
                    companyDataItem.CompletedAt = DateTime.UtcNow;
                    companyDataItem.UploadedByUserId = userId;
                    companyDataItem.S3ObjectKey = dto.ObjectKey;
                    break;
                default:
                    return BadRequest("Invalid item type.");
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Status updated successfully." });
        }
    }

    public class PresignedUrlRequestDto
    {
        [Required]
        public string FileName { get; set; }
        [Required]
        public int AuditItemId { get; set; }
        [Required]
        public string ItemType { get; set; }
        [Required]
        public int SubcontractorYearId { get; set; }
        public string? BaseName { get; set; } // New optional property
    }

    public class UpdateStatusDto
    {
        [Required]
        public int AuditItemId { get; set; }
        [Required]
        public string ItemType { get; set; }
        [Required]
        public string ObjectKey { get; set; }
    }
}

