import { createContext, useContext, useReducer } from 'react';

const QuizContext = createContext();

const initialState = {
  // Upload state
  file: null,
  fileName: '',
  slideCount: 0,
  slides: [],
  fullText: '',
  uploadProgress: 0,
  isUploading: false,
  uploadError: null,

  // Quiz config state
  questionCount: 10,
  difficulty: 'Medium',
  isGenerating: false,
  generateError: null,

  // Quiz state
  questions: [],
  currentQuestion: 0,
  answers: [],
  selectedOption: null,

  // Results state
  results: null,
  isSubmitting: false,

  // View state
  currentView: 'landing', // 'landing', 'upload', 'configure', 'quiz', 'results'
};

function quizReducer(state, action) {
  switch (action.type) {
    // Upload actions
    case 'SET_FILE':
      return { ...state, file: action.payload, fileName: action.payload.name };
    case 'SET_UPLOAD_PROGRESS':
      return { ...state, uploadProgress: action.payload };
    case 'SET_UPLOADING':
      return { ...state, isUploading: action.payload };
    case 'SET_UPLOAD_ERROR':
      return { ...state, uploadError: action.payload, isUploading: false };
    case 'SET_EXTRACTED_DATA':
      return {
        ...state,
        slideCount: action.payload.slideCount,
        slides: action.payload.slides,
        fullText: action.payload.fullText,
        isUploading: false,
        uploadProgress: 0,
        uploadError: null,
      };

    // Quiz config actions
    case 'SET_QUESTION_COUNT':
      return { ...state, questionCount: action.payload };
    case 'SET_DIFFICULTY':
      return { ...state, difficulty: action.payload };
    case 'SET_GENERATING':
      return { ...state, isGenerating: action.payload };
    case 'SET_GENERATE_ERROR':
      return { ...state, generateError: action.payload, isGenerating: false };
    case 'SET_QUESTIONS':
      return {
        ...state,
        questions: action.payload,
        currentQuestion: 0,
        answers: new Array(action.payload.length).fill(null),
        selectedOption: null,
        isGenerating: false,
        generateError: null,
      };

    // Quiz navigation actions
    case 'NEXT_QUESTION':
      return {
        ...state,
        currentQuestion: Math.min(state.currentQuestion + 1, state.questions.length - 1),
        selectedOption: state.answers[state.currentQuestion + 1] || null,
      };
    case 'PREV_QUESTION':
      return {
        ...state,
        currentQuestion: Math.max(state.currentQuestion - 1, 0),
        selectedOption: state.answers[state.currentQuestion - 1] || null,
      };
    case 'SELECT_OPTION':
      return {
        ...state,
        selectedOption: action.payload,
        answers: state.answers.map((ans, i) =>
          i === state.currentQuestion ? action.payload : ans
        ),
      };
    case 'GO_TO_QUESTION':
      return {
        ...state,
        currentQuestion: action.payload,
        selectedOption: state.answers[action.payload] || null,
      };

    // Submit actions
    case 'SET_SUBMITTING':
      return { ...state, isSubmitting: action.payload };
    case 'SET_RESULTS':
      return { ...state, results: action.payload, isSubmitting: false };

    // View actions
    case 'SET_VIEW':
      return { ...state, currentView: action.payload };

    // Reset
    case 'RESET':
      return {
        ...initialState,
        currentView: action.payload || 'landing',
      };

    default:
      return state;
  }
}

export function QuizProvider({ children }) {
  const [state, dispatch] = useReducer(quizReducer, initialState);

  const value = {
    state,
    dispatch,
  };

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
}

export default QuizContext;