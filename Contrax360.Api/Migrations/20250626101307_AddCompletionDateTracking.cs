using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Contrax360.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddCompletionDateTracking : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "UploadedFileName",
                table: "Samples");

            migrationBuilder.DropColumn(
                name: "UploadedFileUrl",
                table: "Samples");

            migrationBuilder.AddColumn<DateTime>(
                name: "CompletedAt",
                table: "Samples",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "Samples",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "CompletedAt",
                table: "AuditProcessStatuses",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "AuditProcessStatuses",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "CompletedAt",
                table: "AuditFileRequests",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "AuditFileRequests",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CompletedAt",
                table: "Samples");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "Samples");

            migrationBuilder.DropColumn(
                name: "CompletedAt",
                table: "AuditProcessStatuses");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "AuditProcessStatuses");

            migrationBuilder.DropColumn(
                name: "CompletedAt",
                table: "AuditFileRequests");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "AuditFileRequests");

            migrationBuilder.AddColumn<string>(
                name: "UploadedFileName",
                table: "Samples",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "UploadedFileUrl",
                table: "Samples",
                type: "text",
                nullable: true);
        }
    }
}
