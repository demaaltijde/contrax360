// Models/Year.cs
using System;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class Year
    {
        // Private backing fields for date properties
        private DateTime _startDate;
        private DateTime _endDate;

        public int Id { get; set; }
        
        [Required]
        public string Name { get; set; } // e.g., "2025"
        
        public DateTime StartDate
        {
            get => _startDate;
            // When setting the date, specify its Kind as UTC.
            set => _startDate = DateTime.SpecifyKind(value, DateTimeKind.Utc);
        }
        
        public DateTime EndDate
        {
            get => _endDate;
            // When setting the date, specify its Kind as UTC.
            set => _endDate = DateTime.SpecifyKind(value, DateTimeKind.Utc);
        }

        // Foreign Key to Mine
        public int MineId { get; set; }
        
        [JsonIgnore]
        // This navigation property is now optional (nullable)
        public Mine? Mine { get; set; }
    }
}