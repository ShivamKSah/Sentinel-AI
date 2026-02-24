from fpdf import FPDF
from pathlib import Path

REPORTS_DIR = Path("temp/reports")
REPORTS_DIR.mkdir(parents=True, exist_ok=True)

class PDFReport(FPDF):
    def header(self):
        self.set_font('Arial', 'B', 20)
        self.cell(0, 10, 'SENTINEL HEALTH AI', 0, 1, 'C')
        self.set_font('Arial', 'I', 10)
        self.cell(0, 5, 'Advanced Clinical Decision Support System', 0, 1, 'C')
        self.line(10, 30, 200, 30)
        self.ln(20)

    def footer(self):
        self.set_y(-15)
        self.set_font('Arial', 'I', 8)
        self.cell(0, 10, 'Confidential Medical Record - Page ' + str(self.page_no()) + '/{nb}', 0, 0, 'C')

def generate_pdf_report(data: dict) -> str:
    """
    Generates a PDF report from the report data.
    Returns the file path.
    """
    pdf = PDFReport()
    pdf.alias_nb_pages()
    pdf.add_page()
    pdf.set_auto_page_break(auto=True, margin=15)
    
    # Patient Info Box
    pdf.set_fill_color(245, 245, 245)
    pdf.rect(10, 35, 190, 35, 'F')
    
    pdf.set_font('Arial', 'B', 12)
    pdf.set_xy(15, 40)
    pdf.cell(40, 8, "Patient Name:", 0, 0)
    pdf.set_font('Arial', '', 12)
    pdf.cell(60, 8, data.get('patient_name', 'N/A'), 0, 0)
    
    pdf.set_font('Arial', 'B', 12)
    pdf.cell(30, 8, "Date:", 0, 0)
    pdf.set_font('Arial', '', 12)
    pdf.cell(50, 8, data.get('created_at', '')[:10], 0, 1)
    
    pdf.set_xy(15, 50)
    pdf.set_font('Arial', 'B', 12)
    pdf.cell(40, 8, "Doctor:", 0, 0)
    pdf.set_font('Arial', '', 12)
    pdf.cell(60, 8, data.get('doctor_name', 'N/A'), 0, 0)
    
    pdf.set_xy(15, 60)
    pdf.set_font('Arial', 'B', 12)
    pdf.cell(40, 8, "Patient ID:", 0, 0)
    pdf.set_font('Arial', '', 12)
    pdf.cell(60, 8, data.get('patient_id', 'N/A'), 0, 1)
    
    pdf.ln(20)
    
    # Diagnosis
    pdf.set_font('Arial', 'B', 14)
    pdf.set_fill_color(46, 230, 166) # Sentinel Cyan-ish
    pdf.cell(0, 10, "  Diagnosis / Clinical Summary", 0, 1, 'L', 1)
    pdf.ln(2)
    pdf.set_font('Arial', '', 12)
    pdf.multi_cell(0, 8, data.get('summary', ''))
    pdf.ln(5)
    
    # SOAP Note
    pdf.set_font('Arial', 'B', 14)
    pdf.cell(0, 10, "  Clinical Notes (SOAP)", 0, 1, 'L', 1)
    pdf.ln(2)
    pdf.set_font('Courier', '', 10) # Monospace for SOAP note structure
    pdf.multi_cell(0, 6, data.get('soap_note', ''))
    pdf.ln(5)
    
    # Prescription
    pdf.set_font('Arial', 'B', 14)
    pdf.cell(0, 10, "  Prescriptions", 0, 1, 'L', 1)
    pdf.ln(2)
    pdf.set_font('Arial', '', 11)
    
    if data.get('prescription'):
        for med in data.get('prescription', []):
            text = f"• {med.get('name')} {med.get('dose')} - {med.get('freq')} ({med.get('duration')})"
            pdf.cell(0, 8, text, 0, 1)
    else:
        pdf.cell(0, 8, "No active prescriptions.", 0, 1)
    
    pdf.ln(5)
    
    # Follow Up & Plan
    pdf.set_font('Arial', 'B', 14)
    pdf.cell(0, 10, "  Care Plan / Follow Up", 0, 1, 'L', 1)
    pdf.ln(2)
    pdf.set_font('Arial', '', 12)
    pdf.cell(0, 8, f"Next Visit: {data.get('follow_up', 'N/A')}", 0, 1)
    
    # Lab Tests
    if data.get('lab_tests'):
        pdf.ln(2)
        pdf.set_font('Arial', 'B', 12)
        pdf.cell(0, 8, "Tests Ordered:", 0, 1)
        pdf.set_font('Arial', '', 11)
        for test in data.get('lab_tests', []):
            pdf.cell(0, 6, f"- {test}", 0, 1)
            
    # Disclaimer
    pdf.ln(20)
    pdf.set_font('Arial', 'I', 8)
    pdf.multi_cell(0, 5, "Disclaimer: This report was generated with the assistance of Sentinel Health AI. All clinical decisions have been verified by the attending physician.")
            
    # Save
    filename = f"{data['id']}.pdf"
    filepath = REPORTS_DIR / filename
    pdf.output(str(filepath), 'F')
    
    return str(filepath)
