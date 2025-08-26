using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Contrax360.Api.Migrations
{
    /// <inheritdoc />
    public partial class LinkAuditFileRequestToStoredFile : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "FileName",
                table: "AuditFileRequests",
                type: "text",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.AddColumn<int>(
                name: "StoredFileId",
                table: "AuditFileRequests",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_AuditFileRequests_StoredFileId",
                table: "AuditFileRequests",
                column: "StoredFileId");

            migrationBuilder.AddForeignKey(
                name: "FK_AuditFileRequests_StoredFiles_StoredFileId",
                table: "AuditFileRequests",
                column: "StoredFileId",
                principalTable: "StoredFiles",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AuditFileRequests_StoredFiles_StoredFileId",
                table: "AuditFileRequests");

            migrationBuilder.DropIndex(
                name: "IX_AuditFileRequests_StoredFileId",
                table: "AuditFileRequests");

            migrationBuilder.DropColumn(
                name: "StoredFileId",
                table: "AuditFileRequests");

            migrationBuilder.AlterColumn<string>(
                name: "FileName",
                table: "AuditFileRequests",
                type: "text",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true);
        }
    }
}
