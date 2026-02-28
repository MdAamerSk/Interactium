import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { getQuizAttemptById } from '../api/quizService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import gsap from 'gsap';
import { FiArrowLeft, FiHome, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';

const QuizDetails = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quizAttempt, setQuizAttempt] = useState(null);
  const pageRef = useRef(null);

  useEffect(() => {
    const fetchQuizAttempt = async () => {
      try {
        setLoading(true);
        const data = await getQuizAttemptById(id);
        console.log('Quiz attempt data:', data);
        setQuizAttempt(data);
      } catch (err) {
        console.error('Error fetching quiz attempt:', err);
        setError(err.response?.data?.message || 'Failed to load quiz details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchQuizAttempt();
    }
  }, [id]);

  useEffect(() => {
    // Animate the page when it loads
    if (pageRef.current && !loading && quizAttempt) {
      gsap.fromTo(
        pageRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
      );
    }
  }, [loading, quizAttempt]);

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format quiz type
  const formatQuizType = (type) => {
    if (type === 'mcq') return 'Multiple Choice';
    if (type === 'flashcard') return 'Flashcards';
    return type;
  };

  // Format duration
  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner />
        <p className="ml-2">{t('common.loading')}</p>
      </div>
    );
  }

  if (error || !quizAttempt) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold text-center mb-4 text-red-600 dark:text-red-400">
            {t('common.error')}
          </h1>
          <p className="text-center mb-6">
            {error || 'Quiz attempt not found'}
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to="/profile"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center"
            >
              <FiArrowLeft className="mr-2" />
              {t('common.backToProfile')}
            </Link>
            <Link
              to="/"
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center"
            >
              <FiHome className="mr-2" />
              {t('common.goHome')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-2xl font-bold mb-4">{t('quiz.details.title')}</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <h2 className="text-lg font-semibold mb-2 flex items-center">
                <FiClock className="mr-2 text-blue-500" />
                {t('quiz.details.overview')}
              </h2>
              <div className="space-y-2">
                <p><span className="font-medium">{t('quiz.details.date')}:</span> {formatDate(quizAttempt.createdAt)}</p>
                <p><span className="font-medium">{t('quiz.details.type')}:</span> {formatQuizType(quizAttempt.quizType)}</p>
                <p><span className="font-medium">{t('quiz.details.duration')}:</span> {formatDuration(quizAttempt.duration)}</p>
                <p><span className="font-medium">{t('quiz.details.questions')}:</span> {quizAttempt.totalQuestions}</p>
                <p><span className="font-medium">{t('quiz.details.correct')}:</span> {quizAttempt.correctAnswers}</p>
                <p className="text-lg font-bold mt-4">
                  <span className="font-medium">{t('quiz.details.score')}:</span>
                  <span className={`ml-2 ${
                    quizAttempt.score >= 80
                      ? 'text-green-600 dark:text-green-400'
                      : quizAttempt.score >= 60
                        ? 'text-yellow-600 dark:text-yellow-400'
                        : 'text-red-600 dark:text-red-400'
                  }`}>
                    {quizAttempt.score}%
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="relative w-48 h-48">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle
                    className="text-gray-200 dark:text-gray-700 stroke-current"
                    strokeWidth="10"
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                  ></circle>
                  <circle
                    className={`${
                      quizAttempt.score >= 70
                        ? 'text-green-500'
                        : quizAttempt.score >= 40
                        ? 'text-yellow-500'
                        : 'text-red-500'
                    } stroke-current`}
                    strokeWidth="10"
                    strokeLinecap="round"
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 - (251.2 * quizAttempt.score) / 100}
                    transform="rotate(-90 50 50)"
                  ></circle>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl font-bold">{quizAttempt.score}%</span>
                </div>
              </div>
            </div>
          </div>

          <h2 className="text-xl font-semibold mb-4 mt-8">{t('quiz.details.questions')}</h2>

          {quizAttempt.questions && quizAttempt.questions.length > 0 ? (
            <div className="space-y-6">
              {quizAttempt.questions.map((question, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    question.isCorrect
                      ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
                      : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
                  }`}
                >
                  <div className="flex items-start">
                    <div className="mr-3 mt-1">
                      {question.isCorrect
                        ? <FiCheckCircle className="text-green-500 text-xl" />
                        : <FiXCircle className="text-red-500 text-xl" />
                      }
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium mb-2">
                        {index + 1}. {question.question}
                      </h3>

                      <div className="ml-4 space-y-1">
                        {question.options && question.options.map((option, optIndex) => (
                          <div
                            key={optIndex}
                            className={`p-2 rounded ${
                              option === question.correctAnswer
                                ? 'bg-green-100 dark:bg-green-800/30 font-medium'
                                : option === question.userAnswer && option !== question.correctAnswer
                                  ? 'bg-red-100 dark:bg-red-800/30'
                                  : ''
                            }`}
                          >
                            {option}
                            {option === question.correctAnswer &&
                              <span className="ml-2 text-green-600 dark:text-green-400">(Correct)</span>
                            }
                            {option === question.userAnswer && option !== question.correctAnswer &&
                              <span className="ml-2 text-red-600 dark:text-red-400">(Your answer)</span>
                            }
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-4">
              {t('quiz.details.noQuestions')}
            </p>
          )}

          <div className="flex justify-between mt-8">
            <Link
              to="/profile"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center"
            >
              <FiArrowLeft className="mr-2" />
              {t('common.backToProfile')}
            </Link>
            <Link
              to="/quiz"
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              {t('quiz.tryAgain')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizDetails;
