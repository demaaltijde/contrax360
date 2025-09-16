using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Contrax360.Api.Migrations
{
    /// <inheritdoc />
    public partial class RemoveRevenueChecks1 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RevenueCertificates");

            migrationBuilder.DropTable(
                name: "RevenueChecks");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "RevenueChecks",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    AuditId = table.Column<int>(type: "integer", nullable: false),
                    Stage = table.Column<string>(type: "text", nullable: false),
                    StageCreatedDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RevenueChecks", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RevenueChecks_Audits_AuditId",
                        column: x => x.AuditId,
                        principalTable: "Audits",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "RevenueCertificates",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    RevenueCheckId = table.Column<int>(type: "integer", nullable: false),
                    UploadedByUserId = table.Column<string>(type: "text", nullable: true),
                    Correct = table.Column<bool>(type: "boolean", nullable: true),
                    DateUploaded = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Month = table.Column<string>(type: "text", nullable: false),
                    RevenueValue = table.Column<decimal>(type: "numeric", nullable: false),
                    S3Key = table.Column<string>(type: "text", nullable: true),
                    Status = table.Column<string>(type: "text", nullable: false),
                    Validated = table.Column<bool>(type: "boolean", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RevenueCertificates", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RevenueCertificates_AspNetUsers_UploadedByUserId",
                        column: x => x.UploadedByUserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_RevenueCertificates_RevenueChecks_RevenueCheckId",
                        column: x => x.RevenueCheckId,
                        principalTable: "RevenueChecks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_RevenueCertificates_RevenueCheckId",
                table: "RevenueCertificates",
                column: "RevenueCheckId");

            migrationBuilder.CreateIndex(
                name: "IX_RevenueCertificates_UploadedByUserId",
                table: "RevenueCertificates",
                column: "UploadedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_RevenueChecks_AuditId",
                table: "RevenueChecks",
                column: "AuditId");
        }
    }
}
