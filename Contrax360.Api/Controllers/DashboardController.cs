// Controllers/DashboardController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.IO;
using System.Text.Json;
using System.Threading.Tasks;
using Contrax360.Api.Models; // 👈 Make sure you import your Metric model

namespace Contrax360.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        [HttpGet("metrics")]
        public IActionResult GetMetrics()
        {
            var metrics = new List<Metric>
            {
                new Metric
                {
                    Id = "update",
                    Title = "Update",
                    Value = "Feb 12th 2024",
                    Description = "Sales revenue increased",
                    Change = "40% in 1 week",
                    IsDate = true,
                    ActionText = "See Statistics >"
                },
                new Metric
                {
                    Id = "netIncome",
                    Title = "Net Income",
                    Value = "$193,000",
                    Change = "+35%",
                    ChangeDescription = "from last month",
                    ChangeType = "positive"
                },
                new Metric
                {
                    Id = "totalReturn",
                    Title = "Total Return",
                    Value = "$32,000",
                    Change = "-24%",
                    ChangeDescription = "from last month",
                    ChangeType = "negative"
                }
            };

            return Ok(metrics);
        }
    }
}