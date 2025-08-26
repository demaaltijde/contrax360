// Models/UserSubcontractorYear.cs
using System.Text.Json.Serialization;

namespace Contrax360.Api.Models
{
    public class UserSubcontractorYear
    {
        // Foreign Keys that make up the composite primary key
        public string ApplicationUserId { get; set; }
        public int SubcontractorYearId { get; set; }

        // Navigation properties
        [JsonIgnore]
        public ApplicationUser? ApplicationUser { get; set; }
        [JsonIgnore]
        public SubcontractorYear? SubcontractorYear { get; set; }
    }
}