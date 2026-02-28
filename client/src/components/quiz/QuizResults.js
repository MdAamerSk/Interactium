import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { FiCheck, FiSave } from 'react-icons/fi';

const QuizResults = ({ score, totalQuestions, onSave, onReset, isLoggedIn }) => {
  const { t } = useTranslation();
  const resultsRef = useRef(null);
  const scorePercentage = Math.round((score / totalQuestions) * 100);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Handle save with state management
  const handleSave = async () => {
    if (isSaved || isSaving) return;

    setIsSaving(true);
    try {
      await onSave();
      setIsSaved(true);
    } catch (error) {
      console.error('Error saving quiz:', error);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    // Animate the results when they appear
    if (resultsRef.current) {
      gsap.fromTo(
        resultsRef.current,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.7)" }
      );
    }
  }, []);

  // Determine message based on score
  const getMessage = () => {
    if (scorePercentage >= 90) return "Excellent! You're a chemistry genius!";
    if (scorePercentage >= 70) return "Great job! You know your elements well!";
    if (scorePercentage >= 50) return "Good effort! Keep studying to improve!";
    return "Keep practicing! The periodic table takes time to master.";
  };

  return (
    <div ref={resultsRef} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-semibold mb-4 text-center">
        {t('quiz.results')}
      </h2>

      <div className="flex justify-center mb-6">
        <div className="relative w-40 h-40">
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
                scorePercentage >= 70
                  ? 'text-green-500'
                  : scorePercentage >= 40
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
              strokeDashoffset={251.2 - (251.2 * scorePercentage) / 100}
              transform="rotate(-90 50 50)"
            ></circle>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-bold">{scorePercentage}%</span>
          </div>
        </div>
      </div>

      <p className="text-center mb-2">
        {t('quiz.score', { score: scorePercentage })}
      </p>
      <p className="text-center mb-6 text-gray-600 dark:text-gray-300">
        {score} {t('quiz.correctAnswers')} {totalQuestions} {t('quiz.totalQuestions')}
      </p>

      <p className="text-center mb-6 font-medium">
        {getMessage()}
      </p>

      <div className="flex flex-col sm:flex-row justify-center gap-4">
        {isLoggedIn ? (
          <button
            onClick={handleSave}
            disabled={isSaved || isSaving}
            className={`px-6 py-3 rounded-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-opacity-50 flex items-center justify-center ${
              isSaved
                ? 'bg-green-500 text-white hover:bg-green-600 focus:ring-green-500 cursor-default'
                : isSaving
                  ? 'bg-blue-400 text-white cursor-wait focus:ring-blue-500'
                  : 'bg-blue-500 text-white hover:bg-blue-600 focus:ring-blue-500'
            }`}
          >
            {isSaved ? (
              <>
                <FiCheck className="mr-2" />
                {t('quiz.resultsSaved')}
              </>
            ) : isSaving ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {t('quiz.savingResults')}
              </>
            ) : (
              <>
                <FiSave className="mr-2" />
                {t('quiz.saveResults')}
              </>
            )}
          </button>
        ) : (
          <Link
            to="/login"
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 text-center flex items-center justify-center"
          >
            <FiSave className="mr-2" />
            {t('quiz.loginToSave')}
          </Link>
        )}
        <button
          onClick={onReset}
          className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50"
        >
          {t('quiz.tryAgain')}
        </button>
      </div>
    </div>
  );
};

export default QuizResults;
