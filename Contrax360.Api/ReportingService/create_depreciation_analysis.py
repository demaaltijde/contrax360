import pandas as pd
import openpyxl
from openpyxl.styles import Font, Border, Side, Alignment
from openpyxl.utils import get_column_letter
import sys
import boto3
from io import BytesIO

def report_progress(percent, message):
    """Writes progress to stderr in a structured format."""
    print(f"PROGRESS:{int(percent)}:{message}", file=sys.stderr, flush=True)

def analyze_depreciation(bucket_name, fleet_key, allowed_key):
    """
    Reads two depreciation Excel files from S3, analyzes the data, and creates a formatted
    summary report, writing the output to stdout.
    """
    s3_client = boto3.client('s3')
    
    try:
        report_progress(10, "Starting depreciation analysis: Loading data from S3...")
        
        fleet_obj = s3_client.get_object(Bucket=bucket_name, Key=fleet_key)
        fleet_df = pd.read_excel(BytesIO(fleet_obj['Body'].read()), header=None)
        report_progress(20, "Loaded Fleet Depreciation data.")

        allowed_obj = s3_client.get_object(Bucket=bucket_name, Key=allowed_key)
        allowed_df = pd.read_excel(BytesIO(allowed_obj['Body'].read()), header=None)
        report_progress(30, "Loaded Allowed Asset Depreciation data.")

        report_progress(40, "Extracting and comparing month headers...")
        fleet_months = fleet_df.iloc[0, 7:].dropna().tolist()
        allowed_months = allowed_df.iloc[0, 5:].dropna().tolist()
        common_months = sorted(list(set(fleet_months) & set(allowed_months)))

        if not common_months:
            raise ValueError("No common months found between the two files.")
        
        report_progress(50, f"Found {len(common_months)} common months to analyze.")

        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Depreciation Summary"

        headers_a = {
            2: "Total units with depreciation in fixed asset register.", 3: "Total depreciation value in fixed asset register.",
            4: "Total units allowed by contract.", 5: "Total depreciation value allowed by contract.",
            7: "(Over)/under vs Contract in units.", 8: "(Over)/under vs Contract in depreciation.",
            10: "Calculated Finding"
        }
        for row_num, text in headers_a.items():
            ws[f'A{row_num}'] = text

        for col_idx, month in enumerate(common_months, start=2):
            try:
                dt_object = pd.to_datetime(month)
                formatted_month = dt_object.strftime('%b-%Y').upper()
                ws.cell(row=1, column=col_idx, value=formatted_month)
            except (ValueError, TypeError):
                ws.cell(row=1, column=col_idx, value=month)
        
        report_progress(60, "Calculating monthly data and populating the report...")
        for col_idx, month in enumerate(common_months, start=2):
            fleet_month_col_idx = fleet_months.index(month) + 7
            allowed_month_col_idx = allowed_months.index(month) + 5
            
            fleet_month_data = pd.to_numeric(fleet_df.iloc[1:, fleet_month_col_idx], errors='coerce').fillna(0)
            allowed_month_data = pd.to_numeric(allowed_df.iloc[1:, allowed_month_col_idx], errors='coerce').fillna(0)

            ws.cell(row=2, column=col_idx, value=(fleet_month_data > 0).sum())
            ws.cell(row=3, column=col_idx, value=fleet_month_data.sum())
            ws.cell(row=4, column=col_idx, value=(allowed_month_data > 0).sum())
            ws.cell(row=5, column=col_idx, value=allowed_month_data.sum())
            
            col_letter = get_column_letter(col_idx)
            ws.cell(row=7, column=col_idx, value=f"={col_letter}4-{col_letter}2")
            ws.cell(row=8, column=col_idx, value=f"={col_letter}5-{col_letter}3")
        
        last_col_letter = get_column_letter(len(common_months) + 1)
        ws['B10'] = f"=SUM(B8:{last_col_letter}8)"
        
        report_progress(80, "Applying formatting styles...")
        # (Formatting logic remains largely the same)
        calibri_font = Font(name='Calibri', size=11)
        bold_font = Font(name='Calibri', size=11, bold=True)
        center_alignment = Alignment(horizontal='center', vertical='center')
        number_format = '# ##0;[Red](# ##0)'
        thin_border_side = Side(border_style="thin", color="000000")
        full_border = Border(left=thin_border_side, right=thin_border_side, top=thin_border_side, bottom=thin_border_side)
        max_col = len(common_months) + 1

        for row in ws.iter_rows(min_row=1, max_row=10, min_col=1, max_col=max_col):
            for cell in row:
                cell.font = calibri_font
        for row_num in range(2, 6):
            for col_num in range(2, max_col + 1):
                ws.cell(row=row_num, column=col_num).number_format = number_format
        for row_num in range(7, 9):
            for col_num in range(2, max_col + 1):
                ws.cell(row=row_num, column=col_num).number_format = number_format
        ws['B10'].number_format = number_format
        ws['A10'].font = bold_font
        ws['B10'].font = bold_font
        for cell in ws[1]:
            cell.font = bold_font
            if cell.column > 1:
                cell.alignment = center_alignment
        ws.row_dimensions[1].height = 20
        for i in range(2, 6): ws.row_dimensions[i].height = 20
        ws.row_dimensions[6].height = 10
        for i in range(7, 9): ws.row_dimensions[i].height = 20
        for row in ws.iter_rows(min_row=1, max_row=5, min_col=1, max_col=max_col):
            for cell in row: cell.border = full_border
        for row in ws.iter_rows(min_row=7, max_row=8, min_col=1, max_col=max_col):
            for cell in row: cell.border = full_border
        for col in ws.columns:
            max_length = 0
            column_letter = get_column_letter(col[0].column)
            for cell in col:
                try:
                    current_length = len(str(cell.value))
                    if isinstance(cell.value, (int, float)):
                        formatted_num_str = f"{abs(cell.value):,.0f}".replace(",", " ")
                        current_length = len(formatted_num_str) + (2 if cell.value < 0 else 0)
                    if current_length > max_length:
                        max_length = current_length
                except: pass
            ws.column_dimensions[column_letter].width = (max_length + 2)
        ws.sheet_view.showGridLines = False

        report_progress(95, "Finalizing report...")
        output_buffer = BytesIO()
        wb.save(output_buffer)
        output_buffer.seek(0)
        sys.stdout.buffer.write(output_buffer.getvalue())
        report_progress(100, "Process complete.")

    except Exception as e:
        print(f"An unexpected error occurred: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    if len(sys.argv) != 4:
        print("Usage: python create_depreciation_analysis.py <bucket> <fleet_key> <allowed_key>", file=sys.stderr)
        sys.exit(1)
        
    bucket = sys.argv[1]
    fleet_key = sys.argv[2]
    allowed_key = sys.argv[3]

    analyze_depreciation(bucket, fleet_key, allowed_key)
