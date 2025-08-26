# import pandas as pd
# import boto3
# from io import BytesIO
# from datetime import datetime
# from fastapi import FastAPI, HTTPException
# from pydantic import BaseModel

# # --- Pydantic Model for Request Body Validation ---
# class LeadScheduleRequest(BaseModel):
#     bucket_name: str
#     source_file_key: str
#     output_file_key: str
#     start_date: str
#     end_date: str

# # --- FastAPI App Instance ---
# app = FastAPI()

# # --- Core Logic (moved into a helper function) ---
# def process_excel_file(bucket_name, source_file_key, output_file_key, start_date_str, end_date_str):
#     s3_client = boto3.client('s3')

#     print(f"Attempting to download: s3://{bucket_name}/{source_file_key}")

#     try:
#         response = s3_client.get_object(Bucket=bucket_name, Key=source_file_key)
#         df = pd.read_excel(BytesIO(response['Body'].read()))
#         print("Source file read successfully.")
#     except Exception as e:
#         print(f"Error reading from S3: {e}")
#         raise HTTPException(status_code=500, detail=f"Error reading from S3: {e}")

#     df['Transaction Date'] = pd.to_datetime(df['Transaction Date'])
#     start_date = datetime.fromisoformat(start_date_str)
#     end_date = datetime.fromisoformat(end_date_str)
    
#     mask = (df['Transaction Date'] >= start_date) & (df['Transaction Date'] <= end_date)
#     df_filtered = df.loc[mask]

#     if df_filtered.empty:
#         print("No data found within the specified date range.")
#         return {"message": "No data found for the given date range.", "output_key": None}

#     df_filtered['Month'] = df_filtered['Transaction Date'].dt.strftime('%b %Y')
#     all_months = sorted(df_filtered['Month'].unique(), key=lambda date: pd.to_datetime(date, format='%b %Y'))
#     grouped = df_filtered.groupby('Reporting Group')

#     output_buffer = BytesIO()
#     with pd.ExcelWriter(output_buffer, engine='xlsxwriter') as writer:
#         for group_name, group_df in grouped:
#             safe_sheet_name = str(group_name).replace('/', '-').replace('\\', '-')[:31]
#             print(f"Processing sheet: {safe_sheet_name}")

#             pivot = pd.pivot_table(group_df, values='Amount', index='Description', columns='Month', aggfunc='sum', fill_value=0)
            
#             for month in all_months:
#                 if month not in pivot.columns:
#                     pivot[month] = 0
            
#             pivot = pivot[all_months]
#             pivot['Total'] = pivot.sum(axis=1)
#             pivot = pivot.sort_values(by='Total', ascending=False)
#             pivot.insert(0, 'Number', range(1, len(pivot) + 1))
#             pivot.reset_index(inplace=True)

#             pivot.to_excel(writer, sheet_name=safe_sheet_name, index=False)
            
#             workbook  = writer.book
#             worksheet = writer.sheets[safe_sheet_name]
#             currency_format = workbook.add_format({'num_format': '$#,##0.00'})
#             bold_format = workbook.add_format({'bold': True})
#             worksheet.set_column('A:A', 5)
#             worksheet.set_column('B:B', 40)
#             worksheet.set_column('C:Z', 15, currency_format)
#             worksheet.set_row(0, None, bold_format)

#     output_buffer.seek(0)
#     try:
#         s3_client.put_object(Bucket=bucket_name, Key=output_file_key, Body=output_buffer)
#         print(f"Successfully uploaded lead schedules to: s3://{bucket_name}/{output_file_key}")
#         return {"message": "Lead schedule generated successfully.", "output_key": output_file_key}
#     except Exception as e:
#         print(f"Error uploading to S3: {e}")
#         raise HTTPException(status_code=500, detail=f"Error uploading to S3: {e}")

