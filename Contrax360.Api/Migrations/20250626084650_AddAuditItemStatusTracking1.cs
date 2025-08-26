using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Contrax360.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddAuditItemStatusTracking1 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AuditProcesses_Audits_AuditId",
                table: "AuditProcesses");

            migrationBuilder.DropIndex(
                name: "IX_AuditProcesses_AuditId",
                table: "AuditProcesses");

            migrationBuilder.DropColumn(
                name: "AuditId",
                table: "AuditProcesses");

            migrationBuilder.AddColumn<string>(
                name: "Status",
                table: "AuditFileRequests",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateTable(
                name: "AuditProcessStatuses",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Status = table.Column<string>(type: "text", nullable: false),
                    AuditId = table.Column<int>(type: "integer", nullable: false),
                    AuditProcessId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AuditProcessStatuses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AuditProcessStatuses_AuditProcesses_AuditProcessId",
                        column: x => x.AuditProcessId,
                        principalTable: "AuditProcesses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_AuditProcessStatuses_Audits_AuditId",
                        column: x => x.AuditId,
                        principalTable: "Audits",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AuditProcessStatuses_AuditId",
                table: "AuditProcessStatuses",
                column: "AuditId");

            migrationBuilder.CreateIndex(
                name: "IX_AuditProcessStatuses_AuditProcessId",
                table: "AuditProcessStatuses",
                column: "AuditProcessId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AuditProcessStatuses");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "AuditFileRequests");

            migrationBuilder.AddColumn<int>(
                name: "AuditId",
                table: "AuditProcesses",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_AuditProcesses_AuditId",
                table: "AuditProcesses",
                column: "AuditId");

            migrationBuilder.AddForeignKey(
                name: "FK_AuditProcesses_Audits_AuditId",
                table: "AuditProcesses",
                column: "AuditId",
                principalTable: "Audits",
                principalColumn: "Id");
        }
    }
}
