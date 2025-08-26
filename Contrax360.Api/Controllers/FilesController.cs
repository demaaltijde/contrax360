// Controllers/FilesController.cs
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
    // FIX: Allow both Admin and Contributor roles to access these endpoints
    [Authorize(Roles = "Admin,Contributor")]
    [Route("api/[controller]")]
    [ApiController]
    public class FilesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IAmazonS3 _s3Client;
        private readonly IConfiguration _configuration;

        public FilesController(ApplicationDbContext context, IAmazonS3 s3Client, IConfiguration configuration)
        {
            _context = context;
            _s3Client = s3Client;
            _configuration = configuration;
        }

        [HttpGet]
        public async Task<IActionResult> GetFiles()
        {
            var files = await _context.StoredFiles
                .Include(f => f.CreatedByUser)
                .Select(f => new {
                    f.Id,
                    f.Name,
                    f.S3ObjectKey,
                    f.CreatedAt,
                    CreatedBy = f.CreatedByUser.FirstName + " " + f.CreatedByUser.LastName
                })
                .OrderByDescending(f => f.CreatedAt)
                .ToListAsync();
            return Ok(files);
        }

        [HttpPost]
        public async Task<IActionResult> CreateFileRecord([FromBody] CreateFileDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var file = new StoredFile
            {
                Name = dto.Name,
                S3ObjectKey = dto.S3ObjectKey,
                CreatedByUserId = userId
            };
            _context.StoredFiles.Add(file);
            await _context.SaveChangesAsync();
            return Ok(file);
        }

        [HttpGet("{id}/download-url")]
        public async Task<IActionResult> GetDownloadUrl(int id)
        {
            var file = await _context.StoredFiles.FindAsync(id);
            if (file == null) return NotFound();

            var bucketName = _configuration["AWS:BucketName"];
            var request = new GetPreSignedUrlRequest
            {
                BucketName = bucketName,
                Key = file.S3ObjectKey,
                Expires = DateTime.UtcNow.AddHours(1)
            };
            var url = _s3Client.GetPreSignedURL(request);
            return Ok(new { downloadUrl = url });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateFile(int id, [FromBody] UpdateFileDto dto)
        {
            var file = await _context.StoredFiles.FindAsync(id);
            if (file == null) return NotFound();

            file.Name = dto.Name;
            if (!string.IsNullOrEmpty(dto.S3ObjectKey))
            {
                file.S3ObjectKey = dto.S3ObjectKey;
            }
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteFile(int id)
        {
            var file = await _context.StoredFiles.FindAsync(id);
            if (file == null) return NotFound();

            var bucketName = _configuration["AWS:BucketName"];
            await _s3Client.DeleteObjectAsync(bucketName, file.S3ObjectKey);

            _context.StoredFiles.Remove(file);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }

    public class CreateFileDto
    {
        [Required]
        public string Name { get; set; }
        [Required]
        public string S3ObjectKey { get; set; }
    }
    public class UpdateFileDto
    {
        [Required]
        public string Name { get; set; }
        public string S3ObjectKey { get; set; }
    }
}
