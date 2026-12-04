const PDFDocument = require('pdfkit');
const { normalizeUnicodeForLatex } = require('../utils/latexEscape');

const printable = (value) => normalizeUnicodeForLatex(value ?? '');
const BLUE = '#2563eb';
const GREY = '#64748b';

const answerLineCount = (type) => {
  if (type === 'MCQ') return 0;
  if (type === 'ShortAnswer') return 3;
  if (type === 'MediumAnswer') return 5;
  return 8;
};

/** A self-contained PDF path for hosts where the external LaTeX compiler fails. */
const buildQuestionPaperPdfFallback = (session) => new Promise((resolve, reject) => {
  const doc = new PDFDocument({ size: 'A4', margin: 54 });
  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));
  doc.on('error', reject);
  doc.on('end', () => resolve(Buffer.concat(chunks)));

  const pageBottom = () => doc.page.height - doc.page.margins.bottom;
  const ensureSpace = (height) => {
    if (doc.y + height > pageBottom()) doc.addPage();
  };

  doc.font('Helvetica-Bold').fontSize(18).fillColor('#0f172a')
    .text(printable(session.examTitle || 'Examination Paper'), { align: 'center' });
  doc.moveDown(0.25);
  if (session.subject) {
    doc.font('Helvetica').fontSize(11).fillColor(GREY)
      .text(printable(session.subject), { align: 'center' });
  }
  doc.moveDown(0.3);
  doc.font('Helvetica-Bold').fontSize(12).fillColor(BLUE)
    .text('Question Paper', { align: 'center' });
  doc.moveDown(0.6);
  doc.font('Helvetica').fontSize(9).fillColor('#334155')
    .text(`Marks: ${session.totalMarks ?? 0}    Duration: ${session.durationMinutes ?? 90} min    Questions: ${session.questionCount ?? session.questions?.length ?? 0}`,
      { align: 'center' });
  doc.moveDown(1);
  doc.font('Helvetica-Bold').fontSize(11).fillColor(BLUE).text('General Instructions');
  doc.font('Helvetica').fontSize(9).fillColor('#334155')
    .text('Read all questions carefully. Write answers clearly. Marks are shown for each question. All questions are compulsory unless stated otherwise.');
  doc.moveDown(1);

  for (const [index, question] of (session.questions || []).entries()) {
    ensureSpace(70);
    const marks = Number(question.marks) || 0;
    const label = `Q${index + 1}.  ${printable(question.type || 'Question')}  [${marks} mark${marks === 1 ? '' : 's'}]`;
    doc.font('Helvetica-Bold').fontSize(10).fillColor(BLUE).text(label);
    if (question.topicName) {
      doc.font('Helvetica').fontSize(8).fillColor(GREY).text(printable(question.topicName));
    }
    doc.moveDown(0.25);
    doc.font('Helvetica').fontSize(10).fillColor('#0f172a')
      .text(printable(question.questionText), { lineGap: 2 });

    if (question.type === 'MCQ' && question.options?.length) {
      doc.moveDown(0.3);
      question.options.forEach((option, optionIndex) => {
        doc.font('Helvetica').fontSize(9).fillColor('#334155')
          .text(`(${String.fromCharCode(97 + optionIndex)}) ${printable(option)}`, { indent: 12 });
      });
    } else {
      doc.moveDown(0.4);
      for (let line = 0; line < answerLineCount(question.type); line += 1) {
        ensureSpace(23);
        const y = doc.y + 12;
        doc.strokeColor('#cbd5e1').lineWidth(0.5)
          .moveTo(doc.page.margins.left, y)
          .lineTo(doc.page.width - doc.page.margins.right, y).stroke();
        doc.y = y + 11;
      }
    }
    doc.moveDown(0.9);
  }

  doc.end();
});

module.exports = { buildQuestionPaperPdfFallback };
