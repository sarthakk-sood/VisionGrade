jest.mock('axios', () => ({ get: jest.fn() }));
jest.mock('../config/cloudinary', () => ({ uploader: { upload_stream: jest.fn(), destroy: jest.fn() } }));

const { Writable } = require('stream');
const axios = require('axios');
const cloudinary = require('../config/cloudinary');
const { compileLatexToPdf } = require('../services/latexCompileService');

test('retries a 414 compile response through an uploaded source URL', async () => {
  const pdf = Buffer.from('%PDF-1.4\nvalid');
  axios.get
    .mockResolvedValueOnce({ status: 414, data: Buffer.from('Request-URI Too Large') })
    .mockResolvedValueOnce({ status: 200, data: pdf });
  cloudinary.uploader.upload_stream.mockImplementation((_options, callback) => new Writable({
    write(_chunk, _encoding, done) { done(); },
    final(done) {
      callback(null, { public_id: 'temporary-source', secure_url: 'https://example.com/source.tex' });
      done();
    },
  }));
  cloudinary.uploader.destroy.mockResolvedValue({});

  await expect(compileLatexToPdf('\\documentclass{article}\\begin{document}Hi\\end{document}', 'paper'))
    .resolves.toEqual(pdf);
  expect(axios.get).toHaveBeenCalledTimes(2);
  expect(axios.get.mock.calls[0][1].params.text).toBeTruthy();
  expect(axios.get.mock.calls[1][1].params).toEqual({
    command: 'pdflatex', url: 'https://example.com/source.tex',
  });
  expect(cloudinary.uploader.destroy).toHaveBeenCalledWith('temporary-source', { resource_type: 'raw' });
});
