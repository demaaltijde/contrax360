// Services/SmtpEmailService.cs
using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;

namespace Contrax360.Api.Services
{
    public class SmtpEmailService : IEmailService
    {
        private readonly IConfiguration _configuration;

        public SmtpEmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string body)
        {
            var mailSettings = _configuration.GetSection("SmtpSettings");

            var smtpClient = new SmtpClient(mailSettings["Server"])
            {
                Port = int.Parse(mailSettings["Port"]),
                Credentials = new NetworkCredential(mailSettings["Username"], mailSettings["Password"]),
                EnableSsl = true,
            };

            var mailMessage = new MailMessage
            {
                From = new MailAddress(mailSettings["Username"], "Contrax360 Team"),
                Subject = subject,
                Body = body,
                IsBodyHtml = true,
            };
            mailMessage.To.Add(toEmail);

            await smtpClient.SendMailAsync(mailMessage);
        }
    }
}
