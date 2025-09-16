# ReportingService/create_report_input.py
import pandas as pd
import boto3
from io import BytesIO
import sys
from datetime import datetime
from xlsxwriter.utility import xl_col_to_name

def report_progress(percent, message):
    """Writes progress to stderr in a structured format."""
    print(f"PROGRESS:{int(percent)}:{message}", file=sys.stderr, flush=True)

def create_report_input(bucket_name, source_file_key, start_date_str, end_date_str):
    """
    Reads an Excel file from S3, processes it into a quarterly report input,
    and writes the resulting Excel file to standard output.
    """
    s3_client = boto3.client('s3')

    # === CONFIGURATION ===
    DATE_COLUMN = "Transaction Date"
    REPORTING_GROUP_COLUMN = "Reporting Group"
    DESCRIPTION_COLUMN = "Description"
    AMOUNT_COLUMN = "Amount"

    try:
        report_progress(5, f"Reading data from 's3://{bucket_name}/{source_file_key}'...")
        response = s3_client.get_object(Bucket=bucket_name, Key=source_file_key)
        
        engine = 'pyxlsb' if source_file_key.endswith('.xlsb') else None
        df = pd.read_excel(BytesIO(response['Body'].read()), engine=engine)
        report_progress(15, f"Successfully loaded {len(df)} rows.")

        report_progress(20, "Cleaning Description field...")
        df[DESCRIPTION_COLUMN] = df[DESCRIPTION_COLUMN].astype(str).str.strip().str.replace(r'\s+', ' ', regex=True).str.title()

        report_progress(25, "Converting and cleaning dates...")
        def convert_to_proper_date(entry):
            if pd.isna(entry) or isinstance(entry, pd.Timestamp): return entry
            if isinstance(entry, (int, float)):
                return pd.to_datetime('1899-12-30') + pd.to_timedelta(entry, 'D')
            return pd.to_datetime(entry, errors='coerce')

        df[DATE_COLUMN] = df[DATE_COLUMN].apply(convert_to_proper_date)
        df.dropna(subset=[DATE_COLUMN], inplace=True)
        report_progress(35, "Date conversion complete.")

        df['Month'] = df[DATE_COLUMN].dt.to_period('M').dt.start_time
        all_months_sorted = sorted(df['Month'].unique())
        reporting_groups = df[REPORTING_GROUP_COLUMN].dropna().unique()
        report_progress(40, f"Found {len(reporting_groups)} unique reporting groups to process.")

        output_buffer = BytesIO()
        with pd.ExcelWriter(output_buffer, engine='xlsxwriter') as writer:
            workbook = writer.book
            report_progress(45, "Creating in-memory Excel file for formatting...")

            header_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'bold': True, 'border': 1, 'align': 'center', 'valign': 'vcenter'})
            cell_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'border': 1, 'valign': 'vcenter'})
            money_format_str = '#,##0;(#,##0);"-"'
            money_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'border': 1, 'num_format': money_format_str, 'valign': 'vcenter'})
            percent_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'border': 1, 'num_format': '0.00%', 'valign': 'vcenter'})
            total_money_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'bold': True, 'border': 1, 'num_format': money_format_str, 'valign': 'vcenter'})
            total_text_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'bold': True, 'border': 1, 'valign': 'vcenter'})

            total_groups = len(reporting_groups)
            for i, group in enumerate(reporting_groups):
                progress = 50 + (i / total_groups) * 45
                report_progress(progress, f"Processing group: {group} ({i+1}/{total_groups})")
                
                group_df = df[df[REPORTING_GROUP_COLUMN] == group].copy()
                if group_df.empty: continue

                pivot_df = group_df.pivot_table(index=DESCRIPTION_COLUMN, columns='Month', values=AMOUNT_COLUMN, aggfunc="sum", fill_value=0)
                pivot_df = pivot_df.reindex(columns=all_months_sorted, fill_value=0)
                
                report_df = pd.DataFrame(index=pivot_df.index)
                quarter_months = {
                    'Q1': all_months_sorted[0:3], 'Q2': all_months_sorted[3:6],
                    'Q3': all_months_sorted[6:9], 'Q4': all_months_sorted[9:12]
                }
                
                quarter_cols = []
                for q_name, months in quarter_months.items():
                    if months:
                        report_df[q_name] = pivot_df[months].sum(axis=1)
                        quarter_cols.append(q_name)

                report_df['Total'] = report_df[quarter_cols].sum(axis=1)
                report_df.sort_values(by='Total', ascending=False, inplace=True)
                report_df.reset_index(inplace=True)

                sheet_name = str(group)[:31]
                worksheet = workbook.add_worksheet(sheet_name)
                
                headers = ['No', group.capitalize()] + quarter_cols + ['Total', '%']
                worksheet.write_row('A1', headers, header_format)

                num_rows = len(report_df)
                num_quarters = len(quarter_cols)
                
                for r_idx in range(num_rows):
                    row_num_excel = r_idx + 2
                    worksheet.write(r_idx + 1, 0, r_idx + 1, cell_format)
                    worksheet.write(r_idx + 1, 1, report_df.iloc[r_idx, 0], cell_format)
                    
                    for q_idx in range(num_quarters):
                        worksheet.write(r_idx + 1, 2 + q_idx, report_df.iloc[r_idx, 1 + q_idx], money_format)
                    
                    start_cell = f"{xl_col_to_name(2)}{row_num_excel}"
                    end_cell = f"{xl_col_to_name(2 + num_quarters - 1)}{row_num_excel}"
                    worksheet.write_formula(r_idx + 1, 2 + num_quarters, f"=SUM({start_cell}:{end_cell})", money_format)

                total_row_excel = num_rows + 2
                perc_row_excel = num_rows + 3
                total_col_letter = xl_col_to_name(2 + num_quarters)
                grand_total_cell = f"${total_col_letter}${total_row_excel}"

                for r_idx in range(num_rows):
                    row_num_excel = r_idx + 2
                    total_cell = f"{total_col_letter}{row_num_excel}"
                    formula = f"=IFERROR({total_cell}/{grand_total_cell},0)"
                    worksheet.write_formula(r_idx + 1, 3 + num_quarters, formula, percent_format)

                worksheet.write(total_row_excel - 1, 1, 'Total', total_text_format)
                for i in range(num_quarters + 1):
                    col_letter = xl_col_to_name(2 + i)
                    formula = f"=SUM({col_letter}2:{col_letter}{num_rows + 1})"
                    worksheet.write_formula(total_row_excel - 1, 2 + i, formula, total_money_format)
                
                worksheet.write(perc_row_excel - 1, 1, 'Quarterly cost as a percentage of Total', total_text_format)
                for i in range(num_quarters):
                    col_letter = xl_col_to_name(2 + i)
                    q_total_cell = f"{col_letter}{total_row_excel}"
                    formula = f"=IFERROR({q_total_cell}/{grand_total_cell},0)"
                    worksheet.write_formula(perc_row_excel - 1, 2 + i, formula, percent_format)

                worksheet.set_column('A:A', 5); worksheet.set_column('B:B', 45)
                worksheet.set_column(2, len(headers) - 2, 15)
                worksheet.set_column(len(headers) - 1, len(headers) - 1, 10)
                for row_num in range(num_rows + 3):
                    worksheet.set_row(row_num, 20)

        report_progress(98, "Finalizing Excel file...")
        output_buffer.seek(0)
        sys.stdout.buffer.write(output_buffer.getvalue())
        report_progress(100, "Process complete.")

    except Exception as e:
        print(f"An unexpected error occurred: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    if len(sys.argv) != 5:
        print("Usage: python create_report_input.py <bucket> <source_key> <start_date> <end_date>", file=sys.stderr)
        sys.exit(1)
        
    bucket = sys.argv[1]
    source_key = sys.argv[2]
    start = sys.argv[3]
    end = sys.argv[4]

    create_report_input(bucket, source_key, start, end)