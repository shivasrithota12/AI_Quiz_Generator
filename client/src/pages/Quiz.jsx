import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { submitQuiz } from '../services/api';
import { useQuiz } from '../context/QuizContext';

export default function Quiz() {
  const { state, dispatch } = useQuiz();
  const navigate = useNavigate();
  const [direction, setDirection] = useState(0);

  // Redirect if no questions
  if (!state.questions || state.questions.length === 0) {
    navigate('/configure');
    return null;
  }

  const currentQuestion = state.questions[state.currentQuestion];
  const progress = ((state.currentQuestion + 1) / state.questions.length) * 100;
  const answeredCount = state.answers.filter((a) => a !== null).length;
  const allAnswered = answeredCount === state.questions.length;

  const handleOptionSelect = (optionKey) => {
    dispatch({ type: 'SELECT_OPTION', payload: optionKey });
  };

  const handleNext = () => {
    if (state.currentQuestion < state.questions.length - 1) {
      setDirection(1);
      dispatch({ type: 'NEXT_QUESTION' });
    }
  };

  const handlePrev = () => {
    if (state.currentQuestion > 0) {
      setDirection(-1);
      dispatch({ type: 'PREV_QUESTION' });
    }
  };

  const handleSubmit = async () => {
    const unanswered = state.answers.filter((a) => a === null).length;
    if (unanswered > 0) {
      toast.error(`Please answer all questions. ${unanswered} question${unanswered > 1 ? 's' : ''} remaining.`);
      return;
    }

    dispatch({ type: 'SET_SUBMITTING', payload: true });

    try {
      const result = await submitQuiz(state.questions, state.answers);

      if (result.success) {
        dispatch({ type: 'SET_RESULTS', payload: result.data });
        toast.success('Quiz submitted successfully!');
        navigate('/results');
      } else {
        throw new Error(result.error || 'Submission failed');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message || 'Failed to submit quiz';
      toast.error(errorMsg);
      dispatch({ type: 'SET_SUBMITTING', payload: false });
    }
  };

  const goToQuestion = (index) => {
    setDirection(index > state.currentQuestion ? 1 : -1);
    dispatch({ type: 'GO_TO_QUESTION', payload: index });
  };

  const variants = {
    enter: (direction) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
    }),
  };

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-400">
              Question {state.currentQuestion + 1} of {state.questions.length}
            </span>
            <span className="text-sm text-gray-400">
              {answeredCount}/{state.questions.length} answered
            </span>
          </div>
          <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </motion.div>

        {/* Question Navigation Dots */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-wrap gap-2 mb-8 justify-center"
        >
          {state.questions.map((_, index) => (
            <button
              key={index}
              onClick={() => goToQuestion(index)}
              className={`w-8 h-8 rounded-lg text-xs font-medium transition-all duration-200 ${
                index === state.currentQuestion
                  ? 'bg-primary-500 text-white scale-110'
                  : state.answers[index]
                  ? 'bg-green-500/30 text-green-300 border border-green-500/30'
                  : 'bg-white/5 text-gray-500 hover:bg-white/10'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </motion.div>

        {/* Question Card */}
        <div className="relative overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={state.currentQuestion}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <div className="card mb-6">
                <h2 className="text-xl md:text-2xl font-semibold mb-8 leading-relaxed">
                  {currentQuestion.question}
                </h2>

                <div className="space-y-3">
                  {Object.entries(currentQuestion.options).map(([key, value]) => (
                    <button
                      key={key}
                      onClick={() => handleOptionSelect(key)}
                      className={`w-full p-4 rounded-xl border text-left transition-all duration-200 group ${
                        state.selectedOption === key
                          ? 'border-primary-500 bg-primary-500/10 shadow-lg shadow-primary-500/5'
                          : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold transition-all ${
                            state.selectedOption === key
                              ? 'bg-gradient-to-br from-primary-500 to-accent-500 text-white'
                              : 'bg-white/5 text-gray-400 group-hover:bg-white/10'
                          }`}
                        >
                          {key}
                        </span>
                        <span className="flex-1 text-sm md:text-base">{value}</span>
                        {state.selectedOption === key && (
                          <svg className="w-5 h-5 text-primary-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <button
            onClick={handlePrev}
            disabled={state.currentQuestion === 0}
            className="btn-secondary inline-flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </button>

          {state.currentQuestion === state.questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={state.isSubmitting}
              className="btn-primary inline-flex items-center gap-2"
            >
              {state.isSubmitting ? (
                <>
                  <div className="loading-spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit Quiz
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleNext}
              disabled={state.currentQuestion === state.questions.length - 1}
              className="btn-primary inline-flex items-center gap-2"
            >
              Next
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
}