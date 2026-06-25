import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // 2 minutes for quiz generation
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Upload a PPT file and extract its text content
 * @param {File} file - The .ppt or .pptx file
 * @param {function} onProgress - Upload progress callback
 * @returns {Promise} Upload result with extracted text
 */
export const uploadPPT = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('pptFile', file);

  const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60000,
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percent);
      }
    },
  });

  return response.data;
};

/**
 * Generate quiz questions from extracted text
 * @param {string} text - The extracted slide content
 * @param {number} questionCount - Number of questions (5-30)
 * @param {string} difficulty - Difficulty level (Simple, Medium, Complex)
 * @returns {Promise} Quiz questions
 */
export const generateQuiz = async (text, questionCount, difficulty) => {
  const response = await api.post('/generate-quiz', {
    text,
    questionCount,
    difficulty,
  });
  return response.data;
};

/**
 * Submit quiz answers and get results
 * @param {Array} questions - The quiz questions
 * @param {Array} answers - User's answers
 * @returns {Promise} Quiz results with scores
 */
export const submitQuiz = async (questions, answers) => {
  const response = await api.post('/submit', {
    questions,
    answers,
  });
  return response.data;
};

/**
 * Check API health
 * @returns {Promise} Health check response
 */
export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export default api;