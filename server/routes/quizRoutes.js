const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const {
  uploadPPT,
  generateQuiz,
  submitQuiz
} = require('../controllers/quizController');

// Route: Upload PPT file
// POST /api/upload
router.post('/upload', upload.single('pptFile'), uploadPPT);

// Route: Generate quiz questions
// POST /api/generate-quiz
router.post('/generate-quiz', generateQuiz);

// Route: Submit quiz and calculate score
// POST /api/submit
router.post('/submit', submitQuiz);

module.exports = router;