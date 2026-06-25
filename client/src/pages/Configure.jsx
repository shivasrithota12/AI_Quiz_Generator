import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { generateQuiz } from '../services/api';
import { useQuiz } from '../context/QuizContext';

const difficultyLevels = [
  {
    value: 'Simple',
    label: 'Simple',
    description: 'Basic recall and recognition questions',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    value: 'Medium',
    label: 'Medium',
    description: 'Application and comprehension questions',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
  {
    value: 'Complex',
    label: 'Complex',
    description: 'Analysis, evaluation, and synthesis questions',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
  },
];

export default function Configure() {
  const { state, dispatch } = useQuiz();
  const navigate = useNavigate();

  // Redirect if no content
  if (!state.fullText) {
    navigate('/upload');
    return null;
  }

  const handleQuestionCountChange = (e) => {
    const value = parseInt(e.target.value);
    if (value >= 5 && value <= 30) {
      dispatch({ type: 'SET_QUESTION_COUNT', payload: value });
    }
  };

  const handleGenerate = async () => {
    dispatch({ type: 'SET_GENERATING', payload: true });
    dispatch({ type: 'SET_GENERATE_ERROR', payload: null });

    try {
      const result = await generateQuiz(state.fullText, state.questionCount, state.difficulty);

      if (result.success) {
        dispatch({ type: 'SET_QUESTIONS', payload: result.data.questions });
        toast.success(`Generated ${result.data.totalQuestions} ${state.difficulty} questions!`);
        navigate('/quiz');
      } else {
        throw new Error(result.error || 'Generation failed');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message || 'Failed to generate quiz';
      dispatch({ type: 'SET_GENERATE_ERROR', payload: errorMsg });
      toast.error(errorMsg);
    }
  };

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Configure Your <span className="gradient-text">Quiz</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Customize your quiz settings and let AI generate questions from your presentation.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* File Info Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="card h-full">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Uploaded File
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                  <span className="text-gray-400 text-sm">Filename</span>
                  <span className="text-sm font-medium truncate ml-2">{state.fileName}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                  <span className="text-gray-400 text-sm">Slides</span>
                  <span className="text-sm font-medium">{state.slideCount}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Question Count Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
          >
            <div className="card h-full">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Number of Questions
              </h3>
              <div className="space-y-4">
                <input
                  type="range"
                  min="5"
                  max="30"
                  value={state.questionCount}
                  onChange={handleQuestionCountChange}
                  className="w-full h-2 bg-white/5 rounded-full appearance-none cursor-pointer
                    [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5
                    [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-r
                    [&::-webkit-slider-thumb]:from-primary-500 [&::-webkit-slider-thumb]:to-accent-500
                    [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-lg"
                />
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 text-sm">5</span>
                  <span className="text-2xl font-bold gradient-text">{state.questionCount}</span>
                  <span className="text-gray-500 text-sm">30</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Difficulty Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8"
        >
          <div className="card">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Difficulty Level
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              {difficultyLevels.map((level) => (
                <button
                  key={level.value}
                  onClick={() => dispatch({ type: 'SET_DIFFICULTY', payload: level.value })}
                  className={`p-4 rounded-xl border transition-all duration-300 text-left ${
                    state.difficulty === level.value
                      ? 'border-primary-500 bg-primary-500/10 shadow-lg shadow-primary-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${
                    state.difficulty === level.value
                      ? 'bg-gradient-to-br from-primary-500 to-accent-500 text-white'
                      : 'bg-white/5 text-gray-400'
                  }`}>
                    {level.icon}
                  </div>
                  <h4 className="font-semibold mb-1">{level.label}</h4>
                  <p className="text-sm text-gray-500">{level.description}</p>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Generate Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 text-center"
        >
          {state.isGenerating ? (
            <div className="card p-6 max-w-md mx-auto">
              <div className="flex flex-col items-center gap-4">
                <div className="loading-spinner w-10 h-10 border-3 border-primary-500 border-t-transparent rounded-full" />
                <div className="text-center">
                  <p className="text-gray-200 font-medium mb-1">Generating your quiz...</p>
                  <p className="text-gray-500 text-sm">AI is analyzing your content and creating questions</p>
                </div>
              </div>
            </div>
          ) : (
            <button
              onClick={handleGenerate}
              disabled={state.isGenerating}
              className="btn-primary text-lg px-10 py-4 inline-flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Generate Quiz
            </button>
          )}
        </motion.div>

        {/* Error display */}
        {state.generateError && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6"
          >
            <div className="card border-red-500/30 bg-red-500/5">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-400 text-sm">{state.generateError}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Loading Skeleton */}
        {state.isGenerating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 space-y-4"
          >
            {[1, 2, 3].map((i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-4 bg-white/5 rounded w-3/4 mb-4" />
                <div className="space-y-2">
                  <div className="h-3 bg-white/5 rounded w-full" />
                  <div className="h-3 bg-white/5 rounded w-5/6" />
                  <div className="h-3 bg-white/5 rounded w-4/6" />
                  <div className="h-3 bg-white/5 rounded w-3/6" />
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}