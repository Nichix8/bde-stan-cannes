#!/usr/bin/env python3
"""
Generator for resources/bde-mandate-26-27/olympiades-2a-organisation.xlsx
Clean, functional, formula-driven workbook modeled on LISTA LA NUIT 28/02 & LISTA LA NUIT 2.
Updated with the official Olympiades 2e année programming document:
- Hours: 13h30 - 19h00 (Accueil/brief 13h30, fin impérative 19h00)
- Sequence:
  13h30 - 13h50 : Accueil, brief, échauffement
  13h50 - 14h00 : Relais (1 course à 5 équipes, 2F+2G ordre F-G-F-G, barème 6/4/3/2/1, départage égalités)
  14h00 - 15h15 : Volley (10 matchs poule sur 2 terrains, 2x4min+1+3, finale 15h00 en 2x5min)
  15h15 - 16h30 : Basket [PROVISOIRE] (10 matchs poule sur 2 terrains 5v5/4v4 à confirmer, finale 16h15)
  16h30 - 17h45 : Foot (10 matchs poule 5v5 sur 2 terrains éclairés, finale 17h30)
  17h45 - 18h20 : Tir à la corde (20 duels : 4F+4G, 10 affiches F puis G, 1 pt/duel gagné, pas de finale)
  18h20 - 18h35 : Comptage des points (Table de marque)
  18h35 - 19h00 : Remise des prix (fin impérative 19h00)
- Official point scale:
  Poules (Foot, Basket, Volley): Victoire 3, Nul 1, Défaite 0 (max 12) + Finales (+3 bonus, max 9)
  Relais: 6, 4, 3, 2, 1 (max 6)
  Tir à la corde: 1 pt/duel gagné (max 8)
"""

import os
import zipfile
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape

SOURCE_BDE_XLSX = "resources/bde-mandate-26-27/bde-26-27.xlsx"
OUTPUT_XLSX = "resources/bde-mandate-26-27/olympiades-2a-organisation.xlsx"

CLASSES_2A = ["STS2", "BL2", "MP", "PSI", "ECG2"]
TEAM_BADGE_STYLE = {
    "STS2": 22,
    "BL2": 21,
    "MP": 18,
    "PSI": 19,
    "ECG2": 20,
}
CLASS_LABELS = {
    "STS2": "BTS",
    "BL2": "BL",
    "MP": "MPSI",
    "PSI": "PCSI",
    "ECG2": "ECG",
}


