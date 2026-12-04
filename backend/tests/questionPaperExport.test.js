jest.mock('../models/ExamSession', () => ({ findById: jest.fn() }));
jest.mock('../services/latexCompileService', () => ({ compileLatexToPdf: jest.fn() }));

const ExamSession = require('../models/ExamSession');
const { compileLatexToPdf } = require('../services/latexCompileService');
const { exportQuestionPaper } = require('../controllers/sessionController');

test('question paper remains downloadable when LaTeX compilation fails', async () => {
  const teacherId = '507f1f77bcf86cd799439011';
  const sessionId = '507f1f77bcf86cd799439012';
  ExamSession.findById.mockResolvedValue({
    teacherId, examTitle: 'Physics Exam', subject: 'Science', totalMarks: 3,
    durationMinutes: 60, questionCount: 2,
    questions: [
      { type: 'MCQ', marks: 1, questionText: 'What is force?', options: ['Mass', 'A push or pull'] },
      { type: 'ShortAnswer', marks: 2, questionText: 'Explain acceleration.' },
    ],
  });
  compileLatexToPdf.mockRejectedValue(new Error('Compiler unavailable'));
  const res = { setHeader: jest.fn(), status: jest.fn(), send: jest.fn() };
  res.status.mockReturnValue(res);
  const next = jest.fn();
  const errorLog = jest.spyOn(console, 'error').mockImplementation(() => {});

  try {
    await exportQuestionPaper({ params: { sessionId }, teacher: { _id: teacherId } }, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'application/pdf');
    const pdf = res.send.mock.calls[0][0];
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pdf.length).toBeGreaterThan(1_000);
  } finally {
    errorLog.mockRestore();
  }
});
