const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const SHEET_NAME = 'Evaluation Form'

/** One category's heading and its questions' text, in order. */
export interface EvaluationQuestionExportGroup {
  category: string
  hint?: string
  questions: string[]
}

/** One rating column of the form (shown highest first, as on Civil Service rating forms). */
export interface EvaluationRatingLabel {
  value: number
  label: string
}

/** Escapes text for XML and drops the control characters Excel refuses to open. */
function xmlText(value: string): string {
  return value
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// ─── Styles ─────────────────────────────────────────────────────────────────

/** cellXfs indexes in STYLES. */
const S = {
  org: 1, // bold, centred
  orgSub: 2, // centred
  title: 3, // bold 14, centred
  label: 4, // bold, bottom-aligned
  fill: 5, // blank line to write on (bottom border)
  note: 6, // wrapped text
  th: 7, // table header: bold, centred, grey, boxed, wrapped
  category: 8, // category row: bold, light grey, boxed
  num: 9, // item number: centred, boxed
  question: 10, // question: wrapped, boxed
  box: 11, // rating box: centred, boxed
  total: 12, // average label: bold, right, boxed
  caption: 13, // signature caption: small, centred, line above
  captionSub: 14, // small italic, centred
} as const

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\
<fonts count="7">\
<font><sz val="10"/><name val="Calibri"/></font>\
<font><b/><sz val="11"/><name val="Calibri"/></font>\
<font><sz val="10"/><name val="Calibri"/></font>\
<font><b/><sz val="14"/><name val="Calibri"/></font>\
<font><b/><sz val="10"/><name val="Calibri"/></font>\
<font><i/><sz val="9"/><name val="Calibri"/></font>\
<font><sz val="9"/><name val="Calibri"/></font>\
</fonts>\
<fills count="4">\
<fill><patternFill patternType="none"/></fill>\
<fill><patternFill patternType="gray125"/></fill>\
<fill><patternFill patternType="solid"><fgColor rgb="FFD9D9D9"/><bgColor indexed="64"/></patternFill></fill>\
<fill><patternFill patternType="solid"><fgColor rgb="FFF2F2F2"/><bgColor indexed="64"/></patternFill></fill>\
</fills>\
<borders count="4">\
<border><left/><right/><top/><bottom/><diagonal/></border>\
<border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border>\
<border><left/><right/><top/><bottom style="thin"/><diagonal/></border>\
<border><left/><right/><top style="thin"/><bottom/><diagonal/></border>\
</borders>\
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>\
<cellXfs count="15">\
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>\
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\
<xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="bottom"/></xf>\
<xf numFmtId="0" fontId="2" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="bottom"/></xf>\
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>\
<xf numFmtId="0" fontId="4" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>\
<xf numFmtId="0" fontId="4" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>\
<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>\
<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>\
<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\
<xf numFmtId="0" fontId="4" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>\
<xf numFmtId="0" fontId="6" fillId="0" borderId="3" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>\
<xf numFmtId="0" fontId="5" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>\
</cellXfs>\
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>\
</styleSheet>`

// ─── Sheet builder ──────────────────────────────────────────────────────────

/** A: No. · B–C: question (merged) · D–H: rating boxes. Widths in Excel character units. */
const COL_WIDTHS = [5, 20, 40, 11, 11, 11, 11, 11]
const LAST_COL = COL_WIDTHS.length
const QUESTION_CHARS_PER_LINE = 65
const FULL_WIDTH_CHARS_PER_LINE = 120
const LINE_HEIGHT = 13.5

const colName = (col: number) => String.fromCharCode(64 + col)
const cellRef = (row: number, col: number) => `${colName(col)}${row}`

/** Excel doesn't auto-fit rows with merged cells: estimate the height from the text length. */
function wrappedHeight(text: string, charsPerLine: number, min = 0): number {
  const lines = Math.max(1, Math.ceil(text.length / charsPerLine))
  return Math.max(min, lines * LINE_HEIGHT + 4)
}

interface SheetCell {
  text?: string
  style: number
}

/** Writes rows top to bottom; `row` is the current (1-based) row. */
class SheetBuilder {
  private rows = new Map<number, { height?: number; cells: Map<number, SheetCell> }>()
  private merges: string[] = []
  row = 1

  private rowOf(r: number) {
    let entry = this.rows.get(r)
    if (!entry) {
      entry = { cells: new Map() }
      this.rows.set(r, entry)
    }
    return entry
  }

  /** `text` in column c1 of the current row; every cell c1..c2 gets the style (so borders print) and they merge. */
  put(c1: number, c2: number, text: string | undefined, style: number) {
    const entry = this.rowOf(this.row)
    for (let c = c1; c <= c2; c++) entry.cells.set(c, { text: c === c1 ? text : undefined, style })
    if (c2 > c1) this.merge(`${cellRef(this.row, c1)}:${cellRef(this.row, c2)}`)
  }

  merge(range: string) {
    this.merges.push(range)
  }

  height(h: number) {
    this.rowOf(this.row).height = h
  }

  next(skip = 1) {
    this.row += skip
  }

  /** The worksheet part, the print area (rows used) and the rows to repeat on every printed page. */
  build(repeatRows: [number, number]) {
    const lastRow = Math.max(...this.rows.keys())
    const sheetData = [...this.rows.entries()]
      .sort(([a], [b]) => a - b)
      .map(([r, { height, cells }]) => {
        const attrs = height ? ` ht="${height}" customHeight="1"` : ''
        const cellXml = [...cells.entries()]
          .sort(([a], [b]) => a - b)
          .map(([c, { text, style }]) =>
            text
              ? `<c r="${cellRef(r, c)}" t="inlineStr" s="${style}"><is><t xml:space="preserve">${xmlText(text)}</t></is></c>`
              : `<c r="${cellRef(r, c)}" s="${style}"/>`,
          )
          .join('')
        return `<row r="${r}"${attrs}>${cellXml}</row>`
      })
      .join('')
    const cols = COL_WIDTHS.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')
    const merges = this.merges.length
      ? `<mergeCells count="${this.merges.length}">${this.merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>`
      : ''
    const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\
<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>\
<sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews>\
<sheetFormatPr defaultRowHeight="15"/>\
<cols>${cols}</cols>\
<sheetData>${sheetData}</sheetData>${merges}\
<printOptions horizontalCentered="1"/>\
<pageMargins left="0.5" right="0.5" top="0.5" bottom="0.6" header="0.3" footer="0.3"/>\
<pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/>\
<headerFooter><oddFooter>&amp;R&amp;8Page &amp;P of &amp;N</oddFooter></headerFooter>\
</worksheet>`
    const sheetRef = `'${SHEET_NAME}'`
    return {
      sheet,
      printArea: `${sheetRef}!$A$1:$${colName(LAST_COL)}$${lastRow}`,
      printTitles: `${sheetRef}!$${repeatRows[0]}:$${repeatRows[1]}`,
    }
  }
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']
const FILL_FIELDS = ['Name of Beneficiary:', 'Office Assigned:', 'Evaluation Period:', 'Date of Evaluation:']

/**
 * The printable GIP evaluation form: office header, blank fields (name, office, period, date), each category's
 * questions with rating boxes and an average row, overall and adjectival rating, remarks and signature lines.
 */
function buildFormSheet(groups: EvaluationQuestionExportGroup[], ratings: EvaluationRatingLabel[]) {
  const b = new SheetBuilder()
  const firstRatingCol = LAST_COL - ratings.length + 1
  const lastTextCol = firstRatingCol - 1
  const fullRow = (text: string, style: number) => b.put(1, LAST_COL, text, style)
  const ratingRow = (label: string) => {
    b.put(1, lastTextCol, label, S.total)
    b.put(firstRatingCol, LAST_COL, '', S.box)
    b.height(20)
    b.next()
  }

  // ─── Header ───
  fullRow('Republic of the Philippines', S.orgSub)
  b.next()
  fullRow('Province of Agusan del Sur', S.orgSub)
  b.next()
  fullRow('PROVINCIAL PUBLIC EMPLOYMENT SERVICE OFFICE', S.org)
  b.next(2)
  fullRow('GIP BENEFICIARY PERFORMANCE EVALUATION', S.title)
  b.height(22)
  b.next(2)

  // ─── Fillable fields ───
  for (const label of FILL_FIELDS) {
    b.put(1, 2, label, S.label)
    b.put(3, LAST_COL, '', S.fill)
    b.height(20)
    b.next()
  }
  b.next()

  // ─── Instructions + rating scale ───
  const instructions =
    'Instructions: Rate the beneficiary on each item by putting a check (✓) in the box of the rating that applies.'
  fullRow(instructions, S.note)
  b.height(wrappedHeight(instructions, FULL_WIDTH_CHARS_PER_LINE))
  b.next()
  const scale = `Rating scale: ${ratings.map((r) => `${r.value} – ${r.label}`).join('     ')}`
  fullRow(scale, S.note)
  b.height(wrappedHeight(scale, FULL_WIDTH_CHARS_PER_LINE))
  b.next(2)

  // ─── Questions table (its two header rows repeat on every printed page) ───
  const headStart = b.row
  b.put(1, 1, 'No.', S.th)
  b.put(2, lastTextCol, 'Criteria', S.th)
  b.put(firstRatingCol, LAST_COL, 'Rating', S.th)
  b.next()
  b.put(1, 1, '', S.th)
  b.put(2, lastTextCol, '', S.th)
  ratings.forEach((r, i) => b.put(firstRatingCol + i, firstRatingCol + i, `${r.value}\n${r.label}`, S.th))
  b.height(42)
  const headEnd = b.row
  b.merge(`A${headStart}:A${headEnd}`)
  b.merge(`B${headStart}:${colName(lastTextCol)}${headEnd}`)
  b.next()

  groups.forEach((group, k) => {
    fullRow(`${ROMAN[k] ?? k + 1}. ${group.category.toUpperCase()}${group.hint ? ` — ${group.hint}` : ''}`, S.category)
    b.height(18)
    b.next()
    group.questions.forEach((question, i) => {
      b.put(1, 1, `${i + 1}`, S.num)
      b.put(2, lastTextCol, question, S.question)
      for (let c = firstRatingCol; c <= LAST_COL; c++) b.put(c, c, '', S.box)
      b.height(wrappedHeight(question, QUESTION_CHARS_PER_LINE, 20))
      b.next()
    })
    ratingRow(`Average Rating (${group.category})`)
  })
  ratingRow('OVERALL AVERAGE RATING')
  ratingRow('Adjectival Rating')
  b.next()

  // ─── Remarks ───
  fullRow('Remarks / Comments:', S.label)
  b.next()
  for (let i = 0; i < 3; i++) {
    fullRow('', S.fill)
    b.height(20)
    b.next()
  }
  b.next()

  // ─── Signatures: A–C left, D–H right ───
  const split = 3
  b.put(1, split, 'Evaluated by:', S.label)
  b.put(split + 1, LAST_COL, 'Conforme:', S.label)
  b.next(3)
  b.put(1, split, 'Signature over Printed Name', S.caption)
  b.put(split + 1, LAST_COL, 'Signature over Printed Name', S.caption)
  b.next()
  b.put(1, split, 'Supervisor', S.captionSub)
  b.put(split + 1, LAST_COL, 'GIP Beneficiary', S.captionSub)
  b.next(2)
  b.put(1, 1, 'Date:', S.label)
  b.put(2, split, '', S.fill)
  b.put(split + 1, split + 1, 'Date:', S.label)
  b.put(split + 2, LAST_COL, '', S.fill)
  b.height(20)

  return b.build([headStart, headEnd])
}

// ─── Package parts ──────────────────────────────────────────────────────────

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`

const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`

const WORKBOOK_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`

function workbookXml(printArea: string, printTitles: string): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\
<sheets><sheet name="${xmlText(SHEET_NAME)}" sheetId="1" r:id="rId1"/></sheets>\
<definedNames>\
<definedName name="_xlnm.Print_Area" localSheetId="0">${xmlText(printArea)}</definedName>\
<definedName name="_xlnm.Print_Titles" localSheetId="0">${xmlText(printTitles)}</definedName>\
</definedNames></workbook>`
}