def load_students_2a():
    """Extract the 160 official 2A students (STS2, ECG2, PSI, MP, BL2) from bde-26-27.xlsx."""
    with zipfile.ZipFile(SOURCE_BDE_XLSX, "r") as z:
        wb_xml = ET.fromstring(z.read("xl/workbook.xml"))
        ns = {"ns": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
        sheets = [
            (
                s.attrib.get("name"),
                s.attrib.get(
                    "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
                ),
            )
            for s in wb_xml.findall(".//ns:sheet", ns)
        ]
        strings = []
        if "xl/sharedStrings.xml" in z.namelist():
            ss_xml = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in ss_xml.findall(".//ns:si", ns):
                strings.append("".join(t.text or "" for t in si.findall(".//ns:t", ns)))
        rels_xml = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        rel_map = {r.attrib["Id"]: r.attrib["Target"] for r in rels_xml}

        all_2a = []
        for name, rid in sheets:
            if name not in ["MP", "PSI", "ECG2", "BL2", "STS2"]:
                continue
            target = "xl/" + rel_map[rid].lstrip("/")
            if target.startswith("xl/xl/"):
                target = target[3:]
            sh_xml = ET.fromstring(z.read(target))
            for r in sh_xml.findall(".//ns:row", ns)[1:]:
                row_dict = {}
                for c in r.findall("ns:c", ns):
                    ref = c.attrib.get("r", "")
                    col = "".join(ch for ch in ref if ch.isalpha())
                    t = c.attrib.get("t")
                    v = c.find("ns:v", ns)
                    val = ""
                    if v is not None and v.text is not None:
                        val = (
                            strings[int(v.text)]
                            if t == "s" and int(v.text) < len(strings)
                            else v.text
                        )
                    else:
                        is_elem = c.find(".//ns:t", ns)
                        val = is_elem.text if is_elem is not None else ""
                    row_dict[col] = val
                if row_dict.get("C") and row_dict.get("C") != "Nom":
                    adhere_raw = row_dict.get("E", "Non").strip().lower()
                    all_2a.append(
                        {
                            "classe": name,
                            "nom": row_dict.get("C", "").strip(),
                            "prenom": row_dict.get("D", "").strip(),
                            "adhere": 1 if adhere_raw in ("oui", "1", "true") else 0,
                            "genre": row_dict.get("G", "").strip() or "M",
                        }
                    )
        return all_2a


def col_letter(n):
    res = ""
    while n > 0:
        n, rem = divmod(n - 1, 26)
        res = chr(65 + rem) + res
    return res


class WorkbookBuilder:
    def __init__(self):
        self.sheets = []

    def add_sheet(self, name, rows, col_widths=None, merges=None, tab_color="1E3A8A", freeze_row=0):
        self.sheets.append(
            {
                "name": name,
                "rows": rows,
                "col_widths": col_widths or {},
                "merges": merges or [],
                "tab_color": tab_color,
                "freeze_row": freeze_row,
            }
        )

    def build_styles_xml(self):
        return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="3">
    <numFmt numFmtId="164" formatCode="#,##0.00 &quot;€&quot;"/>
    <numFmt numFmtId="165" formatCode="0.0%"/>
    <numFmt numFmtId="166" formatCode="#,##0"/>
  </numFmts>
  <fonts count="14">
    <font><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="13"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><i/><sz val="10"/><color rgb="FFE2E8F0"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF92400E"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF1E3A8A"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF065F46"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF9F1239"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF1E40AF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF9D174D"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF1E293B"/><name val="Calibri"/></font>
    <font><sz val="10"/><color rgb="FF334155"/><name val="Calibri"/></font>
  </fonts>
  <fills count="15">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1E3A8A"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1D4ED8"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1E293B"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFFFFF"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE0E7FF"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD1FAE5"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFE4E6"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDBEAFE"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFCE7F3"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>
  </fills>
  <borders count="3">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FF94A3B8"/></left>
      <right style="thin"><color rgb="FF94A3B8"/></right>
      <top style="medium"><color rgb="FF1E3A8A"/></top>
      <bottom style="double"><color rgb="FF1E3A8A"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="24">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1"/>
    </xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1"/>
    </xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1"/>
    </xf>
    <xf numFmtId="0" fontId="4" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="166" fontId="5" fillId="6" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="6" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="166" fontId="7" fillId="8" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="7" fillId="8" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="8" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="9" fillId="10" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="164" fontId="0" fillId="6" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
    <xf numFmtId="164" fontId="7" fillId="8" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
    <xf numFmtId="165" fontId="5" fillId="6" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="10" fillId="12" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="8" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="6" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="11" fillId="13" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="12" fillId="14" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="164" fontId="6" fillId="7" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
  </cellXfs>
</styleSheet>"""

    def build_sheet_xml(self, sheet):
        lines = [
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">',
            f'  <sheetPr><tabColor rgb="FF{sheet["tab_color"]}"/></sheetPr>',
        ]

        if sheet["freeze_row"] > 0:
            r_split = sheet["freeze_row"]
            lines.append(
                f'  <sheetViews><sheetView workbookViewId="0">'
                f'<pane ySplit="{r_split}" topLeftCell="A{r_split + 1}" activePane="bottomLeft" state="frozen"/>'
                f"</sheetView></sheetViews>"
            )
        else:
            lines.append('  <sheetViews><sheetView workbookViewId="0"/></sheetViews>')

        lines.append('  <sheetFormatPr defaultRowHeight="20"/>')

        if sheet["col_widths"]:
            lines.append("  <cols>")
            for col_idx, width in sorted(sheet["col_widths"].items()):
                lines.append(
                    f'    <col min="{col_idx}" max="{col_idx}" width="{width}" customWidth="1"/>'
                )
            lines.append("  </cols>")

        lines.append("  <sheetData>")
        for r_idx, row_obj in enumerate(sheet["rows"], start=1):
            if isinstance(row_obj, dict):
                cells = row_obj.get("cells", [])
                ht = row_obj.get("height", 20)
            else:
                cells = row_obj
                ht = 20
            lines.append(f'    <row r="{r_idx}" ht="{ht}" customHeight="1">')
            for c_idx, cell in enumerate(cells, start=1):
                if cell is None:
                    continue
                ref = f"{col_letter(c_idx)}{r_idx}"
                if isinstance(cell, tuple):
                    val, style = cell[0], cell[1]
                    formula = cell[2] if len(cell) > 2 else None
                elif isinstance(cell, dict):
                    val = cell.get("v")
                    style = cell.get("s", 5)
                    formula = cell.get("f")
                else:
                    val = cell
                    style = 5
                    formula = None

                if formula is not None:
                    f_esc = escape(str(formula))
                    if isinstance(val, (int, float)) and not isinstance(val, bool):
                        lines.append(
                            f'      <c r="{ref}" s="{style}"><f>{f_esc}</f><v>{val}</v></c>'
                        )
                    elif val is not None and val != "":
                        v_esc = escape(str(val))
                        lines.append(
                            f'      <c r="{ref}" t="str" s="{style}"><f>{f_esc}</f><v>{v_esc}</v></c>'
                        )
                    else:
                        lines.append(f'      <c r="{ref}" s="{style}"><f>{f_esc}</f></c>')
                elif isinstance(val, (int, float)) and not isinstance(val, bool):
                    lines.append(f'      <c r="{ref}" s="{style}"><v>{val}</v></c>')
                elif val is None or val == "":
                    lines.append(f'      <c r="{ref}" s="{style}"/>')
                else:
                    v_esc = escape(str(val))
                    lines.append(
                        f'      <c r="{ref}" t="inlineStr" s="{style}"><is><t xml:space="preserve">{v_esc}</t></is></c>'
                    )
            lines.append("    </row>")
        lines.append("  </sheetData>")

        if sheet["merges"]:
            lines.append(f'  <mergeCells count="{len(sheet["merges"])}">')
            for m in sheet["merges"]:
                lines.append(f'    <mergeCell ref="{m}"/>')
            lines.append("  </mergeCells>")

        lines.append("</worksheet>")
        return "\n".join(lines)

    def save(self, filepath):
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        with zipfile.ZipFile(filepath, "w", zipfile.ZIP_DEFLATED) as z:
            ct_lines = [
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
                '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
                '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
                '  <Default Extension="xml" ContentType="application/xml"/>',
                '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
                '  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>',
            ]
            for i in range(1, len(self.sheets) + 1):
                ct_lines.append(
                    f'  <Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
                )
            ct_lines.append("</Types>")
            z.writestr("[Content_Types].xml", "\n".join(ct_lines))

            rels_root = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>"""
            z.writestr("_rels/.rels", rels_root)

            wb_lines = [
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
                '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
                'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">',
                '  <calcPr calcId="191029" fullCalcOnLoad="1"/>',
                "  <sheets>",
            ]
            for i, sh in enumerate(self.sheets, start=1):
                wb_lines.append(
                    f'    <sheet name="{escape(sh["name"])}" sheetId="{i}" r:id="rId{i}"/>'
                )
            wb_lines.append("  </sheets>")
            wb_lines.append("</workbook>")
            z.writestr("xl/workbook.xml", "\n".join(wb_lines))

            wb_rels = [
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
                '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
            ]
            for i in range(1, len(self.sheets) + 1):
                wb_rels.append(
                    f'  <Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>'
                )
            wb_rels.append(
                f'  <Relationship Id="rId{len(self.sheets) + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            )
            wb_rels.append("</Relationships>")
            z.writestr("xl/_rels/workbook.xml.rels", "\n".join(wb_rels))

            z.writestr("xl/styles.xml", self.build_styles_xml())

            for i, sh in enumerate(self.sheets, start=1):
                z.writestr(f"xl/worksheets/sheet{i}.xml", self.build_sheet_xml(sh))


# ==============================================================================
# SHEET 1: RESULTADOS (Executive Dashboard & Live KPIs — like Lista La Nuit 2)
# ==============================================================================
def build_sheet_resultados():
    rows = []
    merges = ["A1:L1", "A2:L2", "A4:L4", "A13:F13", "H13:L13", "A23:F23", "H23:L23"]

    rows.append(
        {
            "height": 28,
            "cells": [("OLYMPIADES 2A — RESULTADOS & STATS EN DIRECT (13h30 – 19h00)", 1)] + [("", 1)] * 11,
        }
    )
    rows.append(
        {
            "height": 20,
            "cells": [
                (
                    "Accueil 13h30 • Relais 13h50 (6/4/3/2/1, départage) • Volley 14h00 (2 terrains) • Basket* 15h15 (2 terrains provisoire) • Foot 16h30 (2 terrains éclairés) • Tir à la corde 17h45 (20 duels, 1 pt/duel) • Comptage 18h20 • Remise 18h35–19h00",
                    2,
                )
            ]
            + [("", 2)] * 11,
        }
    )
    rows.append([])

    # Section 1: Classement Général des 5 Classes (Row 4 header, Row 5 table cols, Rows 6-10 classes, Row 11 Total)
    rows.append(
        {
            "height": 22,
            "cells": [("1. CLASSEMENT GÉNÉRAL & POINTS PAR ÉPREUVE (AUTO-CALCULÉ DEPUIS CALCULOS)", 3)]
            + [("", 3)] * 11,
        }
    )
    rows.append(
        {
            "height": 26,
            "cells": [
                ("Filière", 4),
                ("Effectif 2A", 4),
                ("Présents 13h30", 4),
                ("% Présence", 4),
                ("Pts Relais (13h50)", 4),
                ("Pts Volley (14h00)", 4),
                ("Pts Basket* (15h15)", 4),
                ("Pts Foot (16h30)", 4),
                ("Pts Corde (17h45)", 4),
                ("Finales (+3 bonus)", 4),
                ("TOTAL POINTS", 4),
                ("RANG", 4),
            ],
        }
    )

    for idx, cls in enumerate(CLASSES_2A):
        calc_r = 5 + idx
        b_style = TEAM_BADGE_STYLE[cls]
        lbl = f"{CLASS_LABELS[cls]} ({cls})"
        rows.append(
            {
                "height": 22,
                "cells": [
                    (lbl, b_style),
                    (0, 7, f"Calculos!B{calc_r}"),
                    (0, 7, f"Calculos!F{calc_r}"),
                    (0.0, 15, f"Calculos!G{calc_r}"),
                    (0, 7, f"Calculos!K{calc_r}"),  # Relais
                    (0, 7, f"Calculos!L{calc_r}"),  # Volley
                    (0, 7, f"Calculos!M{calc_r}"),  # Basket
                    (0, 7, f"Calculos!N{calc_r}"),  # Foot
                    (0, 7, f"Calculos!O{calc_r}"),  # Corde
                    (0, 7, f"Calculos!P{calc_r}"),  # Bonus Finales (+3)
                    (0, 9, f"Calculos!Q{calc_r}"),  # TOTAL
                    (1, 11, f"Calculos!R{calc_r}"), # RANG
                ],
            }
        )

    # Row 11: Total
    rows.append(
        {
            "height": 24,
            "cells": [
                ("TOTAL PROMO 2A", 10),
                (160, 9, "SUM(B6:B10)"),
                (0, 9, "SUM(C6:C10)"),
                (0.0, 15, "IF(B11>0,C11/B11,0)"),
                (0, 9, "SUM(E6:E10)"),
                (0, 9, "SUM(F6:F10)"),
                (0, 9, "SUM(G6:G10)"),
                (0, 9, "SUM(H6:H10)"),
                (0, 9, "SUM(I6:I10)"),
                (0, 9, "SUM(J6:J10)"),
                (0, 9, "SUM(K6:K10)"),
                ("-", 9),
            ],
        }
    )

    rows.append([])

    # Row 13: Left = Control de Asistencia & Adhérents | Right = Suivi des Matchs & Épreuves
    rows.append(
        {
            "height": 22,
            "cells": [
                ("2. CONTRÔLE DE PRÉSENCE & ADHÉRENTS (2A)", 3),
                ("", 3),
                ("", 3),
                ("", 3),
                ("", 3),
                ("", 3),
                None,
                ("3. SUIVI DES MATCHS & ÉPREUVES", 3),
                ("", 3),
                ("", 3),
                ("", 3),
                ("", 3),
            ],
        }
    )

    rows.append(
        {
            "height": 24,
            "cells": [
                ("Indicateur", 4),
                ("Inscrit Roster", 4),
                ("Présents Jour J", 4),
                ("Absents / Restants", 4),
                ("% Check-in", 4),
                ("% du Présent", 4),
                None,
                ("Discipline", 4),
                ("Format & Horaire", 4),
                ("Prévus", 4),
                ("Joués", 4),
                ("Restants", 4),
            ],
        }
    )

    left_stats = [
        (
            "Total Élèves 2A",
            "Calculos!B10",
            "Calculos!F10",
            "B15-C15",
            "IF(B15>0,C15/B15,0)",
            "IF(C$15>0,C15/C$15,0)",
        ),
        (
            "Filles (F)",
            "Calculos!D10",
            "Calculos!H10",
            "B16-C16",
            "IF(B16>0,C16/B16,0)",
            "IF(C$15>0,C16/C$15,0)",
        ),
        (
            "Garçons (M)",
            "Calculos!E10",
            "Calculos!I10",
            "B17-C17",
            "IF(B17>0,C17/B17,0)",
            "IF(C$15>0,C17/C$15,0)",
        ),
        (
            "Adhérents BDE",
            "Calculos!C10",
            "Calculos!J10",
            "B18-C18",
            "IF(B18>0,C18/B18,0)",
            "IF(C$15>0,C18/C$15,0)",
        ),
        (
            "Non-Adhérents BDE",
            "B15-B18",
            "C15-C18",
            "B19-C19",
            "IF(B19>0,C19/B19,0)",
            "IF(C$15>0,C19/C$15,0)",
        ),
    ]

    right_sports = [
        ("Relais (2F+2G)", "1 course · 13h50", 5, "COUNT(Partidos_y_Puntos!I76:I80)", "J15-K15"),
        ("Volley", "2 terrains · 14h00", 11, "SUM(Partidos_y_Puntos!L6:L16)", "J16-K16"),
        ("Basket (provisoire)", "2 terrains · 15h15", 11, "SUM(Partidos_y_Puntos!L21:L31)", "J17-K17"),
        ("Foot (5v5)", "2 terrains écl. · 16h30", 11, "SUM(Partidos_y_Puntos!L36:L46)", "J18-K18"),
        ("Tir à la corde", "20 duels (4F+4G) · 17h45", 20, "SUM(Partidos_y_Puntos!L51:L70)", "J19-K19"),
    ]

    for i in range(5):
        l_label, f_ins, f_pres, f_abs, f_pct, f_share = left_stats[i]
        r_sport, r_fmt, r_prev, f_played, f_rem = right_sports[i]
        rows.append(
            {
                "height": 21,
                "cells": [
                    (l_label, 5),
                    (0, 7, f_ins),
                    (0, 7, f_pres),
                    (0, 6, f_abs),
                    (0.0, 15, f_pct),
                    (0.0, 15, f_share),
                    None,
                    (r_sport, 5),
                    (r_fmt, 6),
                    (r_prev, 7),
                    (0, 7, f_played),
                    (r_prev, 6, f_rem),
                ],
            }
        )

    # Row 20: Totals for Right side
    rows.append(
        {
            "height": 23,
            "cells": [
                ("Règle mixité", 10),
                ("Miroir F / F-G-F-G", 9),
                ("Conformité :", 10),
                (0, 9, "SUM(Partidos_y_Puntos!H6:I16,Partidos_y_Puntos!H21:I31,Partidos_y_Puntos!H36:I46,Partidos_y_Puntos!H51:I70,Partidos_y_Puntos!H76:H80)"),
                ("validations", 10),
                ("", 9),
                None,
                ("TOTAL ÉPREUVES", 10),
                ("-", 9),
                (58, 9, "SUM(J15:J19)"),
                (0, 9, "SUM(K15:K19)"),
                (58, 9, "SUM(L15:L19)"),
            ],
        }
    )

    rows.append([])
    rows.append([])

    # Row 23: Budget Summary & Staff Coverage
    rows.append(
        {
            "height": 22,
            "cells": [
                ("4. SYNTHÈSE PRESUPUESTO & RAVITAILLEMENT", 3),
                ("", 3),
                ("", 3),
                ("", 3),
                ("", 3),
                ("", 3),
                None,
                ("5. BÉNÉVOLES & ARBITRES (MIN. 4 DONT 2 ARBITRES)", 3),
                ("", 3),
                ("", 3),
                ("", 3),
                ("", 3),
            ],
        }
    )
    rows.append(
        {
            "height": 24,
            "cells": [
                ("Poste Budgétaire", 4),
                ("Estimé (€)", 4),
                ("Réel (€)", 4),
                ("Payé (€)", 4),
                ("Reste à payer (€)", 4),
                ("Écart (€)", 4),
                None,
                ("Rôle", 4),
                ("Cible", 4),
                ("Inscrits", 4),
                ("Présents (1/0)", 4),
                ("Manquants", 4),
            ],
        }
    )

    budget_cats = [
        "Goûter Clôture 19h & Ravitaillement",
        "Boissons & Eau",
        "Pancartes & Signalétique",
        "Matériel Sportif & Secours",
    ]
    staff_stations = [
        ("Arbitres de volley (14h00–15h15)", 6),
        ("Arbitres de basket (15h15–16h30)", 7),
        ("Arbitres de foot (16h30–17h45)", 8),
        ("Juge tir à la corde (17h45–18h20)", 9),
        ("Maître du temps (Sacha · journée)", 10),
        ("Table de marque (toute la journée)", 11),
    ]

    for i in range(6):
        r_idx = 25 + i
        st_name, st_row = staff_stations[i]
        if i < 4:
            cat = budget_cats[i]
            left_cells = [
                (cat, 5),
                (0.0, 13, f'SUMIF(Presupuesto!B$6:B$20,"{cat}",Presupuesto!E$6:E$20)'),
                (0.0, 13, f'SUMIF(Presupuesto!B$6:B$20,"{cat}",Presupuesto!F$6:F$20)'),
                (0.0, 13, f'SUMIFS(Presupuesto!F$6:F$20,Presupuesto!B$6:B$20,"{cat}",Presupuesto!G$6:G$20,1)'),
                (0.0, 13, f'SUMIFS(Presupuesto!F$6:F$20,Presupuesto!B$6:B$20,"{cat}",Presupuesto!G$6:G$20,0)'),
                (0.0, 13, f"C{r_idx}-B{r_idx}"),
            ]
        elif i == 4:
            left_cells = [
                ("TOTAL PRESUPUESTO", 10),
                (0.0, 14, "SUM(B25:B28)"),
                (0.0, 14, "SUM(C25:C28)"),
                (0.0, 14, "SUM(D25:D28)"),
                (0.0, 14, "SUM(E25:E28)"),
                (0.0, 14, "SUM(F25:F28)"),
            ]
        else:
            left_cells = [None] * 6

        right_cells = [
            (st_name, 5),
            (0, 7, f"Benevoles_Staff!K{st_row}"),
            (0, 7, f"Benevoles_Staff!L{st_row}"),
            (0, 7, f"Benevoles_Staff!M{st_row}"),
            (0, 6, f"Benevoles_Staff!N{st_row}"),
        ]
        rows.append({"height": 21, "cells": left_cells + [None] + right_cells})

    # Row 31: Staff Total row
    rows.append(
        {
            "height": 23,
            "cells": [
                None,
                None,
                None,
                None,
                None,
                None,
                None,
                ("TOTAL BÉNÉVOLES / STAFF", 10),
                (9, 9, "SUM(I25:I30)"),
                (0, 9, "SUM(J25:J30)"),
                (0, 9, "SUM(K25:K30)"),
                (9, 9, "SUM(L25:L30)"),
            ],
        }
    )

    col_widths = {
        1: 24,
        2: 14,
        3: 14,
        4: 15,
        5: 17,
        6: 17,
        7: 18,
        8: 26,
        9: 16,
        10: 17,
        11: 15,
        12: 12,
    }
    return rows, col_widths, merges


# ==============================================================================
# SHEET 2: PARTIDOS_Y_PUNTOS (Exact Programming Schedule & Pairings)
# ==============================================================================
def build_sheet_partidos():
    rows = []
    merges = [
        "A1:W1",
        "A2:W2",
        "A4:L4",
        "N4:W4",
        "A19:L19",
        "N19:W19",
        "A34:L34",
        "N34:W34",
        "A49:L49",
        "N49:W49",
        "A74:K74",
    ]

    rows.append(
        {
            "height": 28,
            "cells": [
                (
                    "PARTIDOS Y PUNTOS — SAISIE DES SCORES EN DIRECT (CELLULES JAUNES = À REMPLIR)",
                    1,
                )
            ]
            + [("", 1)] * 22,
        }
    )
    rows.append(
        {
            "height": 20,
            "cells": [
                (
                    "Poules (Volley, Basket, Foot) : 3 / 1 / 0 pts · Finales : +3 bonus · Tir à la corde : 1 pt / duel gagné (20 duels, pas de finale) · Relais 13h50 : 6 / 4 / 3 / 2 / 1 pts",
                    2,
                )
            ]
            + [("", 2)] * 22,
        }
    )
    rows.append([])

    volley_matches = [
        ("14h00 · T1", "STS2", "PSI", "ECG2"),
        ("14h00 · T2", "BL2", "MP", "ECG2"),
        ("14h12 · T1", "STS2", "BL2", "PSI"),
        ("14h12 · T2", "MP", "ECG2", "PSI"),
        ("14h24 · T1", "STS2", "ECG2", "MP"),
        ("14h24 · T2", "BL2", "PSI", "MP"),
        ("14h36 · T1", "STS2", "MP", "BL2"),
        ("14h36 · T2", "PSI", "ECG2", "BL2"),
        ("14h48 · T1", "BL2", "ECG2", "STS2"),
        ("14h48 · T2", "MP", "PSI", "STS2"),
    ]

    basket_matches = [
        ("15h15 · 5v5", "ECG2", "STS2", "MP"),
        ("15h15 · 4v4", "BL2", "PSI", "MP"),
        ("15h27 · 5v5", "STS2", "BL2", "PSI"),
        ("15h27 · 4v4", "MP", "ECG2", "PSI"),
        ("15h39 · 5v5", "BL2", "MP", "ECG2"),
        ("15h39 · 4v4", "STS2", "PSI", "ECG2"),
        ("15h51 · 5v5", "MP", "PSI", "STS2"),
        ("15h51 · 4v4", "BL2", "ECG2", "STS2"),
        ("16h03 · 5v5", "PSI", "ECG2", "BL2"),
        ("16h03 · 4v4", "STS2", "MP", "BL2"),
    ]

    foot_matches = [
        ("16h30 · T1", "BL2", "ECG2", "STS2"),
        ("16h30 · T2", "MP", "PSI", "STS2"),
        ("16h42 · T1", "STS2", "MP", "BL2"),
        ("16h42 · T2", "PSI", "ECG2", "BL2"),
        ("16h54 · T1", "STS2", "ECG2", "MP"),
        ("16h54 · T2", "BL2", "PSI", "MP"),
        ("17h06 · T1", "STS2", "BL2", "PSI"),
        ("17h06 · T2", "MP", "ECG2", "PSI"),
        ("17h18 · T1", "STS2", "PSI", "ECG2"),
        ("17h18 · T2", "BL2", "MP", "ECG2"),
    ]

    corde_affiches = [
        ("STS2", "BL2"),
        ("MP", "PSI"),
        ("ECG2", "STS2"),
        ("BL2", "MP"),
        ("PSI", "ECG2"),
        ("STS2", "MP"),
        ("BL2", "PSI"),
        ("MP", "ECG2"),
        ("STS2", "PSI"),
        ("ECG2", "BL2"),
    ]
    corde_duels = []
    for idx, (ea, eb) in enumerate(corde_affiches, start=1):
        corde_duels.append((f"#{idx} · Filles", ea, eb, None))
        corde_duels.append((f"#{idx} · Garçons", ea, eb, None))

    blocks = [
        (
            "1. VOLLEY — 10 MATCHS SUR 2 TERRAINS (2×4 MIN + 1 + 3) + FINALE 15h00 (2×5 MIN) • 14h00 – 15h15",
            "CLASSEMENT POULE VOLLEY (AUTO)",
            "VOL",
            volley_matches,
            "15h00 · T1",
            6,
            False,
        ),
        (
            "2. BASKET [PROVISOIRE] — 2 TERRAINS (5v5 & 4v4 À CONFIRMER) + FINALE 16h15 (5v5) • 15h15 – 16h30",
            "CLASSEMENT POULE BASKET (AUTO)",
            "BSK",
            basket_matches,
            "16h15 · 5v5",
            21,
            False,
        ),
        (
            "3. FOOT (5v5) — 10 MATCHS SUR 2 TERRAINS ÉCLAIRÉS (2×4 MIN) + FINALE 17h30 (2×5 MIN) • 16h30 – 17h45",
            "CLASSEMENT POULE FOOT (AUTO)",
            "FOOT",
            foot_matches,
            "17h30 · T1",
            36,
            False,
        ),
        (
            "4. TIR À LA CORDE — 20 DUELS (4F + 4G, FILLES PUIS GARÇONS) • 1 PT / DUEL GAGNÉ (PAS DE FINALE) • 17h45 – 18h20",
            "CLASSEMENT TIR À LA CORDE (1 PT/DUEL)",
            "TC",
            corde_duels,
            None,
            51,
            True,
        ),
    ]

    for title_left, title_right, prefix, match_list, fin_time, start_r, is_corde in blocks:
        rows.append(
            {
                "height": 22,
                "cells": [(title_left, 3)]
                + [("", 3)] * 11
                + [None]
                + [(title_right, 3)]
                + [("", 3)] * 9,
            }
        )
        rows.append(
            {
                "height": 25,
                "cells": [
                    ("Match", 4),
                    ("Horaire / Terrain", 4),
                    ("Équipe A", 4),
                    ("Équipe B", 4),
                    ("Repos", 4),
                    ("Score A", 4),
                    ("Score B", 4),
                    ("Mixité A", 4),
                    ("Mixité B", 4),
                    ("Pts A (1/0)" if is_corde else "Pts A (3/1/0)", 4),
                    ("Pts B (1/0)" if is_corde else "Pts B (3/1/0)", 4),
                    ("Joué (1/0)", 4),
                    None,
                    ("Filière", 4),
                    ("MJ", 4),
                    ("G (1pt)" if is_corde else "G (3pts)", 4),
                    ("N (0pt)" if is_corde else "N (1pt)", 4),
                    ("P (0pt)", 4),
                    ("Pour", 4),
                    ("Contre", 4),
                    ("Diff", 4),
                    ("POINTS", 4),
                    ("RANG", 4),
                ],
            }
        )

        n_matches = len(match_list)
        end_r = start_r + n_matches - 1
        for m_idx, (slot_lbl, eq_a, eq_b, resting) in enumerate(match_list):
            r = start_r + m_idx
            if is_corde:
                pts_a_f = f"IF(L{r}=1,IF(F{r}>G{r},1,0),0)"
                pts_b_f = f"IF(L{r}=1,IF(G{r}>F{r},1,0),0)"
            else:
                pts_a_f = f"IF(L{r}=1,IF(F{r}>G{r},3,IF(F{r}=G{r},1,0)),0)"
                pts_b_f = f"IF(L{r}=1,IF(G{r}>F{r},3,IF(F{r}=G{r},1,0)),0)"

            left_match = [
                (f"{prefix}-{m_idx + 1:02d}", 6),
                (slot_lbl, 6),
                (f"{CLASS_LABELS[eq_a]}", TEAM_BADGE_STYLE[eq_a]),
                (f"{CLASS_LABELS[eq_b]}", TEAM_BADGE_STYLE[eq_b]),
                (f"{CLASS_LABELS[resting]}" if resting else "-", 6),
                (None, 8),  # Score A (blank yellow input)
                (None, 8),  # Score B (blank yellow input)
                (None, 8),  # Mixite A
                (None, 8),  # Mixite B
                (0, 7, pts_a_f),
                (0, 7, pts_b_f),
                (0, 6, f"IF(AND(ISNUMBER(F{r}),ISNUMBER(G{r})),1,0)"),
            ]

            if m_idx < 5:
                cls = CLASSES_2A[m_idx]
                c_lbl = CLASS_LABELS[cls]
                c_ref = f'"{c_lbl}"'
                s_end = start_r + 4
                win_val = 1 if is_corde else 3
                if is_corde:
                    draw_f = f"COUNTIFS($C${start_r}:$C${end_r},{c_ref},$F${start_r}:$F${end_r},\"=\",$L${start_r}:$L${end_r},1)*0"
                    loss_f = f"COUNTIFS($C${start_r}:$C${end_r},{c_ref},$J${start_r}:$J${end_r},0,$L${start_r}:$L${end_r},1)+COUNTIFS($D${start_r}:$D${end_r},{c_ref},$K${start_r}:$K${end_r},0,$L${start_r}:$L${end_r},1)"
                    pts_total_f = f"P{r}*1"
                else:
                    draw_f = f"COUNTIFS($C${start_r}:$C${end_r},{c_ref},$J${start_r}:$J${end_r},1,$L${start_r}:$L${end_r},1)+COUNTIFS($D${start_r}:$D${end_r},{c_ref},$K${start_r}:$K${end_r},1,$L${start_r}:$L${end_r},1)"
                    loss_f = f"COUNTIFS($C${start_r}:$C${end_r},{c_ref},$J${start_r}:$J${end_r},0,$L${start_r}:$L${end_r},1)+COUNTIFS($D${start_r}:$D${end_r},{c_ref},$K${start_r}:$K${end_r},0,$L${start_r}:$L${end_r},1)"
                    pts_total_f = f"P{r}*3+Q{r}*1"

                right_standings = [
                    (f"{c_lbl} ({cls})", TEAM_BADGE_STYLE[cls]),
                    (
                        0,
                        7,
                        f"COUNTIFS($C${start_r}:$C${end_r},{c_ref},$L${start_r}:$L${end_r},1)+COUNTIFS($D${start_r}:$D${end_r},{c_ref},$L${start_r}:$L${end_r},1)",
                    ),
                    (
                        0,
                        7,
                        f"COUNTIFS($C${start_r}:$C${end_r},{c_ref},$J${start_r}:$J${end_r},{win_val},$L${start_r}:$L${end_r},1)+COUNTIFS($D${start_r}:$D${end_r},{c_ref},$K${start_r}:$K${end_r},{win_val},$L${start_r}:$L${end_r},1)",
                    ),
                    (0, 7, draw_f),
                    (0, 7, loss_f),
                    (
                        0,
                        7,
                        f"SUMIF($C${start_r}:$C${end_r},{c_ref},$F${start_r}:$F${end_r})+SUMIF($D${start_r}:$D${end_r},{c_ref},$G${start_r}:$G${end_r})",
                    ),
                    (
                        0,
                        7,
                        f"SUMIF($C${start_r}:$C${end_r},{c_ref},$G${start_r}:$G${end_r})+SUMIF($D${start_r}:$D${end_r},{c_ref},$F${start_r}:$F${end_r})",
                    ),
                    (0, 7, f"S{r}-T{r}"),
                    (0, 9, pts_total_f),
                    (1, 11, f"RANK(V{r},$V${start_r}:$V${s_end})"),
                ]
            elif m_idx == 5:
                s_end = start_r + 4
                right_standings = [
                    ("TOTAL", 10),
                    (0, 9, f"SUM(O{start_r}:O{s_end})/2"),
                    (0, 9, f"SUM(P{start_r}:P{s_end})"),
                    (0, 9, f"SUM(Q{start_r}:Q{s_end})"),
                    (0, 9, f"SUM(R{start_r}:R{s_end})"),
                    (0, 9, f"SUM(S{start_r}:S{s_end})"),
                    (0, 9, f"SUM(T{start_r}:T{s_end})"),
                    (0, 9, f"SUM(U{start_r}:U{s_end})"),
                    (0, 9, f"SUM(V{start_r}:V{s_end})"),
                    ("-", 9),
                ]
            else:
                right_standings = [None] * 10

            rows.append({"height": 20, "cells": left_match + [None] + right_standings})

        if fin_time is not None:
            fin_r = end_r + 1
            left_final = [
                (f"{prefix}-FINAL", 6),
                (fin_time, 6),
                (None, 8),  # Saisir filière 1er (ex: BTS, BL, MPSI, PCSI, ECG)
                (None, 8),  # Saisir filière 2e
                ("-", 6),
                (None, 8),
                (None, 8),
                (None, 8),
                (None, 8),
                (0, 7, f"IF(L{fin_r}=1,IF(F{fin_r}>G{fin_r},3,0),0)"),
                (0, 7, f"IF(L{fin_r}=1,IF(G{fin_r}>F{fin_r},3,0),0)"),
                (0, 6, f"IF(AND(ISNUMBER(F{fin_r}),ISNUMBER(G{fin_r})),1,0)"),
            ]
            rows.append({"height": 22, "cells": left_final + [None] + [None] * 10})
            last_data_r = fin_r
            tot_lbl = "10 + Finale"
        else:
            last_data_r = end_r
            tot_lbl = f"{n_matches} duels"

        rows.append(
            {
                "height": 22,
                "cells": [
                    ("TOTAL", 10),
                    (tot_lbl, 9),
                    ("-", 9),
                    ("-", 9),
                    ("-", 9),
                    (0, 9, f"SUM(F{start_r}:F{last_data_r})"),
                    (0, 9, f"SUM(G{start_r}:G{last_data_r})"),
                    (0, 9, f"SUM(H{start_r}:H{last_data_r})"),
                    (0, 9, f"SUM(I{start_r}:I{last_data_r})"),
                    (0, 9, f"SUM(J{start_r}:J{last_data_r})"),
                    (0, 9, f"SUM(K{start_r}:K{last_data_r})"),
                    (0, 9, f"SUM(L{start_r}:L{last_data_r})"),
                ],
            }
        )
        rows.append([])

    rows.append([])

    # Block 5: RELAIS (13h50 · 1 course à 5 équipes · 2F + 2G ordre F-G-F-G · 6/4/3/2/1 pts)
    rows.append(
        {
            "height": 22,
            "cells": [
                (
                    "5. RELAIS (OUVRE LA JOURNÉE À 13h50) — 1 COURSE À 5 ÉQUIPES • ORDRE : FILLE, GARÇON, FILLE, GARÇON • BARÈME 6/4/3/2/1",
                    3,
                )
            ]
            + [("", 3)] * 10,
        }
    )
    rows.append(
        {
            "height": 25,
            "cells": [
                ("Course", 4),
                ("Couloir", 4),
                ("Équipe / Filière", 4),
                ("Relayeuse 1 (F)", 4),
                ("Relayeur 2 (G)", 4),
                ("Relayeuse 3 (F)", 4),
                ("Relayeur 4 (G)", 4),
                ("Ordre F-G-F-G (1/0)", 4),
                ("Temps Chrono (sec)", 4),
                ("Rang Relais", 4),
                ("Points Relais (6/4/3/2/1)", 4),
            ],
        }
    )

    for idx, cls in enumerate(CLASSES_2A):
        r = 76 + idx
        rows.append(
            {
                "height": 21,
                "cells": [
                    ("13h50", 6),
                    (f"Couloir {idx + 1}", 6),
                    (f"{CLASS_LABELS[cls]} ({cls})", TEAM_BADGE_STYLE[cls]),
                    (None, 8),  # Relayeuse 1 (F)
                    (None, 8),  # Relayeur 2 (G)
                    (None, 8),  # Relayeuse 3 (F)
                    (None, 8),  # Relayeur 4 (G)
                    (None, 8),  # Ordre F-G-F-G
                    (None, 8),  # Temps sec
                    (0, 7, f"IF(ISNUMBER(I{r}),RANK(I{r},$I$76:$I$80,1),0)"),
                    (0, 9, f"IF(J{r}=1,6,IF(J{r}=2,4,IF(J{r}=3,3,IF(J{r}=4,2,IF(J{r}=5,1,0)))))"),
                ],
            }
        )

    rows.append(
        {
            "height": 22,
            "cells": [
                ("TOTAL", 10),
                ("1 course", 9),
                ("5 filières", 9),
                ("-", 9),
                ("-", 9),
                ("-", 9),
                ("-", 9),
                (0, 9, "SUM(H76:H80)"),
                (0, 9, "MIN(I76:I80)"),
                ("-", 9),
                (0, 9, "SUM(K76:K80)"),
            ],
        }
    )

    col_widths = {
        1: 12,
        2: 14,
        3: 11,
        4: 11,
        5: 9,
        6: 9,
        7: 9,
        8: 12,
        9: 12,
        10: 12,
        11: 12,
        12: 10,
        13: 3,
        14: 12,
        15: 7,
        16: 9,
        17: 9,
        18: 9,
        19: 8,
        20: 8,
        21: 8,
        22: 10,
        23: 8,
    }
    return rows, col_widths, merges


# ==============================================================================
# SHEET 3: CONTROL_ASISTENCIA (160 2A Students, Blank 1/0 Check-In like La Nuit 2)
# ==============================================================================
def build_sheet_asistencia(students_2a):
    rows = []
    merges = ["A1:J1", "A2:J2"]

    rows.append(
        {
            "height": 28,
            "cells": [
                (
                    "CONTROL DE ASISTENCIA 2A — POINTAGE 13h30 & AFFECTATION ÉPREUVES (160 ÉLÈVES)",
                    1,
                )
            ]
            + [("", 1)] * 9,
        }
    )
    rows.append(
        {
            "height": 20,
            "cells": [
                (
                    "Colonne G : Mettre 1 si présent à l'accueil à 13h30 (laisser vide ou 0 si absent). Calculos et Resultados se mettent à jour automatiquement.",
                    2,
                )
            ]
            + [("", 2)] * 9,
        }
    )
    rows.append(
        {
            "height": 24,
            "cells": [
                ("TOTAL 2A :", 10),
                (len(students_2a), 9, "COUNTA(C5:C164)"),
                ("ADHÉRENTS BDE :", 10),
                (sum(s["adhere"] for s in students_2a), 9, "SUM(F5:F164)"),
                ("PRÉSENTS JOUR J :", 10),
                (0, 9, "SUM(G5:G164)"),
                ("% PRÉSENCE :", 10),
                (0.0, 15, "IF(B3>0,F3/B3,0)"),
                ("RESTANTS :", 10),
                (len(students_2a), 9, "B3-F3"),
            ],
        }
    )
    rows.append(
        {
            "height": 25,
            "cells": [
                ("#", 4),
                ("Classe", 4),
                ("Nom", 4),
                ("Prénom", 4),
                ("Genre (F/M)", 4),
                ("Adhérent BDE (1/0)", 4),
                ("Asistencia 13h30 (1/0)", 4),
                ("Sport co (Volley / Basket / Foot)", 4),
                ("Épreuve (Relais / Tir à la corde)", 4),
                ("Note", 4),
            ],
        }
    )

    for idx, st in enumerate(students_2a, start=1):
        cls = st["classe"]
        zebra_l = 16 if idx % 2 == 0 else 5
        zebra_c = 17 if idx % 2 == 0 else 6
        rows.append(
            {
                "height": 19,
                "cells": [
                    (idx, zebra_c),
                    (cls, TEAM_BADGE_STYLE[cls]),
                    (st["nom"], zebra_l),
                    (st["prenom"], zebra_l),
                    (st["genre"], zebra_c),
                    (st["adhere"], zebra_c),
                    (None, 8),  # Blank 1/0 input for check-in!
                    (None, 8),  # Blank sport assignment
                    (None, 8),  # Blank secondary sport
                    (None, zebra_l),
                ],
            }
        )

    col_widths = {
        1: 6,
        2: 10,
        3: 22,
        4: 18,
        5: 12,
        6: 16,
        7: 20,
        8: 26,
        9: 26,
        10: 22,
    }
    return rows, col_widths, merges


# ==============================================================================
# SHEET 4: BENEVOLES_STAFF (Volunteer & Referee Roster + Live Station Coverage)
# ==============================================================================
def build_sheet_benevoles():
    rows = []
    merges = ["A1:N1", "A2:N2", "J4:N4"]

    rows.append(
        {
            "height": 28,
            "cells": [
                ("STAFF & BÉNÉVOLES — ARBITRAGE, TEMPS & TABLE DE MARQUE (MIN. 4 DONT 2 ARBITRES)", 1)
            ]
            + [("", 1)] * 13,
        }
    )
    rows.append(
        {
            "height": 20,
            "cells": [
                (
                    "Rôles : Arbitres de volley (14h00–15h15) | Arbitres de basket (15h15–16h30) | Arbitres de foot (16h30–17h45) | Juge tir à la corde (17h45–18h20) | Maître du temps (Sacha) | Table de marque",
                    2,
                )
            ]
            + [("", 2)] * 13,
        }
    )
    rows.append([])

    rows.append(
        {
            "height": 24,
            "cells": [
                ("#", 4),
                ("Nom", 4),
                ("Prénom", 4),
                ("Classe (1A/BDE)", 4),
                ("Téléphone", 4),
                ("Poste Affecté", 4),
                ("Créneau Horaire", 4),
                ("Présent (1/0)", 4),
                None,
                ("RÉCAPITULATIF PAR POSTE (AUTO)", 3),
                ("", 3),
                ("", 3),
                ("", 3),
                ("", 3),
            ],
        }
    )

    stations = [
        ("Arbitres de volley (14h00–15h15)", 2),
        ("Arbitres de basket (15h15–16h30)", 2),
        ("Arbitres de foot (16h30–17h45)", 2),
        ("Juge tir à la corde (17h45–18h20)", 1),
        ("Maître du temps (Sacha · journée)", 1),
        ("Table de marque (toute la journée)", 1),
    ]

    for i in range(1, 31):
        r = 4 + i
        left_cells = [
            (i, 6),
            (None, 8),  # Nom
            (None, 8),  # Prénom
            (None, 8),  # Classe
            (None, 8),  # Téléphone
            (None, 8),  # Poste Affecté
            (None, 8),  # Créneau
            (None, 8),  # Présent (1/0)
        ]

        if i == 1:
            right_cells = [
                ("Poste", 4),
                ("Cible", 4),
                ("Inscrits", 4),
                ("Présents", 4),
                ("Manquants", 4),
            ]
        elif 2 <= i <= 7:
            st_name, target = stations[i - 2]
            right_cells = [
                (st_name, 5),
                (target, 7),
                (0, 7, f"COUNTIF($F$5:$F$34,J{r})"),
                (0, 7, f"COUNTIFS($F$5:$F$34,J{r},$H$5:$H$34,1)"),
                (target, 6, f"MAX(0,K{r}-L{r})"),
            ]
        elif i == 8:
            right_cells = [
                ("TOTAL STAFF", 10),
                (9, 9, "SUM(K6:K11)"),
                (0, 9, "SUM(L6:L11)"),
                (0, 9, "SUM(M6:M11)"),
                (9, 9, "SUM(N6:N11)"),
            ]
        else:
            right_cells = [None] * 5

        rows.append({"height": 20, "cells": left_cells + [None] + right_cells})

    col_widths = {
        1: 6,
        2: 18,
        3: 18,
        4: 14,
        5: 16,
        6: 32,
        7: 18,
        8: 14,
        9: 3,
        10: 32,
        11: 10,
        12: 10,
        13: 10,
        14: 12,
    }
    return rows, col_widths, merges


# ==============================================================================
# SHEET 5: PRESUPUESTO (Clean Expense & End-of-Day Food Sheet like La Nuit 2)
# ==============================================================================
def build_sheet_presupuesto():
    rows = []
    merges = ["A1:H1", "A2:H2"]

    rows.append(
        {
            "height": 28,
            "cells": [
                (
                    "PRESUPUESTO Y COMPRAS — RAVITAILLEMENT & MATÉRIEL DES ÉPREUVES",
                    1,
                )
            ]
            + [("", 1)] * 7,
        }
    )
    rows.append(
        {
            "height": 20,
            "cells": [
                (
                    "Saisir Quantité, Prix Unitaire Estimé, Prix Réel et État de paiement (1 = Payé, 0 = En attente). Remise des prix 18h35–19h00 (fin impérative à 19h00).",
                    2,
                )
            ]
            + [("", 2)] * 7,
        }
    )
    rows.append([])
    rows.append([])

    rows.append(
        {
            "height": 25,
            "cells": [
                ("Objeto / Article", 4),
                ("Categoría", 4),
                ("Quantité", 4),
                ("Prix Unitaire Estimé (€)", 4),
                ("Total Estimé (€)", 4),
                ("Total Réel (€)", 4),
                ("Estado de pago (1=Pagado / 0=Pendiente)", 4),
                ("Detalle / Magasin / Responsable", 4),
            ],
        }
    )

    items = [
        ("Goûter remise des prix 18h35 — Lot 1 (Salé / Snacks)", "Goûter Clôture 19h & Ravitaillement", "Remise des prix (~160 élèves 2A + staff)"),
        ("Goûter remise des prix 18h35 — Lot 2 (Sucré / Fruits)", "Goûter Clôture 19h & Ravitaillement", "Complément sucré fin de journée"),
        ("Ravitaillement intermédiaire (Barres / Fruits secs)", "Goûter Clôture 19h & Ravitaillement", "Entre Volley, Basket et Foot"),
        ("Packs d'eau (bouteilles 1,5L / 50cl)", "Boissons & Eau", "Points d'eau sur les terrains"),
        ("Boissons fraîches / Jus / Sodas clôture", "Boissons & Eau", "Pour la remise des prix à 18h35"),
        ("Gobelets compostables, serviettes & grands sacs poubelle", "Boissons & Eau", "Nettoyage avant 19h00"),
        ("Chasubles de couleur & matériel terrains", "Pancartes & Signalétique", "Distinction des équipes (Volley, Basket, Foot)"),
        ("Impression feuilles de match & fiches arbitres", "Pancartes & Signalétique", "Relais + 10 Volley + 10 Basket + 10 Foot + 20 duels Corde"),
        ("Grosse corde de traction & marquage sol", "Matériel Sportif & Secours", "20 duels 4F+4G à 17h45"),
        ("Témoins de relais & sifflet / chronomètre", "Matériel Sportif & Secours", "Relais 13h50 (1 course à 5 équipes) & Maître du temps"),
        ("Trousse de secours (bombes de froid, pansements, désinfectant)", "Matériel Sportif & Secours", "Poste secours central"),
        ("Trophée des Olympiades 2A Stanislas", "Matériel Sportif & Secours", "Remise 18h35–19h00 à la filière gagnante"),
        ("Ligne libre 1", "Goûter Clôture 19h & Ravitaillement", ""),
        ("Ligne libre 2", "Boissons & Eau", ""),
        ("Ligne libre 3", "Matériel Sportif & Secours", ""),
    ]

    for idx, (obj, cat, detail) in enumerate(items, start=6):
        rows.append(
            {
                "height": 21,
                "cells": [
                    (obj, 5),
                    (cat, 6),
                    (0, 8),  # Quantité (input)
                    (0.0, 23),  # Prix Unitaire Estimé (input €)
                    (0.0, 13, f"C{idx}*D{idx}"),  # Total Estimé (auto formula)
                    (0.0, 23),  # Total Réel (input €)
                    (0, 8),  # Estado de pago 1/0 (input)
                    (detail, 5),
                ],
            }
        )

    # Summary rows (Rows 21..24) matching Lista La Nuit 2
    rows.append(
        {
            "height": 23,
            "cells": [
                ("TOTAL GASTOS (ESTIMÉ vs RÉEL)", 10),
                ("-", 9),
                (0, 9, "SUM(C6:C20)"),
                ("-", 9),
                (0.0, 14, "SUM(E6:E20)"),
                (0.0, 14, "SUM(F6:F20)"),
                ("-", 9),
                ("Total général des dépenses", 10),
            ],
        }
    )
    rows.append(
        {
            "height": 22,
            "cells": [
                ("PAGADO (État = 1)", 10),
                ("-", 9),
                ("-", 9),
                ("-", 9),
                ("-", 9),
                (0.0, 14, "SUMIF(G6:G20,1,F6:F20)"),
                (0, 9, "COUNTIF(G6:G20,1)"),
                ("Factures déjà réglées / remboursées", 10),
            ],
        }
    )
    rows.append(
        {
            "height": 22,
            "cells": [
                ("PENDIENTE POR PAGAR (État = 0)", 10),
                ("-", 9),
                ("-", 9),
                ("-", 9),
                ("-", 9),
                (0.0, 14, "SUMIF(G6:G20,0,F6:F20)"),
                (0, 9, "COUNTIF(G6:G20,0)"),
                ("Reste à payer / rembourser", 10),
            ],
        }
    )
    rows.append(
        {
            "height": 22,
            "cells": [
                ("COÛT MOYEN PAR ÉLÈVE 2A (160 inscrits)", 10),
                ("-", 9),
                ("-", 9),
                ("-", 9),
                (0.0, 14, "IF(Calculos!B10>0,E21/Calculos!B10,0)"),
                (0.0, 14, "IF(Calculos!B10>0,F21/Calculos!B10,0)"),
                ("-", 9),
                ("Coût de revient par étudiant 2A", 10),
            ],
        }
    )

    col_widths = {
        1: 42,
        2: 30,
        3: 11,
        4: 20,
        5: 16,
        6: 16,
        7: 26,
        8: 38,
    }
    return rows, col_widths, merges


# ==============================================================================
# SHEET 6: CALCULOS (Formula Engine Sheet like Calculos in Lista La Nuit 2)
# ==============================================================================
def build_sheet_calculos():
    rows = []
    merges = ["A1:R1", "A2:R2"]

    rows.append(
        {
            "height": 28,
            "cells": [
                (
                    "CALCULOS — MOTEUR DE CALCULS INTER-FEUILLES (NE PAS MODIFIER MANUELLEMENT)",
                    1,
                )
            ]
            + [("", 1)] * 17,
        }
    )
    rows.append(
        {
            "height": 20,
            "cells": [
                (
                    "Agrège automatiquement Control_Asistencia et Partidos_y_Puntos pour alimenter Resultados.",
                    2,
                )
            ]
            + [("", 2)] * 17,
        }
    )
    rows.append([])

    rows.append(
        {
            "height": 26,
            "cells": [
                ("Classe", 4),
                ("Effectif", 4),
                ("Adhérents BDE", 4),
                ("Filles (F)", 4),
                ("Garçons (M)", 4),
                ("Présents 13h30", 4),
                ("% Présence", 4),
                ("Présentes (F)", 4),
                ("Présents (M)", 4),
                ("Présents Adhérents", 4),
                ("Pts Relais", 4),
                ("Pts Volley", 4),
                ("Pts Basket", 4),
                ("Pts Foot", 4),
                ("Pts Corde", 4),
                ("Finales (+3)", 4),
                ("TOTAL POINTS", 4),
                ("RANG GÉNÉRAL", 4),
            ],
        }
    )

    for idx, cls in enumerate(CLASSES_2A):
        r = 5 + idx
        c_lbl = CLASS_LABELS[cls]
        vol_r = 6 + idx
        bsk_r = 21 + idx
        foot_r = 36 + idx
        crd_r = 51 + idx
        rel_r = 76 + idx

        finales_f = (
            f'IF(AND(Partidos_y_Puntos!L16=1,Partidos_y_Puntos!C16="{c_lbl}"),Partidos_y_Puntos!J16,0)'
            f'+IF(AND(Partidos_y_Puntos!L16=1,Partidos_y_Puntos!D16="{c_lbl}"),Partidos_y_Puntos!K16,0)'
            f'+IF(AND(Partidos_y_Puntos!L31=1,Partidos_y_Puntos!C31="{c_lbl}"),Partidos_y_Puntos!J31,0)'
            f'+IF(AND(Partidos_y_Puntos!L31=1,Partidos_y_Puntos!D31="{c_lbl}"),Partidos_y_Puntos!K31,0)'
            f'+IF(AND(Partidos_y_Puntos!L46=1,Partidos_y_Puntos!C46="{c_lbl}"),Partidos_y_Puntos!J46,0)'
            f'+IF(AND(Partidos_y_Puntos!L46=1,Partidos_y_Puntos!D46="{c_lbl}"),Partidos_y_Puntos!K46,0)'
        )

        rows.append(
            {
                "height": 21,
                "cells": [
                    (cls, TEAM_BADGE_STYLE[cls]),
                    # B: Effectif
                    (0, 7, f"COUNTIF(Control_Asistencia!$B$5:$B$164,A{r})"),
                    # C: Adhérents BDE
                    (0, 7, f"COUNTIFS(Control_Asistencia!$B$5:$B$164,A{r},Control_Asistencia!$F$5:$F$164,1)"),
                    # D: Filles (F)
                    (0, 7, f'COUNTIFS(Control_Asistencia!$B$5:$B$164,A{r},Control_Asistencia!$E$5:$E$164,"F")'),
                    # E: Garçons (M)
                    (0, 7, f'COUNTIFS(Control_Asistencia!$B$5:$B$164,A{r},Control_Asistencia!$E$5:$E$164,"M")'),
                    # F: Présents 13h30
                    (0, 7, f"COUNTIFS(Control_Asistencia!$B$5:$B$164,A{r},Control_Asistencia!$G$5:$G$164,1)"),
                    # G: % Présence
                    (0.0, 15, f"IF(B{r}>0,F{r}/B{r},0)"),
                    # H: Présentes (F)
                    (0, 7, f'COUNTIFS(Control_Asistencia!$B$5:$B$164,A{r},Control_Asistencia!$E$5:$E$164,"F",Control_Asistencia!$G$5:$G$164,1)'),
                    # I: Présents (M)
                    (0, 7, f'COUNTIFS(Control_Asistencia!$B$5:$B$164,A{r},Control_Asistencia!$E$5:$E$164,"M",Control_Asistencia!$G$5:$G$164,1)'),
                    # J: Présents Adhérents
                    (0, 7, f"COUNTIFS(Control_Asistencia!$B$5:$B$164,A{r},Control_Asistencia!$F$5:$F$164,1,Control_Asistencia!$G$5:$G$164,1)"),
                    # K: Pts Relais (13h50)
                    (0, 7, f"Partidos_y_Puntos!K{rel_r}"),
                    # L: Pts Volley
                    (0, 7, f"Partidos_y_Puntos!V{vol_r}"),
                    # M: Pts Basket
                    (0, 7, f"Partidos_y_Puntos!V{bsk_r}"),
                    # N: Pts Foot
                    (0, 7, f"Partidos_y_Puntos!V{foot_r}"),
                    # O: Pts Tir à la corde
                    (0, 7, f"Partidos_y_Puntos!V{crd_r}"),
                    # P: Bonus Finales (+3)
                    (0, 7, finales_f),
                    # Q: TOTAL POINTS
                    (0, 9, f"SUM(K{r}:P{r})"),
                    # R: RANG GÉNÉRAL (départage au relais si égalité)
                    (1, 11, f'RANK(Q{r},$Q$5:$Q$9)+COUNTIFS($Q$5:$Q$9,Q{r},$K$5:$K$9,">"&K{r})'),
                ],
            }
        )

    # Row 10: Totals
    rows.append(
        {
            "height": 23,
            "cells": [
                ("TOTAL", 10),
                (160, 9, "SUM(B5:B9)"),
                (0, 9, "SUM(C5:C9)"),
                (0, 9, "SUM(D5:D9)"),
                (0, 9, "SUM(E5:E9)"),
                (0, 9, "SUM(F5:F9)"),
                (0.0, 15, "IF(B10>0,F10/B10,0)"),
                (0, 9, "SUM(H5:H9)"),
                (0, 9, "SUM(I5:I9)"),
                (0, 9, "SUM(J5:J9)"),
                (0, 9, "SUM(K5:K9)"),
                (0, 9, "SUM(L5:L9)"),
                (0, 9, "SUM(M5:M9)"),
                (0, 9, "SUM(N5:N9)"),
                (0, 9, "SUM(O5:O9)"),
                (0, 9, "SUM(P5:P9)"),
                (0, 9, "SUM(Q5:Q9)"),
                ("-", 9),
            ],
        }
    )

    col_widths = {i: 14 for i in range(1, 19)}
    col_widths[1] = 12
    return rows, col_widths, merges


def main():
    students_2a = load_students_2a()
    wb = WorkbookBuilder()

    r_rows, r_cols, r_merges = build_sheet_resultados()
    wb.add_sheet("Resultados", r_rows, r_cols, r_merges, tab_color="0F172A", freeze_row=2)

    p_rows, p_cols, p_merges = build_sheet_partidos()
    wb.add_sheet("Partidos_y_Puntos", p_rows, p_cols, p_merges, tab_color="1D4ED8", freeze_row=2)

    a_rows, a_cols, a_merges = build_sheet_asistencia(students_2a)
    wb.add_sheet("Control_Asistencia", a_rows, a_cols, a_merges, tab_color="047857", freeze_row=4)

    b_rows, b_cols, b_merges = build_sheet_benevoles()
    wb.add_sheet("Benevoles_Staff", b_rows, b_cols, b_merges, tab_color="7C3AED", freeze_row=4)

    pr_rows, pr_cols, pr_merges = build_sheet_presupuesto()
    wb.add_sheet("Presupuesto", pr_rows, pr_cols, pr_merges, tab_color="B45309", freeze_row=5)

    c_rows, c_cols, c_merges = build_sheet_calculos()
    wb.add_sheet("Calculos", c_rows, c_cols, c_merges, tab_color="475569", freeze_row=4)

    wb.save(OUTPUT_XLSX)
    print(f"Generated {OUTPUT_XLSX} with {len(wb.sheets)} sheets and {len(students_2a)} 2A students.")


if __name__ == "__main__":
    main()
