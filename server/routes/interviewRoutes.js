const express = require('express');
const router = express.Router();
const isAuth = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
  analyzeResume,
  startInterview,
  submitAnswer,
  nextQuestion,
  completeInterview,
  getHistory,
  getReport,
  deleteInterview
} = require('../controllers/interviewController');

router.post('/analyze-resume', isAuth, upload.single('resume'), analyzeResume);
router.post('/start', isAuth, startInterview);
router.post('/:id/answer', isAuth, submitAnswer);
router.post('/:id/next-question', isAuth, nextQuestion);
router.post('/:id/complete', isAuth, completeInterview);
router.get('/history', isAuth, getHistory);
router.get('/:id', isAuth, getReport);
router.delete('/:id', isAuth, deleteInterview);

module.exports = router;
