const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const SHEET_NAME = 'Evaluation Form'

/** One category's heading and its questions' text, in order. */
export interface EvaluationQuestionExportGroup {
  category: string
  hint?: string
  questions: string[]
}

/** A PNG logo for the form header, with its pixel size (for the aspect ratio). */
export interface EvaluationFormLogo {
  data: ArrayBuffer
  width: number
  height: number
}

/** The header logos: the province's seal top-left, the PESO logo top-right. */
export interface EvaluationFormLogos {
  left?: EvaluationFormLogo
  right?: EvaluationFormLogo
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

  /**
   * The worksheet part, the print area (rows used) and the rows to repeat on every printed page.
   * `withDrawing` links the sheet to `xl/drawings/drawing1.xml` (relationship `rId1`) for the header logos.
   */
  build(repeatRows: [number, number], withDrawing = false) {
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
${withDrawing ? '<drawing r:id="rId1"/>' : ''}\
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
 * questions with rating boxes and an average row, overall and adjectival rating, remarks and the supervisor's signature line.
 */
function buildFormSheet(groups: EvaluationQuestionExportGroup[], ratings: EvaluationRatingLabel[], withLogos = false) {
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
  // "Criteria" spans B–C over both rows: style each cell one by one so the only merge is the two-row one below
  // (a per-row B:C merge inside it overlaps, and Excel then repairs the file and drops every merge).
  const criteriaCells = (text: string) => {
    for (let c = 2; c <= lastTextCol; c++) b.put(c, c, c === 2 ? text : '', S.th)
  }
  b.put(1, 1, 'No.', S.th)
  criteriaCells('Criteria')
  b.put(firstRatingCol, LAST_COL, 'Rating', S.th)
  b.next()
  b.put(1, 1, '', S.th)
  criteriaCells('')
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

  // ─── Signature: the evaluating supervisor only, in A–C (no beneficiary signatory) ───
  const split = 3
  b.put(1, split, 'Evaluated by:', S.label)
  b.next(3)
  b.put(1, split, 'Signature over Printed Name', S.caption)
  b.next()
  b.put(1, split, 'Supervisor', S.captionSub)
  b.next(2)
  b.put(1, 1, 'Date:', S.label)
  b.put(2, split, '', S.fill)
  b.height(20)

  return b.build([headStart, headEnd], withLogos)
}

// ─── Header logos (drawing part) ────────────────────────────────────────────

const EMU_PER_PX = 9525
const EMU_PER_PT = 12700
/** The logos sit in the four header rows (3 text rows + 1 blank, 15 pt each), 54 pt tall with a 3 pt top gap. */
const LOGO_HEIGHT_EMU = 54 * EMU_PER_PT
const LOGO_TOP_EMU = 3 * EMU_PER_PT

/** Excel's on-screen pixel width of a column `width` characters wide (Calibri 11, 7 px per character). */
const colWidthPx = (width: number) => Math.trunc(((width * 7 + 5) / 7) * 256) / 256 * 7

/** One picture anchored at a cell (0-based column/row) with an offset, sized to `LOGO_HEIGHT_EMU` tall. */
function logoAnchor(id: number, col: number, colOffEmu: number, widthEmu: number): string {
  return `<xdr:oneCellAnchor>\
<xdr:from><xdr:col>${col}</xdr:col><xdr:colOff>${Math.round(colOffEmu)}</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>${LOGO_TOP_EMU}</xdr:rowOff></xdr:from>\
<xdr:ext cx="${Math.round(widthEmu)}" cy="${LOGO_HEIGHT_EMU}"/>\
<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${id + 1}" name="Logo ${id}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>\
<xdr:blipFill><a:blip r:embed="rId${id}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>\
<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${Math.round(widthEmu)}" cy="${LOGO_HEIGHT_EMU}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr>\
</xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`
}

/**
 * Distance (px) from the sheet's centre to each logo's inner edge: half the widest header line ("PROVINCIAL PUBLIC
 * EMPLOYMENT SERVICE OFFICE", bold 11 pt ≈ 315 px) plus a small gap, so the logos flank the centred header text.
 */
const LOGO_INNER_EDGE_PX = 175

/** The 0-based column holding pixel `x` (from the sheet's left edge) and the offset into it, in EMU. */
function cellAtPx(x: number): { col: number; offEmu: number } {
  let left = 0
  for (let c = 0; c < LAST_COL; c++) {
    const width = colWidthPx(COL_WIDTHS[c]!)
    if (x < left + width || c === LAST_COL - 1) return { col: c, offEmu: Math.max(0, x - left) * EMU_PER_PX }
    left += width
  }
  return { col: 0, offEmu: 0 }
}

/** The drawing part and its relationships: `left` and `right` on either side of the centred header text. */
function logoDrawing(logos: { left?: EvaluationFormLogo; right?: EvaluationFormLogo }) {
  const pictures: { anchor: string; target: string }[] = []
  const widthPx = (logo: EvaluationFormLogo) => (LOGO_HEIGHT_EMU * logo.width) / logo.height / EMU_PER_PX
  const centre = COL_WIDTHS.reduce((sum, w) => sum + colWidthPx(w), 0) / 2
  const place = (logo: EvaluationFormLogo, x: number, target: string) => {
    const id = pictures.length + 1
    const { col, offEmu } = cellAtPx(Math.max(0, x))
    pictures.push({ anchor: logoAnchor(id, col, offEmu, widthPx(logo) * EMU_PER_PX), target })
  }
  if (logos.left) place(logos.left, centre - LOGO_INNER_EDGE_PX - widthPx(logos.left), 'logo-left.png')
  if (logos.right) place(logos.right, centre + LOGO_INNER_EDGE_PX, 'logo-right.png')
  const drawing = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\
${pictures.map((p) => p.anchor).join('')}</xdr:wsDr>`
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\
${pictures.map((p, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${p.target}"/>`).join('')}\
</Relationships>`
  return { drawing, rels }
}

const SHEET_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>`

// ─── Package parts ──────────────────────────────────────────────────────────

function contentTypes(withLogos: boolean): string {
  const png = withLogos ? '<Default Extension="png" ContentType="image/png"/>' : ''
  const drawing = withLogos
    ? '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>'
    : ''
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${png}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${drawing}</Types>`
}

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

/**
 * The printable evaluation form (.xlsx) for the given categories, questions and rating columns, with the header
 * logos when given (Agusan del Sur top-left, PESO top-right).
 */
export async function buildEvaluationQuestionsXlsx(
  groups: EvaluationQuestionExportGroup[],
  ratings: EvaluationRatingLabel[],
  logos: EvaluationFormLogos = {},
): Promise<Blob> {
  const { default: JSZip } = await import('jszip')
  const withLogos = Boolean(logos.left || logos.right)
  const { sheet, printArea, printTitles } = buildFormSheet(groups, ratings, withLogos)
  const zip = new JSZip()
  zip.file('[Content_Types].xml', contentTypes(withLogos))
  zip.file('_rels/.rels', ROOT_RELS)
  zip.file('xl/workbook.xml', workbookXml(printArea, printTitles))
  zip.file('xl/_rels/workbook.xml.rels', WORKBOOK_RELS)
  zip.file('xl/styles.xml', STYLES)
  zip.file('xl/worksheets/sheet1.xml', sheet)
  if (withLogos) {
    const { drawing, rels } = logoDrawing(logos)
    zip.file('xl/worksheets/_rels/sheet1.xml.rels', SHEET_RELS)
    zip.file('xl/drawings/drawing1.xml', drawing)
    zip.file('xl/drawings/_rels/drawing1.xml.rels', rels)
    if (logos.left) zip.file('xl/media/logo-left.png', logos.left.data)
    if (logos.right) zip.file('xl/media/logo-right.png', logos.right.data)
  }
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: XLSX_MIME })
}

/** Fetches a PNG from the app's public folder with its pixel size; `undefined` if it can't be loaded. */
async function loadLogo(path: string): Promise<EvaluationFormLogo | undefined> {
  try {
    const response = await fetch(path)
    if (!response.ok) return undefined
    const data = await response.arrayBuffer()
    const bitmap = await createImageBitmap(new Blob([data], { type: 'image/png' }))
    const logo = { data, width: bitmap.width, height: bitmap.height }
    bitmap.close()
    return logo
  } catch {
    return undefined
  }
}

/** `GIP-Evaluation-Form-2026-12-11.xlsx` (ISO date in file names, DESIGN.md §3.1). */
export function evaluationQuestionsFileName(today: Date = new Date()): string {
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  return `GIP-Evaluation-Form-${iso}.xlsx`
}

/** Builds the printable evaluation form (with the header logos, when they load) and downloads it. */
export async function downloadEvaluationQuestionsXlsx(
  groups: EvaluationQuestionExportGroup[],
  ratings: EvaluationRatingLabel[],
): Promise<void> {
  const [left, right] = await Promise.all([loadLogo('/agsur.png'), loadLogo('/pesologo.png')])
  const blob = await buildEvaluationQuestionsXlsx(groups, ratings, { left, right })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = evaluationQuestionsFileName()
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
