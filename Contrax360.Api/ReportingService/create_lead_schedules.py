
# import pandas as pd
# import boto3
# from io import BytesIO
# import sys
# from datetime import datetime
# from xlsxwriter.utility import xl_col_to_name

# def create_lead_schedules(bucket_name, source_file_key, start_date_str, end_date_str):
#     """
#     Reads an Excel file from S3, processes it into lead schedules,
#     and writes the resulting Excel file to standard output.
#     """
#     s3_client = boto3.client('s3')

#     # === CONFIGURATION ===
#     DATE_COLUMN = "Transaction Date"
#     REPORTING_GROUP_COLUMN = "Reporting Group"
#     DESCRIPTION_COLUMN = "Description"
#     AMOUNT_COLUMN = "Amount"

#     print("Starting the lead schedule generation process...", file=sys.stderr)

#     try:
#         print(f"Reading data from 's3://{bucket_name}/{source_file_key}'...", file=sys.stderr)
#         response = s3_client.get_object(Bucket=bucket_name, Key=source_file_key)
        
#         engine = 'pyxlsb' if source_file_key.endswith('.xlsb') else None
#         df = pd.read_excel(BytesIO(response['Body'].read()), engine=engine)
#         print(f"Successfully loaded {len(df)} rows.", file=sys.stderr)

#         # --- 2. Clean and Standardize Data ---
#         print("Cleaning Description field...", file=sys.stderr)
#         df[DESCRIPTION_COLUMN] = df[DESCRIPTION_COLUMN].astype(str).str.strip().str.replace(r'\s+', ' ', regex=True).str.title()

#         print("Converting and cleaning dates...", file=sys.stderr)

#         def convert_to_proper_date(entry):
#             if pd.isna(entry) or isinstance(entry, pd.Timestamp):
#                 return entry
#             str_entry = str(entry)
#             if '1970-01-01' in str_entry and '.' in str_entry:
#                 try:
#                     serial_number = int(str_entry.split('.')[-1])
#                     return pd.to_datetime('1899-12-30') + pd.to_timedelta(serial_number, 'D')
#                 except (ValueError, IndexError): pass
#             if isinstance(entry, (int, float)):
#                     return pd.to_datetime('1899-12-30') + pd.to_timedelta(entry, 'D')
#             return pd.to_datetime(entry, errors='coerce')

#         df[DATE_COLUMN] = df[DATE_COLUMN].apply(convert_to_proper_date)
#         df.dropna(subset=[DATE_COLUMN], inplace=True)

#         # --- 3. Prepare Data for Pivoting ---
#         df['Month'] = df[DATE_COLUMN].dt.to_period('M').dt.start_time
#         all_months_sorted = sorted(df['Month'].unique())
#         month_headers = [ts.strftime('%b-%y') for ts in all_months_sorted]
        
#         reporting_groups = df[REPORTING_GROUP_COLUMN].dropna().unique()
#         print(f"Found {len(reporting_groups)} unique reporting groups to process.", file=sys.stderr)

#         # --- 4. Generate and Format Lead Schedule ---
#         output_buffer = BytesIO()
#         with pd.ExcelWriter(output_buffer, engine='xlsxwriter') as writer:
#             workbook = writer.book
#             print(f"Creating and formatting in-memory Excel file...", file=sys.stderr)

#             header_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'bold': True, 'border': 1, 'align': 'center', 'valign': 'vcenter'})
#             cell_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'border': 1, 'valign': 'vcenter'})
#             money_format_str = '#,##0;(#,##0);"-"'
#             money_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'border': 1, 'num_format': money_format_str, 'valign': 'vcenter'})
#             percent_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'border': 1, 'num_format': '0.00%', 'valign': 'vcenter'})
#             total_money_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'bold': True, 'border': 1, 'num_format': money_format_str, 'valign': 'vcenter'})
#             total_text_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'bold': True, 'border': 1, 'valign': 'vcenter'})

#             for group in reporting_groups:
#                 print(f"  -> Processing and formatting group: {group}", file=sys.stderr)
#                 group_df = df[df[REPORTING_GROUP_COLUMN] == group].copy()
#                 if group_df.empty:
#                     print(f"      - No data for group '{group}', skipping.", file=sys.stderr)
#                     continue

#                 pivot_df = group_df.pivot_table(index=DESCRIPTION_COLUMN, columns='Month', values=AMOUNT_COLUMN, aggfunc="sum", fill_value=0)
#                 pivot_df = pivot_df.reindex(columns=all_months_sorted, fill_value=0)
#                 pivot_df['Grand_Total_Sort'] = pivot_df.sum(axis=1)
#                 pivot_df.sort_values(by='Grand_Total_Sort', ascending=False, inplace=True)
#                 pivot_df.drop(columns='Grand_Total_Sort', inplace=True)
#                 pivot_df.reset_index(inplace=True)

