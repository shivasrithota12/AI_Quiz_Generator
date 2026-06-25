import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuiz } from '../context/QuizContext';

export default function Results() {
  const { state, dispatch } = useQuiz();
  const navigate = useNavigate();

  // Redirect if no results
  if (!state.results) {
    navigate('/');
    return null;
  }

  const data = state.results;
  const passColor = data.passed ? 'text-green-400' : 'text-red-400';
  const bgColor = data.passed ? 'from-green-500/20 to-emerald-500/10' : 'from-red-500/20 to-rose-500/10';
  const borderColor = data.passed ? 'border-green-500/30' : 'border-red-500/30';
  const ringColor = data.percentage >= 80 ? '#22c55e' : data.percentage >= 40 ? '#eab308' : '#ef4444';

  const handleRetake = () => {
    // Reset quiz state but keep the uploaded content
    dispatch({ type: 'SET_QUESTIONS', payload: [] });
    dispatch({ type: 'SET_RESULTS', payload: null });
    dispatch({ type: 'SET_VIEW', payload: 'upload' });
    navigate('/configure');
  };

  const handleNewUpload = () => {
    dispatch({ type: 'RESET', payload: 'landing' });
    navigate('/upload');
  };

  const getGradeLabel = (percentage) => {
    if (percentage >= 90) return 'Excellent!';
    if (percentage >= 80) return 'Great Job!';
    if (percentage >= 60) return 'Good Effort!';
    if (percentage >= 40) return 'Keep Practicing!';
    return 'Needs Improvement';
  };

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Score Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-12"
        >
          <div className={`card inline-block p-8 md:p-12 ${bgColor} ${borderColor}`}>
            {/* Score Circle */}
            <div className="relative w-32 h-32 mx-auto mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="8"
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 54}`}
                  initial={{ strokeDashoffset: 2 * Math.PI * 54 }}
                  animate={{
                    strokeDashoffset: 2 * Math.PI * 54 * (1 - data.percentage / 100),
                  }}
                  transition={{ duration: 1.5, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <motion.span
                    className="text-4xl font-bold"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    {data.percentage}%
                  </motion.span>
                </div>
              </div>
            </div>

            <h2 className={`text-2xl font-bold mb-2 ${passColor}`}>
              {getGradeLabel(data.percentage)}
            </h2>
            <p className="text-gray-400 mb-4">
              You got <span className="font-semibold text-white">{data.correctCount}</span> out of{' '}
              <span className="font-semibold text-white">{data.totalQuestions}</span> correct
            </p>

            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${borderColor} ${passColor}`}>
              {data.passed ? (
                <>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium">PASSED</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium">FAILED</span>
                </>
              )}
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
        >
          {[
            { label: 'Correct', value: data.correctCount, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
            { label: 'Wrong', value: data.wrongCount, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
            { label: 'Total', value: data.totalQuestions, color: 'text-primary-400', bg: 'bg-primary-500/10 border-primary-500/20' },
            { label: 'Score', value: `${data.percentage}%`, color: 'text-accent-400', bg: 'bg-accent-500/10 border-accent-500/20' },
          ].map((stat) => (
            <div key={stat.label} className={`card text-center p-4 ${stat.bg}`}>
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Question Review */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-xl font-semibold mb-6">Question Review</h3>
          <div className="space-y-4">
            {data.results.map((result, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.05 }}
                className={`card border ${
                  result.isCorrect ? 'border-green-500/20' : 'border-red-500/20'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                    result.isCorrect ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    <span className="text-sm font-bold">{index + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium mb-3">{result.question}</p>

                    <div className="space-y-2 mb-3">
                      {Object.entries(result.options).map(([key, value]) => {
                        const isUserAnswer = result.userAnswer === key;
                        const isCorrectAnswer = result.correctAnswer === key;
                        let optionStyle = 'bg-white/5 border-white/10';

                        if (isCorrectAnswer) {
                          optionStyle = 'bg-green-500/20 border-green-500/30 text-green-300';
                        } else if (isUserAnswer && !result.isCorrect) {
                          optionStyle = 'bg-red-500/20 border-red-500/30 text-red-300';
                        }

                        return (
                          <div
                            key={key}
                            className={`flex items-center gap-3 p-3 rounded-lg border ${optionStyle}`}
                          >
                            <span className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold ${
                              isCorrectAnswer
                                ? 'bg-green-500 text-white'
                                : isUserAnswer && !result.isCorrect
                                ? 'bg-red-500 text-white'
                                : 'bg-white/10 text-gray-400'
                            }`}>
                              {key}
                            </span>
                            <span className="text-sm flex-1">{value}</span>
                            {isCorrectAnswer && (
                              <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                            {isUserAnswer && !result.isCorrect && (
                              <svg className="w-4 h-4 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                      <div className="flex items-start gap-2">
                        <svg className="w-5 h-5 text-primary-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-primary-300 mb-1">Explanation</p>
                          <p className="text-sm text-gray-400 leading-relaxed">{result.explanation}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
        >
          <button onClick={handleRetake} className="btn-primary text-lg px-8 py-4 inline-flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Retake Quiz
          </button>
          <button onClick={handleNewUpload} className="btn-secondary text-lg px-8 py-4 inline-flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Upload New PPT
          </button>
        </motion.div>
      </div>
    </div>
  );
}