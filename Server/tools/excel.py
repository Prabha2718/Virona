"""
Excel ↔ PDF conversions.

excel_to_pdf strategy (in priority order):
  1. LibreOffice headless  — best fidelity
  2. Pure-Python fallback  — openpyxl reads the workbook, reportlab writes a PDF
                             rendering cell values in a simple table grid

pdf_to_excel strategy:
  - PyMuPDF structured table extraction (fitz.find_tables, v1.23+)
  - Falls back to plain text-line extraction per page
"""
import logging
import subprocess
from pathlib import Path
from typing import List

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# LibreOffice helper (optional)
# ---------------------------------------------------------------------------
def _try_libreoffice(input_path: str, output_dir: str, target_format: str) -> Path:
    for lo_cmd in ("libreoffice", "soffice"):
        try:
            result = subprocess.run(
                [lo_cmd, "--headless", "--convert-to", target_format,
                 "--outdir", output_dir, input_path],
                capture_output=True, text=True, timeout=120,
            )
            if result.returncode == 0:
                stem = Path(input_path).stem
                return Path(output_dir) / f"{stem}.{target_format.split(':')[0]}"
            raise RuntimeError(f"LibreOffice error: {result.stderr}")
        except FileNotFoundError:
            continue
    raise FileNotFoundError("LibreOffice not found")


# ---------------------------------------------------------------------------
# Pure-Python XLSX → PDF  (reportlab)
# ---------------------------------------------------------------------------
def _excel_to_pdf_pure(input_path: str, output_path: str) -> str:
    """
    Read an Excel workbook with openpyxl and write a PDF using reportlab.
    Each worksheet becomes a section in the PDF with a simple table grid.
    """
    import openpyxl
    from reportlab.lib.pagesizes import A4, landscape
    from reportlab.lib import colors
    from reportlab.lib.units import cm
    from reportlab.platypus import (
        SimpleDocTemplate, Table, TableStyle, Paragraph,
        Spacer, PageBreak,
    )
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.enums import TA_CENTER

    wb = openpyxl.load_workbook(input_path, data_only=True)
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "SheetTitle",
        parent=styles["Heading2"],
        textColor=colors.HexColor("#1e3a5f"),
        spaceAfter=6,
    )
    cell_style = ParagraphStyle(
        "Cell",
        parent=styles["Normal"],
        fontSize=8,
        leading=10,
    )

    story = []
    first_sheet = True

    for sheet_name in wb.sheetnames:
        ws = wb[sheet_name]
        if not first_sheet:
            story.append(PageBreak())
        first_sheet = False

        story.append(Paragraph(sheet_name, title_style))
        story.append(Spacer(1, 0.2 * cm))

        # Collect all rows (up to 500 rows to avoid memory issues)
        data_rows: List[List[str]] = []
        max_col = 0
        for row in ws.iter_rows(max_row=500):
            row_data = []
            for cell in row:
                val = cell.value
                text = "" if val is None else str(val)
                row_data.append(Paragraph(text, cell_style))
            data_rows.append(row_data)
            max_col = max(max_col, len(row_data))

        if not data_rows or max_col == 0:
            story.append(Paragraph("(empty sheet)", styles["Normal"]))
            continue

        # Pad all rows to same width
        for r in data_rows:
            while len(r) < max_col:
                r.append(Paragraph("", cell_style))

        # Column widths — distribute across landscape A4
        page_w = landscape(A4)[0] - 2 * cm  # usable width
        col_w = max(page_w / max_col, 1.2 * cm)
        col_widths = [col_w] * max_col

        table = Table(data_rows, colWidths=col_widths, repeatRows=1)

        # Style: header row with blue bg, alternating row shading, grid
        ts = TableStyle([
            ("BACKGROUND",  (0, 0), (-1, 0),  colors.HexColor("#1e3a5f")),
            ("TEXTCOLOR",   (0, 0), (-1, 0),  colors.white),
            ("FONTNAME",    (0, 0), (-1, 0),  "Helvetica-Bold"),
            ("FONTSIZE",    (0, 0), (-1, 0),  8),
            ("GRID",        (0, 0), (-1, -1), 0.4, colors.HexColor("#c8d0da")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1),
             [colors.white, colors.HexColor("#f0f4f8")]),
            ("VALIGN",      (0, 0), (-1, -1), "TOP"),
            ("FONTSIZE",    (0, 1), (-1, -1), 7),
            ("LEFTPADDING", (0, 0), (-1, -1), 3),
            ("RIGHTPADDING",(0, 0), (-1, -1), 3),
            ("TOPPADDING",  (0, 0), (-1, -1), 2),
            ("BOTTOMPADDING",(0, 0), (-1, -1), 2),
        ])
        table.setStyle(ts)
        story.append(table)

    doc = SimpleDocTemplate(
        output_path,
        pagesize=landscape(A4),
        leftMargin=1 * cm, rightMargin=1 * cm,
        topMargin=1.5 * cm, bottomMargin=1 * cm,
        title=Path(input_path).stem,
    )
    doc.build(story)
    logger.info(f"Excel→PDF (pure-Python/reportlab): {input_path} → {output_path}")
    return output_path


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------
def excel_to_pdf(input_path: str, output_path: str) -> str:
    """Convert .xlsx / .xls to PDF.
    Tries LibreOffice first; falls back to reportlab pure-Python renderer."""
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    out_dir = str(Path(output_path).parent)

    try:
        generated = _try_libreoffice(input_path, out_dir, "pdf")
        if str(generated) != output_path:
            generated.rename(output_path)
        logger.info(f"Excel→PDF (LibreOffice): {input_path} → {output_path}")
        return output_path
    except (FileNotFoundError, RuntimeError) as lo_err:
        logger.warning(f"LibreOffice unavailable ({lo_err}), using pure-Python fallback.")
        return _excel_to_pdf_pure(input_path, output_path)


