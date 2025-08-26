using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Contrax360.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddDefaultAuditProcessTemplates1 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "DefaultAuditProcesses",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DefaultAuditProcesses", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "DefaultAuditSheets",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: false),
                    RepeatForEachMonth = table.Column<bool>(type: "boolean", nullable: false),
                    DefaultAuditProcessId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DefaultAuditSheets", x => x.Id);
                    table.ForeignKey(
                        name: "FK_DefaultAuditSheets_DefaultAuditProcesses_DefaultAuditProces~",
                        column: x => x.DefaultAuditProcessId,
                        principalTable: "DefaultAuditProcesses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "DefaultAuditColumns",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: false),
                    ColumnType = table.Column<string>(type: "text", nullable: false),
                    DefaultAuditSheetId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DefaultAuditColumns", x => x.Id);
                    table.ForeignKey(
                        name: "FK_DefaultAuditColumns_DefaultAuditSheets_DefaultAuditSheetId",
                        column: x => x.DefaultAuditSheetId,
                        principalTable: "DefaultAuditSheets",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "DefaultAuditRows",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: false),
                    DisplayOrder = table.Column<int>(type: "integer", nullable: false),
                    DefaultAuditSheetId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DefaultAuditRows", x => x.Id);
                    table.ForeignKey(
                        name: "FK_DefaultAuditRows_DefaultAuditSheets_DefaultAuditSheetId",
                        column: x => x.DefaultAuditSheetId,
                        principalTable: "DefaultAuditSheets",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DefaultAuditColumns_DefaultAuditSheetId",
                table: "DefaultAuditColumns",
                column: "DefaultAuditSheetId");

            migrationBuilder.CreateIndex(
                name: "IX_DefaultAuditRows_DefaultAuditSheetId",
                table: "DefaultAuditRows",
                column: "DefaultAuditSheetId");

            migrationBuilder.CreateIndex(
                name: "IX_DefaultAuditSheets_DefaultAuditProcessId",
                table: "DefaultAuditSheets",
                column: "DefaultAuditProcessId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DefaultAuditColumns");

            migrationBuilder.DropTable(
                name: "DefaultAuditRows");

            migrationBuilder.DropTable(
                name: "DefaultAuditSheets");

            migrationBuilder.DropTable(
                name: "DefaultAuditProcesses");
        }
    }
}
