import pandas as pd
import boto3
from io import BytesIO
import sys
from openpyxl.styles import Font, Border, Side, Alignment, NamedStyle
from openpyxl.utils import get_column_letter

def report_progress(percent, message):
    """Writes progress to stderr in a structured format."""
    print(f"PROGRESS:{int(percent)}:{message}", file=sys.stderr, flush=True)

def find_column_by_name(df, name):
    """Finds the first column that contains a specific name in the header."""
    for col in df.columns:
        if name in str(col):
            return col
    return None

def create_labour_cost_analysis(bucket_name, nationals_cost_key, expats_cost_key, allowed_nationals_key, allowed_expats_key):
    """
    Processes payroll and headcount data from multiple Excel files in S3 to create a summary report.
    """
    s3_client = boto3.client('s3')
    
    try:
        report_progress(5, "Starting analysis: Loading data from S3...")
        
        # --- 1. Load Data from S3 ---
        report_progress(10, "Loading Nationals Labour Cost...")
        nationals_obj = s3_client.get_object(Bucket=bucket_name, Key=nationals_cost_key)
        df_nationals_cost = pd.read_excel(BytesIO(nationals_obj['Body'].read()), header=1)

        report_progress(15, "Loading Expats Labour Cost...")
        expats_obj = s3_client.get_object(Bucket=bucket_name, Key=expats_cost_key)
        df_expats_cost = pd.read_excel(BytesIO(expats_obj['Body'].read()), header=1)

        report_progress(20, "Loading Allowed Nationals Headcount...")
        allowed_nat_obj = s3_client.get_object(Bucket=bucket_name, Key=allowed_nationals_key)
        df_allowed_nationals = pd.read_excel(BytesIO(allowed_nat_obj['Body'].read()))

        report_progress(25, "Loading Allowed Expats Headcount...")
        allowed_exp_obj = s3_client.get_object(Bucket=bucket_name, Key=allowed_expats_key)
        df_allowed_expats = pd.read_excel(BytesIO(allowed_exp_obj['Body'].read()))
        
        report_progress(30, "All data loaded successfully.")

        # --- 2. Process "Contract" Data (Allowed Headcount) ---
        report_progress(35, "Processing 'Contract' data...")
        contract_months_raw = df_allowed_nationals.columns[1:]
        nationals_allowed_monthly = df_allowed_nationals[contract_months_raw].sum()
        expats_allowed_monthly = df_allowed_expats[contract_months_raw].sum()

        # --- 3. Process "Actual Payroll" Data (Actual Headcount) ---
        report_progress(40, "Processing 'Actual Payroll' data...")
        df_nationals_cost = df_nationals_cost.rename(columns={df_nationals_cost.columns[0]: 'Month', df_nationals_cost.columns[1]: 'Headcount'})
        df_expats_cost = df_expats_cost.rename(columns={df_expats_cost.columns[0]: 'Month', df_expats_cost.columns[1]: 'Headcount'})
        df_nationals_cost = df_nationals_cost.dropna(subset=['Month'])
        df_expats_cost = df_expats_cost.dropna(subset=['Month'])

        actual_nationals_pivot = df_nationals_cost.set_index('Month')['Headcount'].transpose()
        actual_expats_pivot = df_expats_cost.set_index('Month')['Headcount'].transpose()
        payroll_months_raw = actual_nationals_pivot.index.union(actual_expats_pivot.index)
        
        df_actual_headcount = pd.DataFrame({
            'Nationals': actual_nationals_pivot,
            'Expats': actual_expats_pivot
        }, index=payroll_months_raw).transpose()

        # --- 4. Align Months and Filter Data to Common Set ---
        report_progress(50, "Aligning months across all files...")
        # FIX: Specify the date format to correctly parse strings like 'Feb-24'
        contract_months_str = pd.to_datetime(contract_months_raw, format='%b-%y').strftime('%Y-%m')
        payroll_months_str = pd.to_datetime(df_actual_headcount.columns).strftime('%Y-%m')
        common_months = sorted(list(set(contract_months_str) & set(payroll_months_str)))

        if not common_months:
            raise ValueError("No common months found between 'Allowed' and 'Labour Cost' files.")

        nationals_allowed_monthly.index = pd.to_datetime(nationals_allowed_monthly.index, format='%b-%y').strftime('%Y-%m')
        nationals_allowed_monthly = nationals_allowed_monthly[common_months]
        expats_allowed_monthly.index = pd.to_datetime(expats_allowed_monthly.index, format='%b-%y').strftime('%Y-%m')
        expats_allowed_monthly = expats_allowed_monthly[common_months]

        df_actual_headcount.columns = pd.to_datetime(df_actual_headcount.columns).strftime('%Y-%m')
        df_actual_headcount = df_actual_headcount[common_months]

        # --- 5. Create and Populate the Final DataFrame ---
        report_progress(60, "Building the final output structure...")
        output_df = pd.DataFrame(index=[
            "Nationals", "Expats", "Total head count", "", 
            "Actual Payroll", "Nationals ", "Expats ", "Total Head Count ", " ",
            "(Over)/Under Contract", "Nationals  ", "Expats  ", "Total head count  ", "  ",
            "Nationals Payroll by month", "Expats Payroll by month",
            "   ", # Blank Row 18
            "Average $/head count (Nat)",
            "Average $/head count (Expat)",
            "    ", # Blank Row 21
            "Calculated overrun",
            "     ", # Blank Row 23
            "Calculated Finding"
        ], columns=common_months)
        
        output_df.index.name = 'Contract'
        
        # --- Populate DataFrame with DATA and FORMULAS ---
        report_progress(70, "Populating data and formulas...")
        output_df.loc['Nationals'] = nationals_allowed_monthly.values
        output_df.loc['Expats'] = expats_allowed_monthly.values
        output_df.loc['Nationals '] = df_actual_headcount.loc['Nationals'].values
        output_df.loc['Expats '] = df_actual_headcount.loc['Expats'].values

        net_salary_col_nat = find_column_by_name(df_nationals_cost, 'Net salary')
        net_salary_col_exp = find_column_by_name(df_expats_cost, 'Net salary')
        if not net_salary_col_nat or not net_salary_col_exp:
            raise KeyError("Could not find 'Net salary' column in one of the Labour Cost files.")

        nationals_salary_pivot = df_nationals_cost.set_index('Month')[net_salary_col_nat].transpose()
        nationals_salary_pivot.index = pd.to_datetime(nationals_salary_pivot.index).strftime('%Y-%m')
        nationals_salary_pivot = nationals_salary_pivot[common_months]
        
        expats_salary_pivot = df_expats_cost.set_index('Month')[net_salary_col_exp].transpose()
        expats_salary_pivot.index = pd.to_datetime(expats_salary_pivot.index).strftime('%Y-%m')
        expats_salary_pivot = expats_salary_pivot[common_months]

        output_df.loc['Nationals Payroll by month'] = nationals_salary_pivot.values
        output_df.loc['Expats Payroll by month'] = expats_salary_pivot.values
        
        for i in range(len(output_df.columns)):
            col_letter = get_column_letter(i + 2)
            output_df.iloc[2, i] = f'={col_letter}2+{col_letter}3'
            output_df.iloc[7, i] = f'={col_letter}7+{col_letter}8'
            output_df.iloc[10, i] = f'={col_letter}2-{col_letter}7'
            output_df.iloc[11, i] = f'={col_letter}3-{col_letter}8'
            output_df.iloc[12, i] = f'={col_letter}12+{col_letter}13'
            output_df.iloc[17, i] = f'=IFERROR({col_letter}16/{col_letter}7, 0)'
            output_df.iloc[18, i] = f'=IFERROR({col_letter}17/{col_letter}8, 0)'
            output_df.iloc[20, i] = f'=IF({col_letter}14<0, IF({col_letter}12<0, {col_letter}12*{col_letter}19, 0) + IF({col_letter}11<0, {col_letter}11*{col_letter}20, 0), 0)'

        last_col_letter = get_column_letter(len(output_df.columns) + 1)
        output_df.iloc[22, 0] = f'=SUM(B22:{last_col_letter}22)'
        for i in range(1, len(output_df.columns)):
            output_df.iloc[22, i] = ""
        
        # --- 6. Format and Save to Excel ---
        report_progress(85, "Writing and formatting the final Excel file...")
        formatted_months = pd.to_datetime(output_df.columns).strftime('%b-%y').str.upper()
        output_df.loc['Actual Payroll'] = formatted_months
        output_df.loc['(Over)/Under Contract'] = formatted_months
        output_df.columns = formatted_months

        output_buffer = BytesIO()
        with pd.ExcelWriter(output_buffer, engine='openpyxl') as writer:
            output_df.to_excel(writer, index=True, header=True, sheet_name='Summary')
            
            workbook = writer.book
            worksheet = writer.sheets['Summary']
            
            worksheet.sheet_view.showGridLines = False

            font_calibri_11 = Font(name='Calibri', size=11)
            bold_font = Font(name='Calibri', size=11, bold=True)
            left_align = Alignment(horizontal='left', vertical='bottom')
            center_bottom_align = Alignment(horizontal='center', vertical='bottom')
            thin_border_side = Side(style='thin')
            full_border = Border(left=thin_border_side, right=thin_border_side, top=thin_border_side, bottom=thin_border_side)
            
            number_style = NamedStyle(name='custom_number_style', number_format='#,##0;[Red](#,##0)')
            number_style.font = font_calibri_11
            if number_style.name not in workbook.style_names:
                workbook.add_named_style(number_style)

            total_finding_style = NamedStyle(name='total_finding_style', number_format='#,##0;(#,##0)')
            total_finding_style.font = Font(name='Calibri', size=11, bold=True, color="000000")
            if total_finding_style.name not in workbook.style_names:
                workbook.add_named_style(total_finding_style)

            for row in worksheet.iter_rows():
                for cell in row:
                    cell.font = font_calibri_11
                    if isinstance(cell.value, (int, float)) or (isinstance(cell.value, str) and cell.value.startswith('=')):
                        cell.style = 'custom_number_style'
            
            bold_rows = [1, 4, 6, 9, 11, 14, 24]
            for row_idx in bold_rows:
                for cell in worksheet[row_idx]: cell.font = bold_font
            
            for cell in worksheet['A']: cell.alignment = left_align

            border_ranges = [f'B2:{last_col_letter}4', f'B6:{last_col_letter}9', f'B11:{last_col_letter}14', f'B16:{last_col_letter}17', f'B19:{last_col_letter}20', f'B22:{last_col_letter}22']
            for range_str in border_ranges:
                for row in worksheet[range_str]:
                    for cell in row:
                        cell.border = full_border
                        if cell.alignment.horizontal != 'center':
                            cell.alignment = cell.alignment.copy(vertical='bottom')
            
            for cell in worksheet[1][1:]: cell.alignment = center_bottom_align
            for cell in worksheet[6][1:]: cell.alignment = center_bottom_align
            for cell in worksheet[11][1:]: cell.alignment = center_bottom_align

            data_rows = [1,2,3,4,6,7,8,9,11,12,13,14,16,17,19,20,22,24]
            for row_idx in data_rows: worksheet.row_dimensions[row_idx].height = 20
            
            empty_rows = [5, 10, 15, 18, 21, 23]
            for row_idx in empty_rows: 
                worksheet.row_dimensions[row_idx].height = 10
                worksheet[f'A{row_idx}'].border = Border()
            
            worksheet['A23'].border = Border()
            worksheet['A24'].border = Border()
            worksheet['B24'].style = 'total_finding_style'

            worksheet.column_dimensions['A'].width = max([len(str(s)) for s in output_df.index] + [len(str(output_df.index.name))]) + 2
        
        report_progress(98, "Finalizing Excel file...")
        output_buffer.seek(0)
        sys.stdout.buffer.write(output_buffer.getvalue())
        report_progress(100, "Process complete.")

    except Exception as e:
        print(f"An unexpected error occurred: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    if len(sys.argv) != 6:
        print("Usage: python create_labour_cost_analysis.py <bucket> <nationals_cost_key> <expats_cost_key> <allowed_nationals_key> <allowed_expats_key>", file=sys.stderr)
        sys.exit(1)
        
    bucket = sys.argv[1]
    nationals_cost_key = sys.argv[2]
    expats_cost_key = sys.argv[3]
    allowed_nationals_key = sys.argv[4]
    allowed_expats_key = sys.argv[5]

    create_labour_cost_analysis(bucket, nationals_cost_key, expats_cost_key, allowed_nationals_key, allowed_expats_key)