#                 sheet_name = str(group)[:31]
#                 worksheet = workbook.add_worksheet(sheet_name)
#                 writer.sheets[sheet_name] = worksheet
#                 worksheet.hide_gridlines(2)

#                 headers = ['Number', 'Description'] + month_headers + ['Total', '% of Total']
#                 worksheet.write_row('A1', headers, header_format)

#                 num_rows = len(pivot_df)
#                 num_months = len(month_headers)
                
#                 for r_idx in range(num_rows):
#                     row_num_excel = r_idx + 2
#                     worksheet.write(r_idx + 1, 0, r_idx + 1, cell_format)
#                     worksheet.write(r_idx + 1, 1, pivot_df.iloc[r_idx, 0], cell_format)
                    
#                     for m_idx in range(num_months):
#                         worksheet.write(r_idx + 1, 2 + m_idx, pivot_df.iloc[r_idx, 1 + m_idx], money_format)

#                     start_cell = f"{xl_col_to_name(2)}{row_num_excel}"
#                     end_cell = f"{xl_col_to_name(2 + num_months - 1)}{row_num_excel}"
#                     worksheet.write_formula(r_idx + 1, 2 + num_months, f"=SUM({start_cell}:{end_cell})", money_format)

#                 total_row_excel = num_rows + 2
#                 worksheet.write(total_row_excel - 1, 1, 'Total', total_text_format)
#                 for i in range(num_months + 1):
#                     col_letter = xl_col_to_name(2 + i)
#                     formula = f"=SUM({col_letter}2:{col_letter}{num_rows + 1})"
#                     worksheet.write_formula(total_row_excel - 1, 2 + i, formula, total_money_format)
                
#                 total_col_letter = xl_col_to_name(2 + num_months)
#                 grand_total_cell = f"${total_col_letter}${total_row_excel}"
#                 for r_idx in range(num_rows):
#                     row_num_excel = r_idx + 2
#                     total_cell = f"{total_col_letter}{row_num_excel}"
#                     formula = f"=IFERROR({total_cell}/{grand_total_cell},0)"
#                     worksheet.write_formula(r_idx + 1, 3 + num_months, formula, percent_format)

#                 worksheet.set_column('A:A', 8); worksheet.set_column('B:B', 50)
#                 worksheet.set_column(2, len(headers) - 1, 15)
#                 worksheet.set_column(len(headers) -1, len(headers) - 1, 10)
#                 for row_num in range(num_rows + 2):
#                     worksheet.set_row(row_num, 20)
                
#                 print(f"      - Saved and formatted sheet: '{sheet_name}'", file=sys.stderr)

#         print(f"\nProcess complete. Writing to standard output.", file=sys.stderr)
#         output_buffer.seek(0)
#         sys.stdout.buffer.write(output_buffer.getvalue())

#     except Exception as e:
#         print(f"An unexpected error occurred: {e}", file=sys.stderr)
#         sys.exit(1)

# if __name__ == '__main__':
#     if len(sys.argv) != 5:
#         print("Usage: python create_lead_schedules.py <bucket> <source_key> <start_date> <end_date>", file=sys.stderr)
#         sys.exit(1)
        
#     bucket = sys.argv[1]
#     source_key = sys.argv[2]
#     start = sys.argv[3]
#     end = sys.argv[4]

#     create_lead_schedules(bucket, source_key, start, end)

import pandas as pd
import boto3
from io import BytesIO
import sys
from datetime import datetime
from xlsxwriter.utility import xl_col_to_name

def report_progress(percent, message):
    """Writes progress to stderr in a structured format."""
    print(f"PROGRESS:{int(percent)}:{message}", file=sys.stderr, flush=True)

