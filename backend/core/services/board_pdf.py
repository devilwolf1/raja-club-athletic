"""Board-ready PDF (ReportLab) — optional dependency."""

import io
import json
from datetime import datetime

from django.http import HttpResponse


def render_board_pack(title_lines, body_sections):
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.pdfgen import canvas
    except ImportError as exc:
        raise RuntimeError("Install reportlab: pip install reportlab") from exc

    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    width, height = A4
    y = height - 50
    c.setFont("Helvetica-Bold", 16)
    c.drawString(50, y, "Raja CA — Board / President pack")
    y -= 30
    c.setFont("Helvetica", 10)
    c.drawString(50, y, f"Generated: {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}")
    y -= 24
    for line in title_lines:
        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, y, line[:120])
        y -= 18
        if y < 80:
            c.showPage()
            y = height - 50
    for heading, text in body_sections:
        c.setFont("Helvetica-Bold", 11)
        c.drawString(50, y, heading[:100])
        y -= 16
        c.setFont("Helvetica", 9)
        for chunk in [text[i : i + 110] for i in range(0, min(len(text), 2200), 110)]:
            c.drawString(50, y, chunk)
            y -= 12
            if y < 60:
                c.showPage()
                y = height - 50
    c.showPage()
    c.save()
    buf.seek(0)
    return buf.read()


def board_pack_response(request, summary_lines, sections):
    try:
        data = render_board_pack(summary_lines, sections)
    except RuntimeError as e:
        return HttpResponse(
            json.dumps({"detail": str(e)}),
            status=501,
            content_type="application/json",
        )
    resp = HttpResponse(data, content_type="application/pdf")
    resp["Content-Disposition"] = 'attachment; filename="raja_ca_board_pack.pdf"'
    return resp
