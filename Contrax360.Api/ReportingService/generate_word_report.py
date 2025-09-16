import pandas as pd
import boto3
from io import BytesIO
import sys
from docx import Document
from docx.shared import Inches
import xlsxwriter

def report_progress(percent, message):
    """Writes progress to stderr in a structured format."""
    print(f"PROGRESS:{int(percent)}:{message}", file=sys.stderr, flush=True)

def generate_word_report(bucket_name, source_file_key, start_date_str, end_date_str):
    """
    Reads a General Ledger from S3, processes it into an in-memory Excel format,
    and then converts that data into a formatted Word document.
    """
    s3_client = boto3.client('s3')

    # --- Configuration ---
    DATE_COLUMN = "Transaction Date"
    REPORTING_GROUP_COLUMN = "Reporting Group"
    DESCRIPTION_COLUMN = "Description"
    AMOUNT_COLUMN = "Amount"

    try:
        # --- 1. Load and Process Data (similar to create_report_input) ---
        report_progress(5, f"Reading data from 's3://{bucket_name}/{source_file_key}'...")
        response = s3_client.get_object(Bucket=bucket_name, Key=source_file_key)
        
        engine = 'pyxlsb' if source_file_key.endswith('.xlsb') else None
        df = pd.read_excel(BytesIO(response['Body'].read()), engine=engine)
        report_progress(15, f"Successfully loaded {len(df)} rows.")

        report_progress(20, "Cleaning and preparing data...")
        df[DESCRIPTION_COLUMN] = df[DESCRIPTION_COLUMN].astype(str).str.strip().str.replace(r'\s+', ' ', regex=True).str.title()

        def convert_to_proper_date(entry):
            if pd.isna(entry) or isinstance(entry, pd.Timestamp): return entry
            if isinstance(entry, (int, float)):
                return pd.to_datetime('1899-12-30') + pd.to_timedelta(entry, 'D')
            return pd.to_datetime(entry, errors='coerce')

        df[DATE_COLUMN] = df[DATE_COLUMN].apply(convert_to_proper_date)
        df.dropna(subset=[DATE_COLUMN], inplace=True)
        
        df['Month'] = df[DATE_COLUMN].dt.to_period('M').dt.start_time
        all_months_sorted = sorted(df['Month'].unique())
        reporting_groups = df[REPORTING_GROUP_COLUMN].dropna().unique()
        report_progress(40, f"Found {len(reporting_groups)} reporting groups.")

        # --- 2. Create In-Memory Excel File ---
        excel_buffer = BytesIO()
        with pd.ExcelWriter(excel_buffer, engine='xlsxwriter') as writer:
            total_groups = len(reporting_groups)
            for i, group in enumerate(reporting_groups):
                progress = 45 + (i / total_groups) * 35
                report_progress(progress, f"Processing group for Excel: {group}")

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
                report_df = report_df[report_df['Total'] != 0] # Filter out rows with no values
                report_df.sort_values(by='Total', ascending=False, inplace=True)
                
                # Add total row
                total_row = report_df[quarter_cols + ['Total']].sum()
                total_row.name = 'Total'
                report_df = pd.concat([report_df, total_row.to_frame().T])
                
                report_df.reset_index(inplace=True)
                report_df.rename(columns={'index': group.capitalize()}, inplace=True)
                
                sheet_name = str(group)[:31]
                report_df.to_excel(writer, sheet_name=sheet_name, index=False)
        
        excel_buffer.seek(0)

        # --- 3. Create Word Document from In-Memory Excel ---
        report_progress(85, "Generating Word document from processed data...")
        document = Document()
        xls = pd.ExcelFile(excel_buffer)

        for i, sheet_name in enumerate(xls.sheet_names):
            df_sheet = pd.read_excel(xls, sheet_name=sheet_name)
            
            # Add a heading for the sheet
            document.add_heading(f"{i + 1}. {sheet_name}", level=1)
            
            # Add a table to the document
            table = document.add_table(rows=1, cols=len(df_sheet.columns))
            table.style = 'Table Grid' # Use a standard style with gridlines

            # Add the header row
            hdr_cells = table.rows[0].cells
            for j, col_name in enumerate(df_sheet.columns):
                hdr_cells[j].text = str(col_name)

            # Add the data rows
            for index, row in df_sheet.iterrows():
                row_cells = table.add_row().cells
                for j, cell_value in enumerate(row.values):
                    # Format numbers nicely
                    if isinstance(cell_value, (int, float)):
                        row_cells[j].text = f'{cell_value:,.0f}'
                    else:
                        row_cells[j].text = str(cell_value)
            
            document.add_paragraph() # Add a space between tables

        # --- 4. Save Word Document to Memory and Output ---
        report_progress(98, "Finalizing Word document...")
        doc_buffer = BytesIO()
        document.save(doc_buffer)
        doc_buffer.seek(0)
        
        sys.stdout.buffer.write(doc_buffer.getvalue())
        report_progress(100, "Report generated.")

    except Exception as e:
        print(f"An unexpected error occurred: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    if len(sys.argv) != 5:
        print("Usage: python generate_word_report.py <bucket> <source_key> <start_date> <end_date>", file=sys.stderr)
        sys.exit(1)
        
    bucket = sys.argv[1]
    source_key = sys.argv[2]
    start = sys.argv[3]
    end = sys.argv[4]

    generate_word_report(bucket, source_key, start, end)