def create_lead_schedules(bucket_name, source_file_key, start_date_str, end_date_str):
    """
    Reads an Excel file from S3, processes it into lead schedules,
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

        # --- 2. Clean and Standardize Data ---
        report_progress(20, "Cleaning Description field...")
        df[DESCRIPTION_COLUMN] = df[DESCRIPTION_COLUMN].astype(str).str.strip().str.replace(r'\s+', ' ', regex=True).str.title()

        report_progress(25, "Converting and cleaning dates...")

        def convert_to_proper_date(entry):
            if pd.isna(entry) or isinstance(entry, pd.Timestamp):
                return entry
            str_entry = str(entry)
            if '1970-01-01' in str_entry and '.' in str_entry:
                try:
                    serial_number = int(str_entry.split('.')[-1])
                    return pd.to_datetime('1899-12-30') + pd.to_timedelta(serial_number, 'D')
                except (ValueError, IndexError): pass
            if isinstance(entry, (int, float)):
                    return pd.to_datetime('1899-12-30') + pd.to_timedelta(entry, 'D')
            return pd.to_datetime(entry, errors='coerce')

        df[DATE_COLUMN] = df[DATE_COLUMN].apply(convert_to_proper_date)
        df.dropna(subset=[DATE_COLUMN], inplace=True)
        report_progress(35, "Date conversion complete.")

        # --- 3. Prepare Data for Pivoting ---
        df['Month'] = df[DATE_COLUMN].dt.to_period('M').dt.start_time
        all_months_sorted = sorted(df['Month'].unique())
        month_headers = [ts.strftime('%b-%y') for ts in all_months_sorted]
        
        reporting_groups = df[REPORTING_GROUP_COLUMN].dropna().unique()
        report_progress(40, f"Found {len(reporting_groups)} unique reporting groups to process.")

        # --- 4. Generate and Format Lead Schedule ---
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
                # Calculate progress: starts at 50%, ends at 95%
                progress = 50 + (i / total_groups) * 45
                report_progress(progress, f"Processing group: {group} ({i+1}/{total_groups})")

                group_df = df[df[REPORTING_GROUP_COLUMN] == group].copy()
                if group_df.empty:
                    continue

                pivot_df = group_df.pivot_table(index=DESCRIPTION_COLUMN, columns='Month', values=AMOUNT_COLUMN, aggfunc="sum", fill_value=0)
                pivot_df = pivot_df.reindex(columns=all_months_sorted, fill_value=0)
                pivot_df['Grand_Total_Sort'] = pivot_df.sum(axis=1)
                pivot_df.sort_values(by='Grand_Total_Sort', ascending=False, inplace=True)
                pivot_df.drop(columns='Grand_Total_Sort', inplace=True)
                pivot_df.reset_index(inplace=True)

                sheet_name = str(group)[:31]
                worksheet = workbook.add_worksheet(sheet_name)
                writer.sheets[sheet_name] = worksheet
                worksheet.hide_gridlines(2)

                headers = ['Number', 'Description'] + month_headers + ['Total', '% of Total']
                worksheet.write_row('A1', headers, header_format)

                num_rows = len(pivot_df)
                num_months = len(month_headers)
                
                for r_idx in range(num_rows):
                    row_num_excel = r_idx + 2
                    worksheet.write(r_idx + 1, 0, r_idx + 1, cell_format)
                    worksheet.write(r_idx + 1, 1, pivot_df.iloc[r_idx, 0], cell_format)
                    
                    for m_idx in range(num_months):
                        worksheet.write(r_idx + 1, 2 + m_idx, pivot_df.iloc[r_idx, 1 + m_idx], money_format)

                    start_cell = f"{xl_col_to_name(2)}{row_num_excel}"
                    end_cell = f"{xl_col_to_name(2 + num_months - 1)}{row_num_excel}"
                    worksheet.write_formula(r_idx + 1, 2 + num_months, f"=SUM({start_cell}:{end_cell})", money_format)

                total_row_excel = num_rows + 2
                worksheet.write(total_row_excel - 1, 1, 'Total', total_text_format)
                for col_idx in range(num_months + 1):
                    col_letter = xl_col_to_name(2 + col_idx)
                    formula = f"=SUM({col_letter}2:{col_letter}{num_rows + 1})"
                    worksheet.write_formula(total_row_excel - 1, 2 + col_idx, formula, total_money_format)
                
                total_col_letter = xl_col_to_name(2 + num_months)
                grand_total_cell = f"${total_col_letter}${total_row_excel}"
                for r_idx in range(num_rows):
                    row_num_excel = r_idx + 2
                    total_cell = f"{total_col_letter}{row_num_excel}"
                    formula = f"=IFERROR({total_cell}/{grand_total_cell},0)"
                    worksheet.write_formula(r_idx + 1, 3 + num_months, formula, percent_format)

                worksheet.set_column('A:A', 8); worksheet.set_column('B:B', 50)
                worksheet.set_column(2, len(headers) - 1, 15)
                worksheet.set_column(len(headers) -1, len(headers) - 1, 10)
                for row_num in range(num_rows + 2):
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
        print("Usage: python create_lead_schedules.py <bucket> <source_key> <start_date> <end_date>", file=sys.stderr)
        sys.exit(1)
        
    bucket = sys.argv[1]
    source_key = sys.argv[2]
    start = sys.argv[3]
    end = sys.argv[4]

    create_lead_schedules(bucket, source_key, start, end)
