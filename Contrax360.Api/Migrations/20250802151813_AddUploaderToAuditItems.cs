using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Contrax360.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddUploaderToAuditItems : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "UploadedByUserId",
                table: "AuditProcessStatuses",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "UploadedByUserId",
                table: "AuditFileRequests",
                type: "text",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_AuditProcessStatuses_UploadedByUserId",
                table: "AuditProcessStatuses",
                column: "UploadedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_AuditFileRequests_UploadedByUserId",
                table: "AuditFileRequests",
                column: "UploadedByUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_AuditFileRequests_AspNetUsers_UploadedByUserId",
                table: "AuditFileRequests",
                column: "UploadedByUserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_AuditProcessStatuses_AspNetUsers_UploadedByUserId",
                table: "AuditProcessStatuses",
                column: "UploadedByUserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AuditFileRequests_AspNetUsers_UploadedByUserId",
                table: "AuditFileRequests");

            migrationBuilder.DropForeignKey(
                name: "FK_AuditProcessStatuses_AspNetUsers_UploadedByUserId",
                table: "AuditProcessStatuses");

            migrationBuilder.DropIndex(
                name: "IX_AuditProcessStatuses_UploadedByUserId",
                table: "AuditProcessStatuses");

            migrationBuilder.DropIndex(
                name: "IX_AuditFileRequests_UploadedByUserId",
                table: "AuditFileRequests");

            migrationBuilder.DropColumn(
                name: "UploadedByUserId",
                table: "AuditProcessStatuses");

            migrationBuilder.DropColumn(
                name: "UploadedByUserId",
                table: "AuditFileRequests");
        }
    }
}