# # --- API Endpoint ---
# @app.post("/run-lead-schedule")
# async def run_lead_schedule_endpoint(request: LeadScheduleRequest):
#     """
#     API endpoint to trigger the lead schedule generation process.
#     """
#     try:
#         result = process_excel_file(
#             request.bucket_name,
#             request.source_file_key,
#             request.output_file_key,
#             request.start_date,
#             request.end_date
#         )
#         return result
#     except HTTPException as http_exc:
#         raise http_exc
#     except Exception as e:
#         print(f"An unexpected error occurred: {e}")
#         raise HTTPException(status_code=500, detail="An internal server error occurred.")
import pandas as pd
import boto3
from io import BytesIO
import sys
from datetime import datetime
from xlsxwriter.utility import xl_col_to_name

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

    print("Starting the lead schedule generation process...", file=sys.stderr)

    try:
        print(f"Reading data from 's3://{bucket_name}/{source_file_key}'...", file=sys.stderr)
        response = s3_client.get_object(Bucket=bucket_name, Key=source_file_key)
        
        engine = 'pyxlsb' if source_file_key.endswith('.xlsb') else None
        df = pd.read_excel(BytesIO(response['Body'].read()), engine=engine)
        print(f"Successfully loaded {len(df)} rows.", file=sys.stderr)

        # --- 2. Clean and Standardize Data ---
        print("Cleaning Description field...", file=sys.stderr)
        df[DESCRIPTION_COLUMN] = df[DESCRIPTION_COLUMN].astype(str).str.strip().str.replace(r'\s+', ' ', regex=True).str.title()

        print("Converting and cleaning dates...", file=sys.stderr)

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

        # --- 3. Prepare Data for Pivoting ---
        df['Month'] = df[DATE_COLUMN].dt.to_period('M').dt.start_time
        all_months_sorted = sorted(df['Month'].unique())
        month_headers = [ts.strftime('%b-%y') for ts in all_months_sorted]
        
        reporting_groups = df[REPORTING_GROUP_COLUMN].dropna().unique()
        print(f"Found {len(reporting_groups)} unique reporting groups to process.", file=sys.stderr)

        # --- 4. Generate and Format Lead Schedule ---
        output_buffer = BytesIO()
        with pd.ExcelWriter(output_buffer, engine='xlsxwriter') as writer:
            workbook = writer.book
            print(f"Creating and formatting in-memory Excel file...", file=sys.stderr)

            header_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'bold': True, 'border': 1, 'align': 'center', 'valign': 'vcenter'})
            cell_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'border': 1, 'valign': 'vcenter'})
            money_format_str = '#,##0;(#,##0);"-"'
            money_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'border': 1, 'num_format': money_format_str, 'valign': 'vcenter'})
            percent_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'border': 1, 'num_format': '0.00%', 'valign': 'vcenter'})
            total_money_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'bold': True, 'border': 1, 'num_format': money_format_str, 'valign': 'vcenter'})
            total_text_format = workbook.add_format({'font_name': 'Calibri', 'font_size': 11, 'bold': True, 'border': 1, 'valign': 'vcenter'})

            for group in reporting_groups:
                print(f"  -> Processing and formatting group: {group}", file=sys.stderr)
                group_df = df[df[REPORTING_GROUP_COLUMN] == group].copy()
                if group_df.empty:
                    print(f"      - No data for group '{group}', skipping.", file=sys.stderr)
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
                for i in range(num_months + 1):
                    col_letter = xl_col_to_name(2 + i)
                    formula = f"=SUM({col_letter}2:{col_letter}{num_rows + 1})"
                    worksheet.write_formula(total_row_excel - 1, 2 + i, formula, total_money_format)
                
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
                
                print(f"      - Saved and formatted sheet: '{sheet_name}'", file=sys.stderr)

        print(f"\nProcess complete. Writing to standard output.", file=sys.stderr)
        output_buffer.seek(0)
        sys.stdout.buffer.write(output_buffer.getvalue())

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
