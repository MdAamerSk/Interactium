import React, { useState, useEffect, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FiClock, FiArrowRight, FiPlay } from 'react-icons/fi';
import { getUserQuizAttempts } from '../../api/quizService';

const HistoryTab = memo(({ user }) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [quizHistory, setQuizHistory] = useState([]);

  useEffect(() => {
    const fetchQuizHistory = async () => {
      try {
        setLoading(true);
        // Use the user's quiz history from the user object first for immediate display
        if (user && user.quizHistory) {
          setQuizHistory(user.quizHistory);
        }

        // Then fetch the latest quiz history from the server
        const attempts = await getUserQuizAttempts();
        console.log('Quiz attempts from server:', attempts);

        // Map the quiz attempts to the format expected by the component
        const formattedHistory = attempts.map(attempt => ({
          date: new Date(attempt.createdAt),
          score: attempt.score,
          type: attempt.quizType,
          id: attempt._id
        }));

        console.log('Formatted quiz history:', formattedHistory);
        setQuizHistory(formattedHistory);
      } catch (error) {
        console.error('Error fetching quiz history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuizHistory();
  }, [user]);

  const formatQuizType = (type) => {
    if (type === 'mcq') return 'Multiple Choice';
    if (type === 'flashcard') return 'Flashcards';
    return type;
  };

  return (
    <div className="rounded-xl bg-white dark:bg-gray-800 p-6 shadow-md">
      <h2 className="text-xl font-semibold mb-6 flex items-center">
        <FiClock className="mr-2 text-blue-500" />
        {t('profile.quizHistory.title')}
      </h2>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="ml-2 text-gray-600 dark:text-gray-400">{t('common.loading')}</span>
        </div>
      ) : quizHistory && quizHistory.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('profile.quizHistory.date')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('profile.quizHistory.score')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('profile.quizHistory.type')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('profile.quizHistory.viewDetails')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {quizHistory.map((quiz, index) => (
                <tr key={quiz.id || index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {new Date(quiz.date).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      quiz.score >= 80
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : quiz.score >= 60
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {quiz.score}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {formatQuizType(quiz.type)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {quiz.id ? (
                      <Link
                        to={`/quiz/results/${quiz.id}`}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 flex items-center justify-end"
                      >
                        <span>{t('profile.quizHistory.viewDetails')}</span>
                        <FiArrowRight className="ml-1" />
                      </Link>
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500 flex items-center justify-end">
                        {t('profile.quizHistory.detailsUnavailable')}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-8 text-center">
          <FiClock className="mx-auto text-4xl text-gray-400 dark:text-gray-500 mb-4" />
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {t('profile.quizHistory.noHistory')}
          </p>
          <Link to="/quiz" className="inline-flex items-center px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors">
            <FiPlay className="mr-2" />
            Take a Quiz
          </Link>
        </div>
      )}
    </div>
  );
});

export default HistoryTab;
