using Contrax360.Api.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Contrax360.Api.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        // Company-related DbSets
        public DbSet<Company> Companies { get; set; }
        public DbSet<Mine> Mines { get; set; }
        public DbSet<Year> Years { get; set; }

        // Subcontractor-related DbSets
        public DbSet<Subcontractor> Subcontractors { get; set; }
        public DbSet<SubcontractorYear> SubcontractorYears { get; set; }

        // Audit Process-related DbSets
        public DbSet<AuditProcess> AuditProcesses { get; set; }
        public DbSet<AuditSheet> AuditSheets { get; set; }
        public DbSet<AuditRow> AuditRows { get; set; }
        public DbSet<AuditColumn> AuditColumns { get; set; }
        
        // Audit-related DbSets
        public DbSet<Audit> Audits { get; set; }
        public DbSet<AuditFileRequest> AuditFileRequests { get; set; }
        public DbSet<SampleType> SampleTypes { get; set; }
        public DbSet<Sample> Samples { get; set; }
        
        // Linking Tables
        public DbSet<AuditProcessStatus> AuditProcessStatuses { get; set; }
        public DbSet<UserSubcontractorYear> UserSubcontractorYears { get; set; }

        // Default Template DbSets
        public DbSet<DefaultAuditProcess> DefaultAuditProcesses { get; set; }
        public DbSet<DefaultAuditSheet> DefaultAuditSheets { get; set; }
        public DbSet<DefaultAuditRow> DefaultAuditRows { get; set; }
        public DbSet<DefaultAuditColumn> DefaultAuditColumns { get; set; }
        
        // Global Files DbSet
        public DbSet<StoredFile> StoredFiles { get; set; }

        // New DbSets for Company Data and Revenue Checks
        public DbSet<CompanyDataItem> CompanyDataItems { get; set; }


        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) {}

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Company entities
            builder.Entity<Company>().HasMany(c => c.Mines).WithOne(m => m.Company).HasForeignKey(m => m.CompanyId).OnDelete(DeleteBehavior.Cascade); 
            builder.Entity<Mine>().HasMany(m => m.Years).WithOne(y => y.Mine).HasForeignKey(y => y.MineId).OnDelete(DeleteBehavior.Cascade);
            
            // Subcontractor entities
            builder.Entity<Subcontractor>().HasMany(s => s.SubcontractorYears).WithOne(sy => sy.Subcontractor).HasForeignKey(sy => sy.SubcontractorId).OnDelete(DeleteBehavior.Cascade);
            
            // Audit Process entities
            builder.Entity<AuditProcess>().HasMany(ap => ap.Sheets).WithOne(asheet => asheet.AuditProcess).HasForeignKey(asheet => asheet.AuditProcessId).OnDelete(DeleteBehavior.Cascade);
            builder.Entity<AuditSheet>().HasMany(asheet => asheet.Rows).WithOne(ar => ar.AuditSheet).HasForeignKey(ar => ar.AuditSheetId).OnDelete(DeleteBehavior.Cascade);
            builder.Entity<AuditSheet>().HasMany(asheet => asheet.Columns).WithOne(ac => ac.AuditSheet).HasForeignKey(ac => ac.AuditSheetId).OnDelete(DeleteBehavior.Cascade);

            // Audit entities
            builder.Entity<Audit>().HasMany(a => a.FileRequests).WithOne(fr => fr.Audit).HasForeignKey(fr => fr.AuditId).OnDelete(DeleteBehavior.Cascade);
            builder.Entity<Audit>().HasMany(a => a.ProcessStatuses).WithOne(aps => aps.Audit).HasForeignKey(aps => aps.AuditId).OnDelete(DeleteBehavior.Cascade);
            builder.Entity<Audit>().HasMany(a => a.SampleTypes).WithOne(st => st.Audit).HasForeignKey(st => st.AuditId).OnDelete(DeleteBehavior.Cascade);
            builder.Entity<SampleType>().HasMany(st => st.Samples).WithOne(s => s.SampleType).HasForeignKey(s => s.SampleTypeId).OnDelete(DeleteBehavior.Cascade);
            
            // New relationships for CompanyDataItem, RevenueCheck, and RevenueCertificate
            builder.Entity<Audit>().HasMany(a => a.CompanyDataItems).WithOne(cdi => cdi.Audit).HasForeignKey(cdi => cdi.AuditId).OnDelete(DeleteBehavior.Cascade);


            // UserSubcontractorYear many-to-many
            builder.Entity<UserSubcontractorYear>().HasKey(usy => new { usy.ApplicationUserId, usy.SubcontractorYearId });
            builder.Entity<UserSubcontractorYear>().HasOne(usy => usy.ApplicationUser).WithMany(u => u.UserSubcontractorYears).HasForeignKey(usy => usy.ApplicationUserId);
            builder.Entity<UserSubcontractorYear>().HasOne(usy => usy.SubcontractorYear).WithMany(sy => sy.UserSubcontractorYears).HasForeignKey(usy => usy.SubcontractorYearId);

            // Default Audit Process entities
            builder.Entity<DefaultAuditProcess>().HasMany(dap => dap.Sheets).WithOne(das => das.DefaultAuditProcess).HasForeignKey(das => das.DefaultAuditProcessId).OnDelete(DeleteBehavior.Cascade);
            builder.Entity<DefaultAuditSheet>().HasMany(das => das.Rows).WithOne(dar => dar.DefaultAuditSheet).HasForeignKey(dar => dar.DefaultAuditSheetId).OnDelete(DeleteBehavior.Cascade);
            builder.Entity<DefaultAuditSheet>().HasMany(das => das.Columns).WithOne(dac => dac.DefaultAuditSheet).HasForeignKey(dac => dac.DefaultAuditSheetId).OnDelete(DeleteBehavior.Cascade);
        }
    }
}