/** The printable evaluation form (.xlsx) for the given categories, questions and rating columns. */
export async function buildEvaluationQuestionsXlsx(
  groups: EvaluationQuestionExportGroup[],
  ratings: EvaluationRatingLabel[],
): Promise<Blob> {
  const { default: JSZip } = await import('jszip')
  const { sheet, printArea, printTitles } = buildFormSheet(groups, ratings)
  const zip = new JSZip()
  zip.file('[Content_Types].xml', CONTENT_TYPES)
  zip.file('_rels/.rels', ROOT_RELS)
  zip.file('xl/workbook.xml', workbookXml(printArea, printTitles))
  zip.file('xl/_rels/workbook.xml.rels', WORKBOOK_RELS)
  zip.file('xl/styles.xml', STYLES)
  zip.file('xl/worksheets/sheet1.xml', sheet)
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: XLSX_MIME })
}

/** `GIP-Evaluation-Form-2026-12-11.xlsx` (ISO date in file names, DESIGN.md §3.1). */
export function evaluationQuestionsFileName(today: Date = new Date()): string {
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  return `GIP-Evaluation-Form-${iso}.xlsx`
}

/** Builds the printable evaluation form and downloads it. */
export async function downloadEvaluationQuestionsXlsx(
  groups: EvaluationQuestionExportGroup[],
  ratings: EvaluationRatingLabel[],
): Promise<void> {
  const blob = await buildEvaluationQuestionsXlsx(groups, ratings)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = evaluationQuestionsFileName()
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
