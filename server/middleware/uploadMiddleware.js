const multer = require('multer');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = ['application/pdf', 'text/plain', 'text/markdown'];
  const lower = (file.originalname || '').toLowerCase();
  if (allowed.includes(file.mimetype) || lower.endsWith('.pdf') || lower.endsWith('.txt') || lower.endsWith('.md')) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, TXT, or Markdown resumes are supported'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB max
});

module.exports = upload;
