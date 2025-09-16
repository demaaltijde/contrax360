using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Contrax360.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddCompanyDataTable1 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CompanyDataItems_AspNetUsers_UploadedByUserId",
                table: "CompanyDataItems");

            migrationBuilder.DropForeignKey(
                name: "FK_CompanyDataItems_Audits_AuditId",
                table: "CompanyDataItems");

            migrationBuilder.DropPrimaryKey(
                name: "PK_CompanyDataItems",
                table: "CompanyDataItems");

            migrationBuilder.RenameTable(
                name: "CompanyDataItems",
                newName: "CompanyData");

            migrationBuilder.RenameIndex(
                name: "IX_CompanyDataItems_UploadedByUserId",
                table: "CompanyData",
                newName: "IX_CompanyData_UploadedByUserId");

            migrationBuilder.RenameIndex(
                name: "IX_CompanyDataItems_AuditId",
                table: "CompanyData",
                newName: "IX_CompanyData_AuditId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_CompanyData",
                table: "CompanyData",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_CompanyData_AspNetUsers_UploadedByUserId",
                table: "CompanyData",
                column: "UploadedByUserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_CompanyData_Audits_AuditId",
                table: "CompanyData",
                column: "AuditId",
                principalTable: "Audits",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CompanyData_AspNetUsers_UploadedByUserId",
                table: "CompanyData");

            migrationBuilder.DropForeignKey(
                name: "FK_CompanyData_Audits_AuditId",
                table: "CompanyData");

            migrationBuilder.DropPrimaryKey(
                name: "PK_CompanyData",
                table: "CompanyData");

            migrationBuilder.RenameTable(
                name: "CompanyData",
                newName: "CompanyDataItems");

            migrationBuilder.RenameIndex(
                name: "IX_CompanyData_UploadedByUserId",
                table: "CompanyDataItems",
                newName: "IX_CompanyDataItems_UploadedByUserId");

            migrationBuilder.RenameIndex(
                name: "IX_CompanyData_AuditId",
                table: "CompanyDataItems",
                newName: "IX_CompanyDataItems_AuditId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_CompanyDataItems",
                table: "CompanyDataItems",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_CompanyDataItems_AspNetUsers_UploadedByUserId",
                table: "CompanyDataItems",
                column: "UploadedByUserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_CompanyDataItems_Audits_AuditId",
                table: "CompanyDataItems",
                column: "AuditId",
                principalTable: "Audits",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
