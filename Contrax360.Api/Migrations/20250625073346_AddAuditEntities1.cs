using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Contrax360.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddAuditEntities1 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "AuditId",
                table: "AuditProcesses",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Audits",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    SubcontractorYearId = table.Column<int>(type: "integer", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Audits", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Audits_SubcontractorYears_SubcontractorYearId",
                        column: x => x.SubcontractorYearId,
                        principalTable: "SubcontractorYears",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AuditFileRequests",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    FileName = table.Column<string>(type: "text", nullable: false),
                    AuditId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AuditFileRequests", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AuditFileRequests_Audits_AuditId",
                        column: x => x.AuditId,
                        principalTable: "Audits",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AuditProcesses_AuditId",
                table: "AuditProcesses",
                column: "AuditId");

            migrationBuilder.CreateIndex(
                name: "IX_AuditFileRequests_AuditId",
                table: "AuditFileRequests",
                column: "AuditId");

            migrationBuilder.CreateIndex(
                name: "IX_Audits_SubcontractorYearId",
                table: "Audits",
                column: "SubcontractorYearId");

            migrationBuilder.AddForeignKey(
                name: "FK_AuditProcesses_Audits_AuditId",
                table: "AuditProcesses",
                column: "AuditId",
                principalTable: "Audits",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AuditProcesses_Audits_AuditId",
                table: "AuditProcesses");

            migrationBuilder.DropTable(
                name: "AuditFileRequests");

            migrationBuilder.DropTable(
                name: "Audits");

            migrationBuilder.DropIndex(
                name: "IX_AuditProcesses_AuditId",
                table: "AuditProcesses");

            migrationBuilder.DropColumn(
                name: "AuditId",
                table: "AuditProcesses");
        }
    }
}
