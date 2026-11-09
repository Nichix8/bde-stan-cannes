#!/usr/bin/env python3
"""
Generator for resources/bde-mandate-26-27/olympiades-2a-organisation.xlsx
Builds a rich, multi-sheet, formula-driven OpenXML (.xlsx) workbook with custom styling,
inspired by the SEVEN 2024 operational system and tailored to the 5 2nd-Year tracks of
Stanislas Cannes (MP, PSI, ECG2, BL2, STS2 — 160 students) + 1A Volunteer Staff Roster.
"""

import zipfile
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape
import os

SOURCE_BDE_XLSX = "resources/bde-mandate-26-27/bde-26-27.xlsx"
OUTPUT_XLSX = "resources/bde-mandate-26-27/olympiades-2a-organisation.xlsx"


def load_students():
    """Extract all 2A (MP, PSI, ECG2, BL2, STS2) and 1A (MPSI, PCSI, ECG1, BL1, STS1) students."""
    with zipfile.ZipFile(SOURCE_BDE_XLSX, "r") as z:
        wb_xml = ET.fromstring(z.read("xl/workbook.xml"))
        ns = {"ns": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
        sheets = [
            (
                s.attrib.get("name"),
                s.attrib.get("sheetId"),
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

        data = {}
        target_classes = ["MP", "PSI", "ECG2", "BL2", "STS2", "MPSI", "PCSI", "ECG1", "BL1", "STS1"]
        for name, sid, rid in sheets:
            if name not in target_classes:
                continue
            target = "xl/" + rel_map[rid].lstrip("/")
            if target.startswith("xl/xl/"):
                target = target[3:]
            sh_xml = ET.fromstring(z.read(target))
            students = []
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
                    students.append(
                        {
                            "classe": name,
                            "num": int(float(row_dict.get("B", "0") or 0)),
                            "nom": row_dict.get("C", "").strip(),
                            "prenom": row_dict.get("D", "").strip(),
                            "adhere": row_dict.get("E", "Non").strip(),
                            "genre": row_dict.get("G", "").strip(),
                            "note": row_dict.get("I", "").strip(),
                        }
                    )
            data[name] = students
        return data


def col_letter(n):
    """1-based column index to Excel column letter (1 -> A, 27 -> AA)."""
    res = ""
    while n > 0:
        n, rem = divmod(n - 1, 26)
        res = chr(65 + rem) + res
    return res


class WorkbookBuilder:
    def __init__(self):
        self.sheets = []  # list of dicts: name, rows, col_widths, merges, tab_color, freeze_row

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
        """
        Style indices (s="..."):
        0: Default (Calibri 11, normal)
        1: Title Banner (Dark Navy #0F172A fill, White Bold 15pt, left/vcenter)
        2: Subtitle Banner (Slate Blue #1E3A8A fill, Gold/Light #E2E8F0 Italic 10pt, left/vcenter)
        3: Section Header (Royal Blue #1D4ED8 fill, White Bold 11pt, left/vcenter)
        4: Table Header (Navy #1E293B fill, White Bold 10pt, center/vcenter, wrap, thin border)
        5: Data Cell Left (White fill, Dark #0F172A 10pt, thin border, left/vcenter)
        6: Data Cell Center (White fill, Dark #0F172A 10pt, thin border, center/vcenter)
        7: Data Cell Number/Score (White fill, Bold 10pt, center/vcenter, #0)
        8: Editable Input Cell (Soft Amber/Yellow #FEF3C7 fill, Bold #92400E 11pt, center, thin border)
        9: Total / Summary Row (Soft Indigo #E0E7FF fill, Bold #1E3A8A 10pt, center, top/bottom medium border)
        10: Total / Summary Row Left (Soft Indigo #E0E7FF fill, Bold #1E3A8A 10pt, left, top/bottom medium border)
        11: Gold / 1st / Positive Badge (Soft Emerald #D1FAE5 fill, Bold #065F46 10pt, center, thin border)
        12: Warning / Highlight Badge (Soft Rose #FFE4E6 fill, Bold #9F1239 10pt, center, thin border)
        13: Currency Cell € (White fill, #0F172A 10pt, right, #,##0.00 €)
        14: Currency Total € (Soft Indigo #E0E7FF fill, Bold #1E3A8A 10pt, right, #,##0.00 €)
        15: Percent Cell (White fill, #0F172A 10pt, center, 0.0%)
        16: Zebra Data Left (Soft Gray #F8FAFC fill, #0F172A 10pt, left, thin border)
        17: Zebra Data Center (Soft Gray #F8FAFC fill, #0F172A 10pt, center, thin border)
        18: Team MP Badge (Royal Blue #DBEAFE fill, Bold #1E40AF 10pt, center, thin border)
        19: Team PSI Badge (Emerald #D1FAE5 fill, Bold #065F46 10pt, center, thin border)
        20: Team ECG2 Badge (Amber #FEF3C7 fill, Bold #92400E 10pt, center, thin border)
        21: Team BL2 Badge (Rose #FCE7F3 fill, Bold #9D174D 10pt, center, thin border)
        22: Team STS2 Badge (Slate #E2E8F0 fill, Bold #1E293B 10pt, center, thin border)
        23: Wrap Text Cell Left (White fill, #0F172A 10pt, left/vcenter, wrap, thin border)
        """
        return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="3">
    <numFmt numFmtId="164" formatCode="#,##0.00 &quot;€&quot;"/>
    <numFmt numFmtId="165" formatCode="0.0%"/>
    <numFmt numFmtId="166" formatCode="#,##0"/>
  </numFmts>
  <fonts count="14">
    <font><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="15"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><i/><sz val="10"/><color rgb="FFE2E8F0"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF92400E"/><name val="Calibri"/></font>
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
    <!-- 0: Default -->
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <!-- 1: Title Banner -->
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1"/>
    </xf>
    <!-- 2: Subtitle Banner -->
    <xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1"/>
    </xf>
    <!-- 3: Section Header -->
    <xf numFmtId="0" fontId="3" fillId="4" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1"/>
    </xf>
    <!-- 4: Table Header -->
    <xf numFmtId="0" fontId="4" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center" wrapText="1"/>
    </xf>
    <!-- 5: Data Cell Left -->
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center"/>
    </xf>
    <!-- 6: Data Cell Center -->
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 7: Data Cell Bold Number/Score -->
    <xf numFmtId="166" fontId="5" fillId="6" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 8: Editable Input Cell (Amber) -->
    <xf numFmtId="0" fontId="6" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 9: Total Row Center -->
    <xf numFmtId="166" fontId="7" fillId="8" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 10: Total Row Left -->
    <xf numFmtId="0" fontId="7" fillId="8" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center"/>
    </xf>
    <!-- 11: Positive / 1st Badge (Green) -->
    <xf numFmtId="0" fontId="8" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 12: Warning / Highlight Badge (Rose) -->
    <xf numFmtId="0" fontId="9" fillId="10" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 13: Currency Cell € -->
    <xf numFmtId="164" fontId="0" fillId="6" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
    <!-- 14: Currency Total € -->
    <xf numFmtId="164" fontId="7" fillId="8" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
    <!-- 15: Percent Cell -->
    <xf numFmtId="165" fontId="5" fillId="6" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 16: Zebra Left -->
    <xf numFmtId="0" fontId="0" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center"/>
    </xf>
    <!-- 17: Zebra Center -->
    <xf numFmtId="0" fontId="0" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 18: Team MP (Blue) -->
    <xf numFmtId="0" fontId="10" fillId="12" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 19: Team PSI (Green) -->
    <xf numFmtId="0" fontId="8" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 20: Team ECG2 (Gold/Amber) -->
    <xf numFmtId="0" fontId="6" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 21: Team BL2 (Rose/Crimson) -->
    <xf numFmtId="0" fontId="11" fillId="13" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 22: Team STS2 (Slate/Silver) -->
    <xf numFmtId="0" fontId="12" fillId="14" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <!-- 23: Wrap Text Left -->
    <xf numFmtId="0" fontId="13" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" wrapText="1"/>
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
                f'</sheetView></sheetViews>'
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
                ht = row_obj.get("height", 22)
            else:
                cells = row_obj
                ht = 22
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
                    if isinstance(val, (int, float)):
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
            # [Content_Types].xml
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

            # _rels/.rels
            rels_root = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>"""
            z.writestr("_rels/.rels", rels_root)

            # xl/workbook.xml
            wb_lines = [
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
                '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
                'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">',
                "  <sheets>",
            ]
            for i, sh in enumerate(self.sheets, start=1):
                wb_lines.append(
                    f'    <sheet name="{escape(sh["name"])}" sheetId="{i}" r:id="rId{i}"/>'
                )
            wb_lines.append("  </sheets>")
            wb_lines.append("</workbook>")
            z.writestr("xl/workbook.xml", "\n".join(wb_lines))

            # xl/_rels/workbook.xml.rels
            wbrels_lines = [
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
                '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
            ]
            for i in range(1, len(self.sheets) + 1):
                wbrels_lines.append(
                    f'  <Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>'
                )
            wbrels_lines.append(
                f'  <Relationship Id="rId{len(self.sheets) + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            )
            wbrels_lines.append("</Relationships>")
            z.writestr("xl/_rels/workbook.xml.rels", "\n".join(wbrels_lines))

            # xl/styles.xml
            z.writestr("xl/styles.xml", self.build_styles_xml())

            # xl/worksheets/sheetN.xml
            for i, sh in enumerate(self.sheets, start=1):
                z.writestr(f"xl/worksheets/sheet{i}.xml", self.build_sheet_xml(sh))


def team_badge_style(team):
    return {
        "MP": 18,
        "PSI": 19,
        "ECG2": 20,
        "BL2": 21,
        "STS2": 22,
    }.get(team, 6)


def generate_workbook():
    students_by_class = load_students()
    wb = WorkbookBuilder()

    # =========================================================================
    # SHEET 1: 01_Dashboard_Classement
    # =========================================================================
    s1_rows = [
        {
            "height": 34,
            "cells": [
                ("OLYMPIADES 2EME ANNEE — TABLEAU DE BORD & CLASSEMENT GENERAL", 1),
            ]
            + [("", 1)] * 13,
        },
        {
            "height": 22,
            "cells": [
                (
                    "BDE Stanislas Cannes • Mandat 2026-2027 • Samedi 21 Novembre 2026 (13h00 - 18h30) • Systeme inspire de SEVEN & Foro Agora",
                    2,
                )
            ]
            + [("", 2)] * 13,
        },
        {"height": 14, "cells": []},
        {
            "height": 26,
            "cells": [
                ("CLASSEMENT GENERAL INTER-FILIERES (SUR 500 POINTS — CALCUL AUTOMATIQUE)", 3)
            ]
            + [("", 3)] * 13,
        },
        {
            "height": 30,
            "cells": [
                ("Code Filière", 4),
                ("Nom Officiel & Couleur", 4),
                ("Effectif Total", 4),
                ("Parité (F / M)", 4),
                ("Adhérents BDE", 4),
                ("Football\n(Max 100)", 4),
                ("Basketball\n(Max 100)", 4),
                ("Volleyball\n(Max 100)", 4),
                ("Ping-Pong\n(Max 60)", 4),
                ("Relais 4x100m\n(Max 70)", 4),
                ("Tir à la Corde\n(Max 50)", 4),
                ("Bonus Kop &\nFair-Play (Max 20)", 4),
                ("TOTAL POINTS\n(Max 500)", 4),
                ("RANG\nOFFICIEL", 4),
            ],
        },
    ]

    # Rows 6 to 10: The 5 2A Teams (0 initial points before matches are played)
    teams_meta = [
        ("MP", "MP (Bleu Royal)", 31, "8 F / 23 M (25,8% F)", "12 (38,7%)", 0, 0, 0, 0, 0, 0, 0, 0, 1),
        ("PSI", "PSI (Vert Émeraude)", 31, "12 F / 19 M (38,7% F)", "19 (61,3%)", 0, 0, 0, 0, 0, 0, 0, 0, 1),
        ("ECG2", "ECG2 (Or & Jaune)", 42, "15 F / 27 M (35,7% F)", "13 (31,0%)", 0, 0, 0, 0, 0, 0, 0, 0, 1),
        ("BL2", "BL2 (Bordeaux)", 29, "20 F / 9 M (69,0% F)", "14 (48,3%)", 0, 0, 0, 0, 0, 0, 0, 0, 1),
        ("STS2", "STS2 (Noir & Argent)", 27, "10 F / 17 M (37,0% F)", "0 (Cible BDE)", 0, 0, 0, 0, 0, 0, 0, 0, 1),
    ]

    for idx, t in enumerate(teams_meta, start=6):
        code, label, eff, parite, adh, p_foot, p_bask, p_voll, p_ping, p_rel, p_cord, p_kop, tot, rk = t
        s1_rows.append(
            {
                "height": 26,
                "cells": [
                    (code, team_badge_style(code)),
                    (label, 5),
                    (eff, 7),
                    (parite, 6),
                    (adh, 6),
                    (p_foot, 8),
                    (p_bask, 8),
                    (p_voll, 8),
                    (p_ping, 8),
                    (p_rel, 8),
                    (p_cord, 8),
                    (p_kop, 8),
                    (tot, 9, f"SUM(F{idx}:L{idx})"),
                    (rk, 11, f"RANK(M{idx},$M$6:$M$10)"),
                ],
            }
        )

    # Row 11: Total / Moyenne
    s1_rows.append(
        {
            "height": 26,
            "cells": [
                ("TOTAL 2A", 10),
                ("5 Filières de 2ème Année (100% Promo)", 10),
                (160, 9, "SUM(C6:C10)"),
                ("65 F / 95 M (40,6% F)", 9),
                ("58 Adhérents (36,3%)", 9),
                (0, 9, "SUM(F6:F10)"),
                (0, 9, "SUM(G6:G10)"),
                (0, 9, "SUM(H6:H10)"),
                (0, 9, "SUM(I6:I10)"),
                (0, 9, "SUM(J6:J10)"),
                (0, 9, "SUM(K6:K10)"),
                (0, 9, "SUM(L6:L10)"),
                (0, 9, "SUM(M6:M10)"),
                ("-", 9),
            ],
        }
    )

    s1_rows.append({"height": 14, "cells": []})

    # Barème Officiel Reference Table
    s1_rows.append(
        {
            "height": 26,
            "cells": [
                ("BAREME OFFICIEL DES POINTS PAR EPREUVE & REGLES D'EQUITE", 3)
            ]
            + [("", 3)] * 13,
        }
    )
    s1_rows.append(
        {
            "height": 26,
            "cells": [
                ("Code", 4),
                ("Épreuve Officielle", 4),
                ("Arène / Zone", 4),
                ("Format de Jeu", 4),
                ("Durée / Set", 4),
                ("1er", 4),
                ("2ème", 4),
                ("3ème", 4),
                ("4ème", 4),
                ("5ème", 4),
                ("Poids %", 4),
                ("Règle Spéciale Mixité & Speakers", 4),
                ("", 4),
                ("", 4),
            ],
        }
    )

    bareme_rows = [
        ("S1", "Football (Five)", "Terrain Foot Intérieur", "5v5 (Poule unique 10 matchs + Finale)", "12 min sèches", 100, 75, 55, 40, 25, 0.20, "But féminin = x2 pts | Bonus +1 pt de poule si >=2 filles actives sur le terrain"),
        ("S2", "Basketball", "Terrain Basket Intérieur", "4v4 Tout-Terrain (ou 3x3 FIBA)", "10 min / 15 pts", 100, 75, 55, 40, 25, 0.20, "Money Time (dernière minute Speaker) : panier derrière l'arc = +1 pt bonus"),
        ("S3", "Volleyball", "Terrain Volley Central", "6v6 Mixte (Rotations libres)", "1 set de 15 pts", 100, 75, 55, 40, 25, 0.20, "Égalité à 14-14 : 2 points d'écart, point en or plafonné à 17"),
        ("S4", "Ping-Pong (Coupe Davis)", "Pôle Tables (3 Tables)", "2 Simples + 1 Double Mixte", "Sets de 11 pts", 60, 45, 32, 22, 12, 0.12, "Joué par l'équipe exempte des grands terrains pour garantir zéro temps mort"),
        ("S5", "Relais 4x100m Mixte", "Piste d'Athlétisme (Couloirs 1-5)", "4 Sprinteurs (2 F + 2 M obligatoires)", "Finale directe", 70, 52, 38, 26, 15, 0.14, "Course finale devant les 160 élèves à 16h40, commentée au micro HF"),
        ("S6", "Tir à la Corde + Quiz", "Pelouse Centrale face Speakers", "8 Tirants (min 3 F + 3 M)", "Bracket K.O.", 50, 38, 28, 18, 10, 0.10, "Question flash Culture Gé / Maths au micro pour choisir le meilleur côté de corde"),
        ("S7", "Trophée du Kop & Fair-Play", "Tout le Stade", "Chants, Banderoles, Respect", "Fil rouge", 20, 15, 10, 5, 0, 0.04, "Décerné par le duo de Speakers + Arbitres 1A (aucune contestation d'arbitrage)"),
    ]

    for r_b in bareme_rows:
        c_code, ep, ar, fmt, dur, p1, p2, p3, p4, p5, w_pct, rule = r_b
        s1_rows.append(
            {
                "height": 24,
                "cells": [
                    (c_code, 6),
                    (ep, 5),
                    (ar, 6),
                    (fmt, 6),
                    (dur, 6),
                    (p1, 11),
                    (p2, 7),
                    (p3, 7),
                    (p4, 7),
                    (p5, 7),
                    (w_pct, 15),
                    (rule, 5),
                    ("", 5),
                    ("", 5),
                ],
            }
        )

    wb.add_sheet(
        "01_Dashboard_Classement",
        s1_rows,
        col_widths={
            1: 14,
            2: 32,
            3: 15,
            4: 22,
            5: 18,
            6: 14,
            7: 14,
            8: 14,
            9: 14,
            10: 15,
            11: 15,
            12: 18,
            13: 16,
            14: 14,
        },
        merges=[
            "A1:N1",
            "A2:N2",
            "A4:N4",
            "A13:N13",
            "L14:N14",
            "L15:N15",
            "L16:N16",
            "L17:N17",
            "L18:N18",
            "L19:N19",
            "L20:N20",
            "L21:N21",
        ],
        tab_color="1E3A8A",
        freeze_row=5,
    )

    # =========================================================================
    # SHEET 2: 02_Planning_Chrono
    # =========================================================================
    s2_rows = [
        {
            "height": 34,
            "cells": [
                ("CHRONOGRAMME MAITRE & ROTATION MULTI-ARENES (ZERO COLLISION)", 1)
            ]
            + [("", 1)] * 8,
        },
        {
            "height": 22,
            "cells": [
                (
                    "Samedi 21 Novembre 2026 • Décalage circulaire des Séries A-B-C-D-E entre Foot, Basket, Volley et Ping-Pong",
                    2,
                )
            ]
            + [("", 2)] * 8,
        },
        {"height": 12, "cells": []},
        {
            "height": 30,
            "cells": [
                ("Créneau Horaire", 4),
                ("Durée", 4),
                ("Phase", 4),
                ("Arène 1 : Football (5v5)\n[2 Matchs x 10-12 min]", 4),
                ("Arène 2 : Basketball (4v4)\n[2 Matchs x 10 min]", 4),
                ("Arène 3 : Volleyball (6v6)\n[2 Matchs x 15 pts]", 4),
                ("Pôle Ping-Pong (3 Tables)\n[Équipe Exempte & Spécialistes]", 4),
                ("Piste d'Athlétisme & Pelouse\n[Échauffement / Épreuves Finales]", 4),
                ("Interventions Speakers & Buvette\n[Stand de Sonido Central]", 4),
            ],
        },
    ]

    schedule_data = [
        ("12h00 - 12h45", "45 min", "Montage Staff", "Installation buts, plots, chasubles", "Vérification panneaux, ballons, table", "Montage filet central, mire, ballons", "Déploiement des 3 tables, filets, boîtes de balles", "Balisage des 5 couloirs 4x100m + Corde centrale", "Soundcheck complet (2 enceintes + 2 micros HF), ouverture Caisse POS & Buvette"),
        ("12h45 - 13h05", "20 min", "Accueil & Check-in", "Pointage des joueurs MP & PSI", "Pointage des joueurs ECG2 & BL2", "Pointage des joueurs STS2", "Inscriptions binômes Coupe Davis Ping-Pong", "Rassemblement par filière sur la ligne droite", "Accueil des délégations, remise des bracelets Joueur / Pack Athlète au Point de Vente"),
        ("13h05 - 13h25", "20 min", "Cérémonie d'Ouverture", "Filières alignées devant le podium", "Filières alignées devant le podium", "Filières alignées devant le podium", "Standby Arbitres 1A", "Défilé Olympique des 5 Filières sur la piste", "Appel de chaque classe au micro, serment Fair-Play des 5 capitaines"),
        ("13h30 - 13h55", "25 min", "Bloc Poules 1", "SÉRIE A : M1 (MP vs PSI) puis M2 (ECG2 vs BL2) | Exempt: STS2", "SÉRIE B : M3 (MP vs ECG2) puis M4 (PSI vs STS2) | Exempt: BL2", "SÉRIE C : M5 (MP vs BL2) puis M6 (ECG2 vs STS2) | Exempt: PSI", "RONDE 1 : STS2 vs BL2 & PSI vs ECG2 (MP exempt)", "Zones d'échauffement par classe", "Gong de départ #1. Commentaire live croisé Foot/Basket par Speaker 2 (Micro mobile)"),
        ("13h55 - 14h20", "25 min", "Bloc Poules 2", "SÉRIE B : M3 (MP vs ECG2) puis M4 (PSI vs STS2) | Exempt: BL2", "SÉRIE C : M5 (MP vs BL2) puis M6 (ECG2 vs STS2) | Exempt: PSI", "SÉRIE D : M7 (MP vs STS2) puis M8 (PSI vs BL2) | Exempt: ECG2", "RONDE 2 : MP vs PSI & BL2 vs STS2 (ECG2 exempt)", "Concours jongles / tirs libres", "Gong #2 + Annonce des premiers résultats + Interview flash Capitaine STS2 & BL2"),
        ("14h20 - 14h45", "25 min", "Bloc Poules 3", "SÉRIE C : M5 (MP vs BL2) puis M6 (ECG2 vs STS2) | Exempt: PSI", "SÉRIE D : M7 (MP vs STS2) puis M8 (PSI vs BL2) | Exempt: ECG2", "SÉRIE E : M9 (PSI vs ECG2) puis M10 (BL2 vs STS2) | Exempt: MP", "RONDE 3 : MP vs ECG2 & PSI vs STS2 (BL2 exempt)", "Préparation mi-parcours", "Gong #3 + Annonce Buvette (Crêpes chaudes & Combos Talón de Plata)"),
        ("14h45 - 15h05", "20 min", "Point Mi-Parcours", "Pause fraîcheur terrains / Rotation", "CONCOURS 3-POINTS SPEAKERS (1 tireur/filière)", "Concours Service Précision Cible", "RONDE 4 : MP vs BL2 & ECG2 vs STS2 (PSI exempt)", "Chants des 5 Kops devant le Stand Son", "Annonce du Classement Général Provisoire à mi-parcours + Attribution des 1ers points Kop"),
        ("15h05 - 15h30", "25 min", "Bloc Poules 4", "SÉRIE D : M7 (MP vs STS2) puis M8 (PSI vs BL2) | Exempt: ECG2", "SÉRIE E : M9 (PSI vs ECG2) puis M10 (BL2 vs STS2) | Exempt: MP", "SÉRIE A : M1 (MP vs PSI) puis M2 (ECG2 vs BL2) | Exempt: STS2", "RONDE 5 : MP vs STS2 & PSI vs BL2 (ECG2 exempt)", "Récupération & Hydratation", "Gong #4 + Focus sur les matchs décisifs pour l'accès aux Grandes Finales"),
        ("15h30 - 15h55", "25 min", "Bloc Poules 5", "SÉRIE E : M9 (PSI vs ECG2) puis M10 (BL2 vs STS2) | Exempt: MP", "SÉRIE A : M1 (MP vs PSI) puis M2 (ECG2 vs BL2) | Exempt: STS2", "SÉRIE B : M3 (MP vs ECG2) puis M4 (PSI vs STS2) | Exempt: BL2", "FINALE PING-PONG (1er vs 2e de poule sur Table 1)", "Échauffement des sprinteurs 4x100m", "Gong #5 + Clôture des poules, calcul automatique des finalistes dans l'Excel Maître"),
        ("16h00 - 16h35", "35 min", "Grandes Finales", "PETITE FINALE (3e vs 4e) puis GRANDE FINALE FOOT (1er vs 2e)", "PETITE FINALE (3e vs 4e) puis GRANDE FINALE BASKET (1er vs 2e)", "PETITE FINALE (3e vs 4e) puis GRANDE FINALE VOLLEY (1er vs 2e)", "Tables fermées -> Tout le public autour des 3 terrains", "Préparation des témoins de relais dans les starting-blocks", "MULTIPLEX GRANDES FINALES : chaque point annoncé au micro"),
        ("16h40 - 17h05", "25 min", "Piste #1 : Relais", "Terrain fermé — 100% des élèves au bord de la piste", "Terrain fermé — 100% des élèves au bord de la piste", "Terrain fermé — 100% des élèves au bord de la piste", "Arbitres 1A placés aux 3 zones de passage de témoin", "FINALE RELAIS 4x100m MIXTE (Couloirs 1 à 5)", "Présentation des 20 sprinteurs et commentaire course en direct"),
        ("17h05 - 17h30", "25 min", "Pelouse #2 : Corde", "Cercle géant autour de la pelouse centrale", "Cercle géant autour de la pelouse centrale", "Cercle géant autour de la pelouse centrale", "Arbitres contrôle ligne centrale & sécurité", "TIR A LA CORDE GEANT + QUIZ CAPITAINES", "Question flash Culture Gé / Maths aux capitaines puis décompte 3-2-1 TIRER"),
        ("17h35 - 18h05", "30 min", "Podium & Trophées", "Podium central face aux enceintes", "Podium central face aux enceintes", "Podium central face aux enceintes", "Clôture Caisse & Comptage Division Finances", "Remise Coupe Inter-Filières 2A, Médailles MVP & Photo Promo", "Annonce du score final sur 500 pts — Queen : We Are The Champions"),
        ("18h05 - 18h30", "25 min", "Démontage Express", "Brigade Propreté & Rangement plots/chasubles", "Rangement ballons & tables de marque", "Démontage filet & nettoyage zone", "Repliage des 3 tables Ping-Pong", "Tour de piste final zéro déchet (sacs poubelles)", "Clôture micro et débriefing BDE 1A/2A"),
    ]

    for row in schedule_data:
        s2_rows.append(
            {
                "height": 38,
                "cells": [
                    (row[0], 7),
                    (row[1], 6),
                    (row[2], 11 if "Piste" in row[2] or "Pelouse" in row[2] or "Finales" in row[2] else 6),
                    (row[3], 23),
                    (row[4], 23),
                    (row[5], 23),
                    (row[6], 23),
                    (row[7], 23),
                    (row[8], 23),
                ],
            }
        )

    wb.add_sheet(
        "02_Planning_Chrono",
        s2_rows,
        col_widths={1: 16, 2: 11, 3: 18, 4: 32, 5: 32, 6: 32, 7: 30, 8: 32, 9: 38},
        merges=["A1:I1", "A2:I2"],
        tab_color="1D4ED8",
        freeze_row=4,
    )

    # =========================================================================
    # SHEET 3: 03_Matchs_Scenarios_Live
    # =========================================================================
    s3_rows = [
        {
            "height": 34,
            "cells": [
                ("FEUILLE DE MATCHS CENTRALISEE — SAISIE EN DIRECT (TABLE DE MARQUE)", 1)
            ]
            + [("", 1)] * 11,
        },
        {
            "height": 22,
            "cells": [
                (
                    "Saisissez les scores dans les colonnes ambres (Score A / Score B) : le vainqueur et les points de poule se calculent automatiquement.",
                    2,
                )
            ]
            + [("", 2)] * 11,
        },
        {"height": 12, "cells": []},
        {
            "height": 28,
            "cells": [
                ("ID Match", 4),
                ("Sport / Épreuve", 4),
                ("Série / Créneau", 4),
                ("Terrain", 4),
                ("Équipe A", 4),
                ("Score A\n(Saisie)", 4),
                ("Score B\n(Saisie)", 4),
                ("Équipe B", 4),
                ("Mixité Active A\n(0 ou 1)", 4),
                ("Mixité Active B\n(0 ou 1)", 4),
                ("Vainqueur\n(Auto)", 4),
                ("Arbitre 1A Assigné", 4),
            ],
        },
    ]

    rr_pairs = [
        ("Série A", "MP", "PSI"),
        ("Série A", "ECG2", "BL2"),
        ("Série B", "MP", "ECG2"),
        ("Série B", "PSI", "STS2"),
        ("Série C", "MP", "BL2"),
        ("Série C", "ECG2", "STS2"),
        ("Série D", "MP", "STS2"),
        ("Série D", "PSI", "BL2"),
        ("Série E", "PSI", "ECG2"),
        ("Série E", "BL2", "STS2"),
    ]

    sports_matches = [
        ("Football", "Terrain Foot", "Pôle Foot 1A (MPSI/PCSI)"),
        ("Basketball", "Terrain Basket", "Pôle Basket 1A (ECG1)"),
        ("Volleyball", "Terrain Volley", "Pôle Volley 1A (BL1)"),
        ("Ping-Pong", "Tables 1-2-3", "Pôle Ping-Pong 1A (STS1)"),
    ]

    match_row_idx = 5
    for sp_name, arena, ref_team in sports_matches:
        for i, (serie, eq_a, eq_b) in enumerate(rr_pairs):
            m_id = f"{sp_name[:4].upper()}-{i+1:02d}"
            win_formula = f'IF(AND(F{match_row_idx}=0,G{match_row_idx}=0),"A JOUER",IF(F{match_row_idx}>G{match_row_idx},E{match_row_idx},IF(G{match_row_idx}>F{match_row_idx},H{match_row_idx},"NUL")))'
            s3_rows.append(
                {
                    "height": 22,
                    "cells": [
                        (m_id, 6),
                        (sp_name, 5),
                        (serie, 6),
                        (arena, 6),
                        (eq_a, team_badge_style(eq_a)),
                        (0, 8),
                        (0, 8),
                        (eq_b, team_badge_style(eq_b)),
                        (0, 8),
                        (0, 8),
                        ("A JOUER", 11, win_formula),
                        (ref_team, 6),
                    ],
                }
            )
            match_row_idx += 1

    wb.add_sheet(
        "03_Matchs_Scenarios_Live",
        s3_rows,
        col_widths={
            1: 14,
            2: 16,
            3: 16,
            4: 18,
            5: 14,
            6: 13,
            7: 13,
            8: 14,
            9: 16,
            10: 16,
            11: 16,
            12: 26,
        },
        merges=["A1:L1", "A2:L2"],
        tab_color="D97706",
        freeze_row=4,
    )

    # =========================================================================
    # SHEET 4: 04_Classements_Poules
    # =========================================================================
    s4_rows = [
        {
            "height": 34,
            "cells": [
                ("CLASSEMENTS AUTOMATIQUES DES POULES PAR SPORT (CONNECTE A L'ONGLET 03)", 1)
            ]
            + [("", 1)] * 10,
        },
        {
            "height": 22,
            "cells": [
                (
                    "Regle : Victoire = 3 pts | Nul = 1 pt | Defaite = 0 pt | Bonus Mixite Active = +1 pt/match (calcule par formules COUNTIFS / SUMIFS)",
                    2,
                )
            ]
            + [("", 2)] * 10,
        },
        {"height": 12, "cells": []},
    ]

    # Ranges in Sheet 03_Matchs_Scenarios_Live:
    # Football: rows 5..14
    # Basketball: rows 15..24
    # Volleyball: rows 25..34
    # Ping-Pong: rows 35..44
    sport_blocks = [
        ("POULE FOOTBALL (5v5 — Matchs lignes 5 a 14)", 5, 14),
        ("POULE BASKETBALL (4v4 — Matchs lignes 15 a 24)", 15, 24),
        ("POULE VOLLEYBALL (6v6 — Matchs lignes 25 a 34)", 25, 34),
        ("POULE PING-PONG COUPE DAVIS (Matchs lignes 35 a 44)", 35, 44),
    ]

    cur_r = 4
    merges_s4 = ["A1:K1", "A2:K2"]
    for title, r_start, r_end in sport_blocks:
        s4_rows.append(
            {
                "height": 26,
                "cells": [(title, 3)] + [("", 3)] * 10,
            }
        )
        merges_s4.append(f"A{cur_r}:K{cur_r}")
        cur_r += 1

        s4_rows.append(
            {
                "height": 26,
                "cells": [
                    ("Filière", 4),
                    ("Matchs Joués", 4),
                    ("Victoires (3 pts)", 4),
                    ("Nuls (1 pt)", 4),
                    ("Défaites (0 pt)", 4),
                    ("Points / Buts Pour", 4),
                    ("Points / Buts Contre", 4),
                    ("Différence (+/-)", 4),
                    ("Bonus Mixité (+1)", 4),
                    ("TOTAL POINTS POULE", 4),
                    ("Qualification", 4),
                ],
            }
        )
        cur_r += 1

        sh3 = "'03_Matchs_Scenarios_Live'"
        for t_code in ["MP", "PSI", "ECG2", "BL2", "STS2"]:
            f_mj = f'COUNTIF({sh3}!$E${r_start}:$E${r_end},A{cur_r})+COUNTIF({sh3}!$H${r_start}:$H${r_end},A{cur_r})'
            f_v = f'COUNTIF({sh3}!$K${r_start}:$K${r_end},A{cur_r})'
            f_n = f'COUNTIFS({sh3}!$E${r_start}:$E${r_end},A{cur_r},{sh3}!$K${r_start}:$K${r_end},"NUL")+COUNTIFS({sh3}!$H${r_start}:$H${r_end},A{cur_r},{sh3}!$K${r_start}:$K${r_end},"NUL")'
            f_d = f'B{cur_r}-C{cur_r}-D{cur_r}'
            f_bp = f'SUMIF({sh3}!$E${r_start}:$E${r_end},A{cur_r},{sh3}!$F${r_start}:$F${r_end})+SUMIF({sh3}!$H${r_start}:$H${r_end},A{cur_r},{sh3}!$G${r_start}:$G${r_end})'
            f_bc = f'SUMIF({sh3}!$E${r_start}:$E${r_end},A{cur_r},{sh3}!$G${r_start}:$G${r_end})+SUMIF({sh3}!$H${r_start}:$H${r_end},A{cur_r},{sh3}!$F${r_start}:$F${r_end})'
            f_diff = f'F{cur_r}-G{cur_r}'
            f_mix = f'SUMIF({sh3}!$E${r_start}:$E${r_end},A{cur_r},{sh3}!$I${r_start}:$I${r_end})+SUMIF({sh3}!$H${r_start}:$H${r_end},A{cur_r},{sh3}!$J${r_start}:$J${r_end})'
            f_pts = f'C{cur_r}*3+D{cur_r}*1+I{cur_r}'

            s4_rows.append(
                {
                    "height": 23,
                    "cells": [
                        (t_code, team_badge_style(t_code)),
                        (4, 7, f_mj),
                        (0, 7, f_v),
                        (0, 7, f_n),
                        (0, 7, f_d),
                        (0, 7, f_bp),
                        (0, 7, f_bc),
                        (0, 7, f_diff),
                        (0, 7, f_mix),
                        (0, 9, f_pts),
                        ("Calcul auto selon rang", 6),
                    ],
                }
            )
            cur_r += 1

        s4_rows.append({"height": 12, "cells": []})
        cur_r += 1

    wb.add_sheet(
        "04_Classements_Poules",
        s4_rows,
        col_widths={1: 14, 2: 15, 3: 16, 4: 14, 5: 15, 6: 18, 7: 18, 8: 16, 9: 18, 10: 20, 11: 24},
        merges=merges_s4,
        tab_color="059669",
        freeze_row=3,
    )

    # =========================================================================
    # SHEET 5: 05_Speakers_RunOfShow
    # =========================================================================
    s5_rows = [
        {
            "height": 34,
            "cells": [
                ("CONDUCTEUR SPEAKERS, STAND DE SONIDO & AMBIANCE (RUN OF SHOW)", 1)
            ]
            + [("", 1)] * 6,
        },
        {
            "height": 22,
            "cells": [
                (
                    "Inspire du Stand de Sonido [Punto M] de SEVEN : 2 Speakers (1 Table Centrale + 1 Mobile HF) + 1 Regie Son",
                    2,
                )
            ]
            + [("", 2)] * 6,
        },
        {"height": 12, "cells": []},
        {
            "height": 28,
            "cells": [
                ("Heure Exacte", 4),
                ("Sequence / Cue", 4),
                ("Speaker Actif", 4),
                ("Signal Sonore / Regie", 4),
                ("Script & Annonces au Micro", 4),
                ("Interaction Public & Kops", 4),
                ("Action Table de Marque", 4),
            ],
        },
    ]

    speaker_cues = [
        ("13h00", "Ouverture Antenne", "Speaker 1 + 2", "Signal d'ouverture micro", "« Bienvenue a toutes et a tous au complexe sportif de Stanislas Cannes pour les OLYMPIADES 2EME ANNEE. Cinq filieres, six epreuves, un seul trophee. »", "Appel des 5 classes a se regrouper par couleur de dossard", "Verification de la feuille de presence des 5 capitaines"),
        ("13h10", "Presentation #1 : MP", "Speaker 1", "Annonce micro central", "« Dans le couloir bleu royal : voici les 31 etudiants de la filiere MP. »", "Presentation de la delegation MP", "Validation chasubles bleues"),
        ("13h13", "Presentation #2 : PSI", "Speaker 2", "Annonce micro central", "« En vert emeraude : faites du bruit pour les 31 athletes de la PSI. »", "Presentation de la delegation PSI", "Validation chasubles vertes"),
        ("13h16", "Presentation #3 : ECG2", "Speaker 1", "Annonce micro central", "« En or et jaune : la plus grande delegation de 2A avec 42 etudiants, voici l'ECG2. »", "Presentation de la delegation ECG2", "Validation chasubles jaunes"),
        ("13h19", "Presentation #4 : BL2", "Speaker 2", "Annonce micro central", "« En bordeaux : place aux 29 etudiants de la filiere BL2. »", "Presentation de la delegation BL2", "Validation chasubles rouges/bordeaux"),
        ("13h22", "Presentation #5 : STS2", "Speaker 1 + 2", "Annonce micro central", "« En noir et argent : accueillez les 27 etudiants de la filiere STS2. »", "Ovation generale de bienvenue", "Validation chasubles noires"),
        ("13h30", "Gong Bloc 1", "Speaker 1 (Table)", "Gong / Sifflet central", "« Coup d'envoi simultane de la Serie A en Foot, Serie B en Basket, Serie C en Volley. Rappel : les buts feminins comptent double en Foot. »", "Speaker 2 descend au bord du terrain de Foot avec le micro sans fil", "Lancement du chronometre central 25 min"),
        ("14h15", "Flash Buvette & POS", "Speaker 2 (Mobile)", "Annonce micro mobile", "« Entre deux matchs, direction le Point de Vente Principal et la Buvette avec vos Talons Bronce, Plata et Oro. »", "Orientation des equipes exemptes vers la buvette et le Ping-Pong", "Pointage des scores Bloc 1 dans l'onglet 03"),
        ("14h45", "Point Mi-Parcours", "Speaker 1 + 2", "Gong central", "« Fin de la 3eme ronde. Voici le classement general provisoire sur 500 points et l'evaluation des Kops pour le bonus ambiance et fair-play. »", "Encouragements des 5 filieres", "Lecture en direct de l'onglet 01_Dashboard"),
        ("16h00", "Multiplex Finales", "Speaker 1 + 2", "Signal des Finales", "« Debut du Multiplex des Grandes Finales sur les 3 terrains. 100 points en jeu en Foot, Basket et Volley. »", "Public masse autour des 3 terrains centraux", "Suivi point par point des 3 finales"),
        ("16h40", "Finale Relais 4x100m", "Speaker 1 + 2", "Signal de depart starter", "« Tout le stade se rassemble au bord de la piste d'athletisme. Couloir 1 MP, Couloir 2 PSI, Couloir 3 ECG2, Couloir 4 BL2, Couloir 5 STS2. A vos marques, prets... »", "Haie d'honneur des 160 etudiants le long de la ligne droite finale", "Chronometrage et saisie immediate des 70 pts"),
        ("17h05", "Tir a la Corde + Quiz", "Speaker 2 (Centre)", "Sifflet arbitrage", "« Avant le tir a la corde, question flash aux deux capitaines : le premier qui repond juste choisit son cote de pelouse. »", "Decompte collectif 3-2-1", "Attribution des 50 derniers points sportifs"),
        ("17h40", "Remise du Trophee", "Bureau BDE", "Queen - We Are The Champions", "« Avec le total final sur 500 points, la filiere championne des Olympiades 2eme Annee 2026-2027 est... »", "Photo officielle de la promo 2A autour du podium", "Cloture officielle et synchronisation sur le site BDE"),
    ]

    for cue in speaker_cues:
        s5_rows.append(
            {
                "height": 36,
                "cells": [
                    (cue[0], 7),
                    (cue[1], 11 if "Finale" in cue[1] or "Trophée" in cue[1] else 6),
                    (cue[2], 6),
                    (cue[3], 23),
                    (cue[4], 23),
                    (cue[5], 23),
                    (cue[6], 23),
                ],
            }
        )

    wb.add_sheet(
        "05_Speakers_RunOfShow",
        s5_rows,
        col_widths={1: 14, 2: 22, 3: 18, 4: 30, 5: 52, 6: 34, 7: 30},
        merges=["A1:G1", "A2:G2"],
        tab_color="7C3AED",
        freeze_row=4,
    )

    # =========================================================================
    # SHEET 6: 06_Staff_Benevoles_Seven
    # =========================================================================
    s6_rows = [
        {
            "height": 34,
            "cells": [
                ("ARCHITECTURE STAFF & BENEVOLES 1A (MODELE « SEVEN » EN 6 DIVISIONS)", 1)
            ]
            + [("", 1)] * 8,
        },
        {
            "height": 22,
            "cells": [
                (
                    "Pourquoi des benevoles 1A (MPSI, PCSI, ECG1, BL1, STS1) ? Pour permettre aux 160 eleves de 2A de jouer a 100% et garantir un arbitrage neutre.",
                    2,
                )
            ]
            + [("", 2)] * 8,
        },
        {"height": 12, "cells": []},
        {
            "height": 28,
            "cells": [
                ("Code Poste", 4),
                ("Division (Modele SEVEN)", 4),
                ("Poste & Mission Terrain", 4),
                ("Zone Stade", 4),
                ("Shift 1\n(12h30 - 15h15)", 4),
                ("Shift 2\n(15h15 - 18h15)", 4),
                ("Quota Staff", 4),
                ("Competences / Consignes Cles", 4),
                ("Statut Recrutement\n(Formulaire Site BDE)", 4),
            ],
        },
    ]

    staff_posts = [
        ("DIR-01", "1. Division Rectora (Direction)", "Coordinateur General Olympiades", "Table Centrale [Point 3]", "Bureau BDE #1", "Bureau BDE #1", 1, "Tranche les litiges en temps reel, supervise la securite et le timing global", "Confirme Bureau"),
        ("DIR-02", "1. Division Rectora (Direction)", "Scoreur Maitre Web/Excel & Chrono", "Table Centrale [Point 3]", "Bureau BDE #2", "Bureau BDE #2", 1, "Saisit chaque feuille de match sur le site BDE / onglet 03 et communique le classement aux Speakers", "Confirme Bureau"),
        ("SON-01", "2. Stand de Sonido & Speakers", "Speaker 1 (Play-by-Play / Table)", "Stand Son [Point M]", "Speaker BDE #1", "Speaker BDE #1", 1, "Annonce les rotations, le gong des 25 min et les scores", "A confirmer Site"),
        ("SON-02", "2. Stand de Sonido & Speakers", "Speaker 2 (Terrain / Mobile HF)", "Mobile 3 Terrains", "Speaker BDE #2", "Speaker BDE #2", 1, "Micro sans fil : commente les actions en direct et anime les Kops", "A confirmer Site"),
        ("SON-03", "2. Stand de Sonido & Speakers", "Regie Son & Micros", "Stand Son [Point M]", "Benevole Son 1A", "Benevole Son 1A", 1, "Gere les niveaux micros, le gong de rotation et le son de remise du trophee", "Ouvert Form 1A"),
        ("ARB-01", "3. Comunicacion Deportiva (Arbitres)", "Arbitre Central Football + Scoreur", "Arene 1 : Foot", "Binome 1A #1 (MPSI)", "Binome 1A #2 (PCSI)", 2, "Sifflet, chrono 12 min, validation des buts feminins x2 et du bonus mixite", "Ouvert Form 1A"),
        ("ARB-02", "3. Comunicacion Deportiva (Arbitres)", "Arbitre Basketball + Table Marque", "Arene 2 : Basket", "Binome 1A #3 (ECG1)", "Binome 1A #4 (ECG1)", 2, "Chrono 10 min, fautes d'equipe, signalement de la derniere minute", "Ouvert Form 1A"),
        ("ARB-03", "3. Comunicacion Deportiva (Arbitres)", "Arbitre Volleyball + Flip-Score", "Arene 3 : Volley", "Binome 1A #5 (BL1)", "Binome 1A #6 (BL1)", 2, "Sets de 15 pts, controle du filet et des rotations au service", "Ouvert Form 1A"),
        ("ARB-04", "3. Comunicacion Deportiva (Arbitres)", "Responsables Pole Ping-Pong & Piste", "Tables 1-3 puis Piste", "Binome 1A #7 (STS1)", "Binome 1A #8 (MPSI)", 2, "Gerent la Coupe Davis Ping-Pong jusqu'a 16h00 puis placent les couloirs du 4x100m", "Ouvert Form 1A"),
        ("FIN-01", "4. Division Finanzas (Point de Vente)", "Caissiers POS / SumUp & Especes", "Point de Vente Principal", "Tresorier + 1A #9", "Tresorier + 1A #10", 2, "SEUL endroit ou l'argent circule. Encaisse et remet les Talons Bronce / Plata / Oro", "Confirme + 1A"),
        ("CAN-01", "5. Cantina / Quincho (Buvette)", "Equipe Crepes, Snacks & Boissons", "Zone Cantina / Buvette", "3 Benevoles 1A (Shift 1)", "3 Benevoles 1A (Shift 2)", 3, "Zero manipulation de monnaie : echange uniquement les Talons contre nourriture/boissons", "Ouvert Form 1A"),
        ("MED-01", "6. Redes Sociales & Securite", "Photographe / Video Live", "Tout le Stade", "Pole Com 1A #1", "Pole Com 1A #2", 2, "Photos par filiere (sans filmer la caisse, regle SEVEN), photo promo finale", "Ouvert Form 1A"),
        ("SEC-01", "6. Redes Sociales & Securite", "Referent Premiers Soins & Eau", "Poste Secours Central", "Referent Securite BDE", "Referent Securite BDE", 1, "Trousse pharmacie complete (bombe de froid, poches de glace, pansements, sucre, eau)", "Confirme Bureau"),
    ]

    for sp in staff_posts:
        s6_rows.append(
            {
                "height": 30,
                "cells": [
                    (sp[0], 6),
                    (sp[1], 5),
                    (sp[2], 5),
                    (sp[3], 6),
                    (sp[4], 8),
                    (sp[5], 8),
                    (sp[6], 7),
                    (sp[7], 23),
                    (sp[8], 11 if "Confirme" in sp[8] else 20),
                ],
            }
        )

    s6_rows.append(
        {
            "height": 26,
            "cells": [
                ("TOTAL", 10),
                ("6 Divisions Operationnelles (Modele SEVEN)", 10),
                ("13 Postes Types", 10),
                ("Complexe Sportif", 9),
                ("21 Benevoles Shift 1", 9),
                ("21 Benevoles Shift 2", 9),
                (21, 9, "SUM(G5:G17)"),
                ("1 Repas + Boisson (Talon de Plata) offert a chaque benevole 1A", 10),
                ("Formulaire Site Actif", 11),
            ],
        }
    )

    wb.add_sheet(
        "06_Staff_Benevoles_Seven",
        s6_rows,
        col_widths={1: 13, 2: 28, 3: 30, 4: 22, 5: 22, 6: 22, 7: 14, 8: 46, 9: 20},
        merges=["A1:I1", "A2:I2"],
        tab_color="DC2626",
        freeze_row=4,
    )

    # =========================================================================
    # SHEET 7: 07_Budget_Buvette_Talons
    # =========================================================================
    s7_rows = [
        {
            "height": 34,
            "cells": [
                ("BUDGET PREVISIONNEL, CAISSE POS & SYSTEME DE TALONS (MODELE SEVEN)", 1)
            ]
            + [("", 1)] * 6,
        },
        {
            "height": 22,
            "cells": [
                (
                    "Separation stricte Caisse (Point de Vente Principal) vs Distribution (Cantina) • Objectif : Evenement 100% autofinance + Marge BDE",
                    2,
                )
            ]
            + [("", 2)] * 6,
        },
        {"height": 12, "cells": []},
        {
            "height": 26,
            "cells": [("GRILLE DES TALONS & PACKS JOUEURS (POINT DE VENTE PRINCIPAL)", 3)]
            + [("", 3)] * 6,
        },
        {
            "height": 26,
            "cells": [
                ("Code Formule", 4),
                ("Nom du Talon / Pack", 4),
                ("Public Cible", 4),
                ("Contenu Inclus (Echange a la Cantina)", 4),
                ("Prix Unitaire (€)", 4),
                ("Volume Estime", 4),
                ("Recette Totale (€)", 4),
            ],
        },
    ]

    revenues = [
        ("PACK-ADH", "Bracelet Athlete Adherent + Talon Plata", "Adherents BDE 2A (58 inscrits)", "Acces tous tournois + 1 Crepe/Snack sale + 1 Boisson + 1 Cafe/Chocolat", 3.00, 50, 150.00),
        ("PACK-EXT", "Bracelet Athlete Non-Adherent + Talon Plata", "Non-Adherents 2A (MP, PSI, ECG2, BL2, STS2)", "Acces tous tournois + 1 Crepe/Snack sale + 1 Boisson", 5.00, 85, 425.00),
        ("TAL-BRZ", "Talon de Bronce (Unite)", "Joueurs 2A & Supporters 1A", "1 Boisson fraiche (Canette 33cl) OU 1 Crepe sucree / Barre chocolatee", 1.50, 90, 135.00),
        ("TAL-PLT", "Talon de Plata (Combo)", "Joueurs 2A & Supporters 1A", "1 Hot-Dog / Croque-Monsieur + 1 Crepe sucree + 1 Boisson fraiche", 3.50, 75, 262.50),
        ("TAL-ORO", "Talon de Oro (Maxi Pack)", "Filieres / Groupes d'amis", "2 Snacks sales + 2 Crepes + 2 Boissons fraiches", 6.00, 30, 180.00),
    ]

    for idx, rev in enumerate(revenues, start=6):
        s7_rows.append(
            {
                "height": 24,
                "cells": [
                    (rev[0], 6),
                    (rev[1], 5),
                    (rev[2], 5),
                    (rev[3], 5),
                    (rev[4], 13),
                    (rev[5], 8),
                    (rev[6], 13, f"E{idx}*F{idx}"),
                ],
            }
        )

    s7_rows.append(
        {
            "height": 26,
            "cells": [
                ("TOTAL RECETTES", 10),
                ("Encaissement Point de Vente Principal (SumUp + Espèces)", 10),
                ("", 10),
                ("", 10),
                ("", 10),
                (330, 9, "SUM(F6:F10)"),
                (1152.50, 14, "SUM(G6:G10)"),
            ],
        }
    )

    s7_rows.append({"height": 14, "cells": []})
    s7_rows.append(
        {
            "height": 26,
            "cells": [("DEPENSES PREVISIONNELLES (LOGISTIQUE, BUVETTE, SONO & TROPHEES)", 3)]
            + [("", 3)] * 6,
        }
    )
    s7_rows.append(
        {
            "height": 26,
            "cells": [
                ("Code Poste", 4),
                ("Poste de Dépense", 4),
                ("Fournisseur / Source", 4),
                ("Détail & Dimensionnement (Base 160 joueurs + 25 staff)", 4),
                ("Coût Unitaire (€)", 4),
                ("Quantité", 4),
                ("Coût Total (€)", 4),
            ],
        }
    )

    expenses = [
        ("DEP-01", "Boissons Fraîches (Packs Canettes 33cl)", "Metro / Supermarché", "Coca, Ice Tea, Oasis, RedBull/Powerade (~250 canettes + packs d'eau)", 0.55, 260, 143.00),
        ("DEP-02", "Ingrédients Crêpes & Gaufres (Salé/Sucré)", "Metro / Supermarché", "Farine, lait, œufs, Nutella, sucre, confiture, jambon, fromage râpé", 1.20, 95, 114.00),
        ("DEP-03", "Snacks Chauds (Hot-Dogs / Croques) & Barres", "Metro / Boulangerie", "Pains hot-dog, saucisses volaille/bœuf, sauces, Mars/Twix/Snickers", 1.40, 110, 154.00),
        ("DEP-04", "Gobelets, Serviettes, Bracelets & Talons Imprimés", "Papeterie / Stock BDE", "200 bracelets couleurs par filière + planches de Talons Bronce/Plata/Oro", 45.00, 1, 45.00),
        ("DEP-05", "Matériel Sportif & Signalétique Couloirs", "Décathlon / Stock EPS", "Balles Ping-Pong (x36), sifflets (x6), rubalise, chasubles manquantes", 60.00, 1, 60.00),
        ("DEP-06", "Trophée Inter-Filières 2A & Médailles MVP", "Boutique Trophées / Gravure", "1 Grande Coupe Olympiades 2A + 15 Médailles Or/Argent/Bronze + Rubans", 85.00, 1, 85.00),
        ("DEP-07", "Trousse Pharmacie & Froid Sportif", "Pharmacie", "3 Bombes de froid, poches de glace instantanées, strap, compresses", 38.00, 1, 38.00),
    ]

    for idx, exp in enumerate(expenses, start=15):
        s7_rows.append(
            {
                "height": 24,
                "cells": [
                    (exp[0], 6),
                    (exp[1], 5),
                    (exp[2], 6),
                    (exp[3], 5),
                    (exp[4], 13),
                    (exp[5], 8),
                    (exp[6], 13, f"E{idx}*F{idx}"),
                ],
            }
        )

    s7_rows.append(
        {
            "height": 26,
            "cells": [
                ("TOTAL DÉPENSES", 10),
                ("Total Charges Opérationnelles Olympiades 2A", 10),
                ("", 10),
                ("", 10),
                ("", 10),
                ("", 9),
                (639.00, 14, "SUM(G15:G21)"),
            ],
        }
    )

    s7_rows.append(
        {
            "height": 30,
            "cells": [
                ("RÉSULTAT NET BDE", 11),
                ("Excédent Net Prévisionnel reversé à la Trésorerie BDE (Recettes - Dépenses)", 10),
                ("", 10),
                ("", 10),
                ("", 10),
                ("Marge +44,5%", 11),
                (513.50, 14, "G11-G22"),
            ],
        }
    )

    wb.add_sheet(
        "07_Budget_Buvette_Talons",
        s7_rows,
        col_widths={1: 16, 2: 36, 3: 28, 4: 48, 5: 16, 6: 15, 7: 18},
        merges=["A1:G1", "A2:G2", "A4:G4", "A13:G13"],
        tab_color="0D9488",
        freeze_row=5,
    )

    # =========================================================================
    # SHEET 8: 08_Effectifs_2A_Officiels (All 160 2nd-year students)
    # =========================================================================
    s8_rows = [
        {
            "height": 34,
            "cells": [
                ("LISTE OFFICIELLE DES 160 ETUDIANTS DE 2EME ANNEE (CHECK-IN JOUR J)", 1)
            ]
            + [("", 1)] * 8,
        },
        {
            "height": 22,
            "cells": [
                (
                    "Données extraites de listes-classes-26-27.xlsx & bde-26-27.xlsx • Pointage d'entrée, vérification Adhésion BDE et affectation Sport",
                    2,
                )
            ]
            + [("", 2)] * 8,
        },
        {"height": 12, "cells": []},
        {
            "height": 28,
            "cells": [
                ("ID 2A", 4),
                ("Filière / Équipe", 4),
                ("N° Classe", 4),
                ("Nom", 4),
                ("Prénom", 4),
                ("Genre", 4),
                ("Adhérent BDE ?", 4),
                ("Tarif Pack Jour J", 4),
                ("Pointage / Sport Principal", 4),
            ],
        },
    ]

    idx_2a = 1
    for cl in ["MP", "PSI", "ECG2", "BL2", "STS2"]:
        for st in students_by_class.get(cl, []):
            is_adh = st["adhere"] == "Oui"
            tarif_str = "3,00 € (Adhérent)" if is_adh else "5,00 € (Non-Adhérent)"
            s8_rows.append(
                {
                    "height": 20,
                    "cells": [
                        (f"2A-{idx_2a:03d}", 6),
                        (cl, team_badge_style(cl)),
                        (st["num"], 6),
                        (st["nom"], 5),
                        (st["prenom"], 5),
                        (st["genre"], 6),
                        (st["adhere"], 11 if is_adh else 12),
                        (tarif_str, 6),
                        ("À pointer (Foot / Basket / Volley / Ping)", 8),
                    ],
                }
            )
            idx_2a += 1

    wb.add_sheet(
        "08_Effectifs_2A_Officiels",
        s8_rows,
        col_widths={1: 12, 2: 16, 3: 12, 4: 24, 5: 20, 6: 10, 7: 16, 8: 22, 9: 34},
        merges=["A1:I1", "A2:I2"],
        tab_color="2563EB",
        freeze_row=4,
    )

    # =========================================================================
    # SHEET 9: 09_Vivier_Benevoles_1A (109 BDE Members in 1A for recruitment)
    # =========================================================================
    s9_rows = [
        {
            "height": 34,
            "cells": [
                ("VIVIER DE RECRUTEMENT BENEVOLES 1ERE ANNEE (189 ELEVES 1A DONT 109 ADHERENTS)", 1)
            ]
            + [("", 1)] * 7,
        },
        {
            "height": 22,
            "cells": [
                (
                    "Cible prioritaire du Formulaire Benevoles sur le site BDE (MPSI, PCSI, ECG1, BL1, STS1) pour assurer l'arbitrage neutre, la buvette et le son",
                    2,
                )
            ]
            + [("", 2)] * 7,
        },
        {"height": 12, "cells": []},
        {
            "height": 28,
            "cells": [
                ("ID 1A", 4),
                ("Classe 1A", 4),
                ("N° Classe", 4),
                ("Nom", 4),
                ("Prenom", 4),
                ("Genre", 4),
                ("Adherent BDE ?", 4),
                ("Poste Benevole Souhaite (Import Site BDE)", 4),
            ],
        },
    ]

    idx_1a = 1
    for cl in ["MPSI", "PCSI", "ECG1", "BL1", "STS1"]:
        for st in students_by_class.get(cl, []):
            is_adh = st["adhere"] == "Oui"
            s9_rows.append(
                {
                    "height": 20,
                    "cells": [
                        (f"1A-{idx_1a:03d}", 6),
                        (cl, 6),
                        (st["num"], 6),
                        (st["nom"], 5),
                        (st["prenom"], 5),
                        (st["genre"], 6),
                        (st["adhere"], 11 if is_adh else 6),
                        ("", 8),
                    ],
                }
            )
            idx_1a += 1

    wb.add_sheet(
        "09_Vivier_Benevoles_1A",
        s9_rows,
        col_widths={1: 12, 2: 14, 3: 12, 4: 24, 5: 20, 6: 10, 7: 16, 8: 40},
        merges=["A1:H1", "A2:H2"],
        tab_color="9333EA",
        freeze_row=4,
    )

    wb.save(OUTPUT_XLSX)
    print(f"Successfully generated {OUTPUT_XLSX} with {len(wb.sheets)} sheets.")


if __name__ == "__main__":
    generate_workbook()
