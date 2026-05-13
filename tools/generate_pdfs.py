import json
import subprocess
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    ListFlowable,
    ListItem,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parents[1]
IDEAS_JS = ROOT / "ideas.js"
OUT_DIR = ROOT / "briefs"
FONT_REGULAR = r"C:\Windows\Fonts\malgun.ttf"
FONT_BOLD = r"C:\Windows\Fonts\malgunbd.ttf"


def load_ideas():
    script = (
        f"import {{ contest, ideas }} from {json.dumps(IDEAS_JS.as_uri())};"
        "console.log(JSON.stringify({ contest, ideas }));"
    )
    result = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    payload = json.loads(result.stdout)
    return payload["contest"], payload["ideas"]


def register_fonts():
    pdfmetrics.registerFont(TTFont("Malgun", FONT_REGULAR))
    pdfmetrics.registerFont(TTFont("Malgun-Bold", FONT_BOLD))


def make_styles():
    base = getSampleStyleSheet()
    return {
        "title": ParagraphStyle(
            "KTitle",
            parent=base["Title"],
            fontName="Malgun-Bold",
            fontSize=24,
            leading=32,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#161711"),
            spaceAfter=12,
        ),
        "subtitle": ParagraphStyle(
            "KSubtitle",
            parent=base["BodyText"],
            fontName="Malgun",
            fontSize=11,
            leading=17,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#606257"),
            spaceAfter=18,
        ),
        "h2": ParagraphStyle(
            "KH2",
            parent=base["Heading2"],
            fontName="Malgun-Bold",
            fontSize=15,
            leading=21,
            textColor=colors.HexColor("#161711"),
            spaceBefore=12,
            spaceAfter=7,
        ),
        "body": ParagraphStyle(
            "KBody",
            parent=base["BodyText"],
            fontName="Malgun",
            fontSize=10.5,
            leading=17,
            alignment=TA_LEFT,
            textColor=colors.HexColor("#34362f"),
        ),
        "small": ParagraphStyle(
            "KSmall",
            parent=base["BodyText"],
            fontName="Malgun",
            fontSize=9,
            leading=14,
            textColor=colors.HexColor("#606257"),
        ),
    }


def bullet_list(items, style):
    return ListFlowable(
        [ListItem(Paragraph(item, style), leftIndent=6) for item in items],
        bulletType="bullet",
        start="circle",
        leftIndent=14,
        bulletFontName="Malgun",
    )


def add_section(story, title, body, styles):
    story.append(Paragraph(title, styles["h2"]))
    story.append(Paragraph(body, styles["body"]))


def build_pdf(contest, idea, styles):
    path = OUT_DIR / f"{idea['id']}.pdf"
    doc = SimpleDocTemplate(
        str(path),
        pagesize=A4,
        rightMargin=17 * mm,
        leftMargin=17 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
        title=f"{idea['title']} 기획서",
    )

    story = [
        Paragraph(idea["title"], styles["title"]),
        Paragraph(f"{contest['title']} · {contest['theme']} · 제안자 {idea['owner']}", styles["subtitle"]),
    ]

    table = Table(
        [["MVP명", idea["mvpName"]], ["형태", idea["mvpType"]], ["한 줄 제안", idea["oneLine"]]],
        colWidths=[30 * mm, 136 * mm],
    )
    table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (-1, -1), "Malgun"),
                ("FONTNAME", (0, 0), (0, -1), "Malgun-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9.5),
                ("LEADING", (0, 0), (-1, -1), 14),
                ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#f0e7d8")),
                ("BACKGROUND", (1, 0), (1, -1), colors.HexColor("#fffaf0")),
                ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#cfc6b7")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(table)
    story.append(Spacer(1, 7 * mm))
    add_section(story, "1. 문제 정의", idea["problem"], styles)
    add_section(story, "2. 핵심 관점", idea["insight"], styles)
    add_section(story, "3. MVP 구체화", idea["mvp"], styles)
    add_section(story, "4. 구현 방식", idea["engineering"], styles)
    story.append(Paragraph("5. 주요 기능", styles["h2"]))
    story.append(bullet_list(idea["features"], styles["body"]))
    story.append(Paragraph("6. 영상 촬영 구성", styles["h2"]))
    story.append(bullet_list(idea["video"], styles["body"]))
    story.append(Paragraph("7. 검증 지표", styles["h2"]))
    story.append(bullet_list(idea["metrics"], styles["body"]))
    add_section(story, "8. 결과보고서 포인트", idea["report"], styles)
    story.append(Spacer(1, 4 * mm))
    story.append(Paragraph("공통 영상 구조: 문제 장면 → 효율의 역설 설명 → MVP 시연 → 지표 제시 → 작은 제안 결론", styles["small"]))
    doc.build(story)
    return path


def build_all_pdf(contest, ideas, styles):
    path = OUT_DIR / "all-ideas-brief.pdf"
    doc = SimpleDocTemplate(
        str(path),
        pagesize=A4,
        rightMargin=17 * mm,
        leftMargin=17 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
        title="2026 전공 융합 경진대회 아이디어 통합 기획서",
    )
    story = [
        Paragraph("효율이 만든 비효율을 다시 설계하는 4개의 제안", styles["title"]),
        Paragraph(f"{contest['title']} · {contest['schedule']}", styles["subtitle"]),
        Paragraph(contest["frame"], styles["body"]),
        Spacer(1, 8 * mm),
    ]
    for index, idea in enumerate(ideas, 1):
        story.append(Paragraph(f"{index}. {idea['title']} - {idea['mvpName']}", styles["h2"]))
        story.append(Paragraph(idea["oneLine"], styles["body"]))
        story.append(Spacer(1, 2 * mm))
        story.append(bullet_list([idea["problem"], idea["mvp"], idea["report"]], styles["body"]))
        if index != len(ideas):
            story.append(PageBreak())
    doc.build(story)
    return path


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    register_fonts()
    contest, ideas = load_ideas()
    styles = make_styles()
    outputs = [build_pdf(contest, idea, styles) for idea in ideas]
    outputs.append(build_all_pdf(contest, ideas, styles))
    (OUT_DIR / "manifest.json").write_text(
        json.dumps([path.name for path in outputs], ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    for path in outputs:
        print(path)


if __name__ == "__main__":
    main()
