using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Contrax360.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddUserSubcontractorYearLink1 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "UserSubcontractorYears",
                columns: table => new
                {
                    ApplicationUserId = table.Column<string>(type: "text", nullable: false),
                    SubcontractorYearId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserSubcontractorYears", x => new { x.ApplicationUserId, x.SubcontractorYearId });
                    table.ForeignKey(
                        name: "FK_UserSubcontractorYears_AspNetUsers_ApplicationUserId",
                        column: x => x.ApplicationUserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserSubcontractorYears_SubcontractorYears_SubcontractorYear~",
                        column: x => x.SubcontractorYearId,
                        principalTable: "SubcontractorYears",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserSubcontractorYears_SubcontractorYearId",
                table: "UserSubcontractorYears",
                column: "SubcontractorYearId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "UserSubcontractorYears");
        }
    }
}
