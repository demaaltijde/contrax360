using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Contrax360.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddS3KeyToAllItems : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "S3ObjectKey",
                table: "Samples",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "S3ObjectKey",
                table: "AuditProcessStatuses",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "S3ObjectKey",
                table: "Samples");

            migrationBuilder.DropColumn(
                name: "S3ObjectKey",
                table: "AuditProcessStatuses");
        }
    }
}