def pdf_to_excel(input_path: str, output_path: str) -> str:
    """
    Extract tables from PDF pages and write to an Excel workbook.
    Uses PyMuPDF table detection (v1.23+).
    Falls back to plain text extraction per page.
    """
    import fitz
    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment

    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(input_path)
    wb = openpyxl.Workbook()
    wb.remove(wb.active)  # remove default sheet

    header_fill = PatternFill("solid", fgColor="4F46E5")
    header_font = Font(color="FFFFFF", bold=True)

    for page_num, page in enumerate(doc):
        ws = wb.create_sheet(title=f"Page {page_num + 1}")
        row_idx = 1
        tables_found = False

        # Structured table extraction (PyMuPDF 1.23+)
        try:
            tabs = page.find_tables()
            for tab in tabs.tables:
                data = tab.extract()
                for r, row in enumerate(data):
                    for c, cell in enumerate(row):
                        cell_val = str(cell or "").strip()
                        xl_cell = ws.cell(row=row_idx, column=c + 1, value=cell_val)
                        if r == 0:
                            xl_cell.fill = header_fill
                            xl_cell.font = header_font
                            xl_cell.alignment = Alignment(horizontal="center")
                    row_idx += 1
                row_idx += 1  # blank row between tables
                tables_found = True
        except Exception:
            pass

        # Fallback: plain text lines
        if not tables_found:
            for line in page.get_text("text").splitlines():
                stripped = line.strip()
                if stripped:
                    ws.cell(row=row_idx, column=1, value=stripped)
                    row_idx += 1

        # Auto-fit column widths
        for col in ws.columns:
            max_len = 0
            col_letter = col[0].column_letter
            for cell in col:
                try:
                    max_len = max(max_len, len(str(cell.value or "")))
                except Exception:
                    pass
            ws.column_dimensions[col_letter].width = min(max_len + 4, 60)

    if not wb.sheetnames:
        wb.create_sheet("Sheet1")

    doc.close()
    wb.save(output_path)
    logger.info(f"PDF→Excel: {input_path} → {output_path}")
    return output_path
