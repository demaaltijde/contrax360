using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Contrax360.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddFullAuditProcessSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AuditProcesses",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: false),
                    SubcontractorYearId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AuditProcesses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AuditProcesses_SubcontractorYears_SubcontractorYearId",
                        column: x => x.SubcontractorYearId,
                        principalTable: "SubcontractorYears",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AuditSheets",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: false),
                    RepeatForEachMonth = table.Column<bool>(type: "boolean", nullable: false),
                    AuditProcessId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AuditSheets", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AuditSheets_AuditProcesses_AuditProcessId",
                        column: x => x.AuditProcessId,
                        principalTable: "AuditProcesses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AuditColumns",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: false),
                    ColumnType = table.Column<string>(type: "text", nullable: false),
                    AuditSheetId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AuditColumns", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AuditColumns_AuditSheets_AuditSheetId",
                        column: x => x.AuditSheetId,
                        principalTable: "AuditSheets",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AuditRows",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: false),
                    DisplayOrder = table.Column<int>(type: "integer", nullable: false),
                    AuditSheetId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AuditRows", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AuditRows_AuditSheets_AuditSheetId",
                        column: x => x.AuditSheetId,
                        principalTable: "AuditSheets",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AuditColumns_AuditSheetId",
                table: "AuditColumns",
                column: "AuditSheetId");

            migrationBuilder.CreateIndex(
                name: "IX_AuditProcesses_SubcontractorYearId",
                table: "AuditProcesses",
                column: "SubcontractorYearId");

            migrationBuilder.CreateIndex(
                name: "IX_AuditRows_AuditSheetId",
                table: "AuditRows",
                column: "AuditSheetId");

            migrationBuilder.CreateIndex(
                name: "IX_AuditSheets_AuditProcessId",
                table: "AuditSheets",
                column: "AuditProcessId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AuditColumns");

            migrationBuilder.DropTable(
                name: "AuditRows");

            migrationBuilder.DropTable(
                name: "AuditSheets");

            migrationBuilder.DropTable(
                name: "AuditProcesses");
        }
    }
}
