// Marking guide, GBHS Form 4 Arts and Science, second sequence 2026-2027 (35 MCQs). Reads the questions dumped by exams_seq2.js (DUMPF4).
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, WidthType, BorderStyle, ShadingType, VerticalAlign, Footer, PageNumber } = require('docx');
const Q = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const OUT = process.argv[3];
const FONT = 'Times New Roman', W = 10466; const ln = { style: BorderStyle.SINGLE, size: 4, color: '808080' };
const BOX = { top: ln, bottom: ln, left: ln, right: ln, insideHorizontal: ln, insideVertical: ln };
const runs = (t, o = {}) => String(t).split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((s) => new TextRun({ text: s.startsWith('**') ? s.slice(2, -2) : s, bold: s.startsWith('**') || o.bold, italics: o.italics, font: FONT, size: o.size || 22, color: o.color }));
const P = (t, o = {}) => new Paragraph({ alignment: o.align, keepNext: o.keepNext, spacing: { before: o.before || 0, after: o.after === undefined ? 50 : o.after }, children: runs(t, o) });
const cell = (t, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, margins: { top: 40, bottom: 40, left: 80, right: 80 }, verticalAlign: VerticalAlign.CENTER,
  shading: o.shade ? { fill: o.shade, type: ShadingType.CLEAR, color: 'auto' } : undefined, children: [P(t, { after: 0, size: 20, bold: o.bold, align: o.align })] });
const widths = [700, 5400, 3266, 1100];
const rows = (qs, off) => qs.map((q, i) => new TableRow({ cantSplit: true, children: [cell(String(i + 1 + off), widths[0], { align: AlignmentType.CENTER, bold: true }), cell(q[0], widths[1]),
  cell(`**${'ABCD'[q[2]]}.** ${q[1][q[2]]}`, widths[2]), cell('1', widths[3], { align: AlignmentType.CENTER })] }));
const tbl = (qs, off) => new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: widths, borders: BOX, rows: [
  new TableRow({ tableHeader: true, children: ['N°', 'Question', 'Correct answer', 'Marks'].map((h, i) => cell(h, widths[i], { shade: 'D9E2F3', bold: true, align: i === 0 || i === 3 ? AlignmentType.CENTER : undefined })) }), ...rows(qs, off)] });
const all = Q.phys.concat(Q.hum);
const keyLine = all.map((q, i) => `${i + 1}${'ABCD'[q[2]]}`).join('  ');
const body = [
  P('**GOVERNMENT BILINGUAL HIGH SCHOOL GAROUA – GEOGRAPHY DEPARTMENT**', { align: AlignmentType.CENTER, size: 22, after: 20 }),
  P('**MARKING GUIDE – FORM FOUR ARTS AND SCIENCE**', { align: AlignmentType.CENTER, size: 28, after: 20, color: '1F3864' }),
  P('Second Sequence Evaluation, School Year 2026-2027  •  Duration: 1 hour  •  35 MCQs  •  Teachers: Mme ASTHA Noura and Mr KAMDEM Emmanuel', { align: AlignmentType.CENTER, size: 19, italics: true, after: 60 }),
  P('**Distribution of marks:** 35 questions × 1 mark = 35 marks, converted to **20 marks** (mark out of 20 = marks obtained × 20 ÷ 35, to the nearest half mark). Section A: Physical Geography (questions 1 to 20); Section B: Human Geography (questions 21 to 35). One answer per question; two letters marked, or a wrong letter, scores 0.', { size: 20, after: 60 }),
  P('**Answer key:** ' + keyLine, { size: 21, after: 80 }),
  P('**SECTION A: PHYSICAL GEOGRAPHY (questions 1 to 20, 20 marks)**', { size: 23, before: 80, after: 40, color: '1F3864', keepNext: true }),
  tbl(Q.phys, 0),
  P('**SECTION B: HUMAN GEOGRAPHY (questions 21 to 35, 15 marks)**', { size: 23, before: 160, after: 40, color: '1F3864', keepNext: true }),
  tbl(Q.hum, 20),
  P('**Conversion table (marks obtained out of 35 → mark out of 20)**', { size: 22, before: 160, after: 40, keepNext: true }),
];
const conv = []; for (let k = 0; k <= 35; k += 1) conv.push(k);
const cw = Array(6).fill(1744); const cr = [];
for (let r = 0; r < 6; r++) cr.push(new TableRow({ children: cw.map((w, c) => { const n = r * 6 + c; return cell(n <= 35 ? `${n}/35 → ${(Math.round(n * 20 / 35 * 2) / 2).toFixed(1)}/20` : '', w, { align: AlignmentType.CENTER }); }) }));
body.push(new Table({ width: { size: 10464, type: WidthType.DXA }, columnWidths: cw, borders: BOX, rows: cr }));
const doc = new Document({ styles: { default: { document: { run: { font: FONT, size: 22 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 800, bottom: 800, left: 720, right: 720 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'GBHS Garoua – Form Four Arts and Science – Marking guide, second sequence 2026-2027 – Page ', font: FONT, size: 16 }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16 })] })] }) },
    children: body }] });
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(OUT + '/F4_Marking_Guide_Seq2_GBHS_2026-2027.docx', b); console.log('ok'); });
