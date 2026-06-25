const { extractTextFromPPT } = require('../utils/pptParser');
const { generateQuizQuestions } = require('../services/aiService');
const path = require('path');
const fs = require('fs');

/**
 * Controller for handling quiz-related operations
 */

/**
 * Upload a PPT file and extract its text content
 * POST /api/upload
 */
async function uploadPPT(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded. Please select a .ppt or .pptx file.'
      });
    }

    const filePath = req.file.path;
    const originalName = req.file.originalname;

    // Extract text from the PPT file
    const extracted = await extractTextFromPPT(filePath);

    // Check for empty content
    if (!extracted.fullText || extracted.fullText.trim().length === 0) {
      // Clean up the uploaded file
      fs.unlink(filePath, () => {});
      return res.status(400).json({
        success: false,
        error: 'The uploaded presentation appears to be empty or contains no extractable text.'
      });
    }

    // Return extracted content info
    res.json({
      success: true,
      data: {
        filename: originalName,
        slideCount: extracted.slideCount,
        slides: extracted.slides,
        fullText: extracted.fullText,
        fileId: path.basename(filePath, path.extname(filePath))
      }
    });
  } catch (error) {
    // Clean up the uploaded file on error
    if (req.file && req.file.path) {
      fs.unlink(req.file.path, () => {});
    }

    console.error('Upload error:', error.message);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to process the uploaded file.'
    });
  }
}

/**
 * Generate quiz questions from extracted slide content
 * POST /api/generate-quiz
 */
async function generateQuiz(req, res) {
  try {
    const { text, questionCount, difficulty } = req.body;

    // Validate required fields
    if (!text) {
      return res.status(400).json({
        success: false,
        error: 'No text content provided. Please upload a PPT file first.'
      });
    }

    // Validate question count
    const count = parseInt(questionCount);
    if (isNaN(count) || count < 5 || count > 30) {
      return res.status(400).json({
        success: false,
        error: 'Question count must be between 5 and 30.'
      });
    }

    // Validate difficulty
    const validDifficulties = ['Simple', 'Medium', 'Complex'];
    if (!validDifficulties.includes(difficulty)) {
      return res.status(400).json({
        success: false,
        error: 'Difficulty must be one of: Simple, Medium, Complex.'
      });
    }

    // Check text length
    if (text.trim().length < 50) {
      return res.status(400).json({
        success: false,
        error: 'Not enough content to generate quiz. The presentation text is too short.'
      });
    }

    console.log(`Generating ${count} ${difficulty} questions...`);

    // Generate questions using AI
    const questions = await generateQuizQuestions(text, count, difficulty);

    if (!questions || questions.length === 0) {
      return res.status(500).json({
        success: false,
        error: 'Failed to generate quiz questions. Please try again.'
      });
    }

    console.log(`Successfully generated ${questions.length} questions`);

    res.json({
      success: true,
      data: {
        questions: questions,
        totalQuestions: questions.length,
        difficulty: difficulty
      }
    });
  } catch (error) {
    console.error('Quiz generation error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate quiz questions. Please check your API key configuration.'
    });
  }
}

/**
 * Calculate quiz score from submitted answers
 * POST /api/submit
 */
function submitQuiz(req, res) {
  try {
    const { questions, answers } = req.body;

    if (!questions || !answers) {
      return res.status(400).json({
        success: false,
        error: 'Missing quiz data. Please provide questions and answers.'
      });
    }

    if (!Array.isArray(questions) || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid data format. Questions and answers must be arrays.'
      });
    }

    if (questions.length !== answers.length) {
      return res.status(400).json({
        success: false,
        error: 'Mismatch between number of questions and answers provided.'
      });
    }

    let correctCount = 0;
    const results = questions.map((question, index) => {
      const userAnswer = answers[index] || null;
      const isCorrect = userAnswer === question.correctAnswer;
      
      if (isCorrect) correctCount++;

      return {
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
        userAnswer: userAnswer,
        explanation: question.explanation,
        isCorrect: isCorrect
      };
    });

    const totalQuestions = questions.length;
    const percentage = Math.round((correctCount / totalQuestions) * 100);
    const passed = percentage >= 40; // Pass threshold: 40%

    res.json({
      success: true,
      data: {
        score: correctCount,
        totalQuestions: totalQuestions,
        percentage: percentage,
        correctCount: correctCount,
        wrongCount: totalQuestions - correctCount,
        passed: passed,
        results: results
      }
    });
  } catch (error) {
    console.error('Submit error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to calculate quiz results.'
    });
  }
}

module.exports = {
  uploadPPT,
  generateQuiz,
  submitQuiz
};