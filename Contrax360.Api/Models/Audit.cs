using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class Audit
    {
        public int Id { get; set; }

        public int SubcontractorYearId { get; set; }
        [JsonIgnore]
        public SubcontractorYear? SubcontractorYear { get; set; }

        public string Status { get; set; } = "In Progress";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public bool SamplesActivated { get; set; } = false;

        public ICollection<AuditProcessStatus> ProcessStatuses { get; set; } = new List<AuditProcessStatus>();
        
        public ICollection<AuditFileRequest> FileRequests { get; set; } = new List<AuditFileRequest>();
        public ICollection<SampleType> SampleTypes { get; set; } = new List<SampleType>();
        
        public ICollection<CompanyDataItem> CompanyDataItems { get; set; } = new List<CompanyDataItem>();
    }
}

