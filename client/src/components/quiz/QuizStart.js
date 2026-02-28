import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const QuizStart = ({ onStart }) => {
  const { t } = useTranslation();
  const [questionCount, setQuestionCount] = useState(10);

  const handleStartQuiz = () => {
    console.log('Start Quiz button clicked with count:', questionCount);
    if (typeof onStart === 'function') {
      onStart(questionCount);
    } else {
      console.error('onStart is not a function:', onStart);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-fadeIn">
      <h2 className="text-2xl font-semibold mb-4 text-center">
        {t('quiz.title')}
      </h2>

      <p className="text-gray-600 dark:text-gray-300 mb-6 text-center">
        Test your knowledge of the periodic table elements with this interactive quiz.
      </p>

      <div className="mb-6">
        <label className="block text-gray-700 dark:text-gray-300 mb-2">
          Number of Questions:
        </label>
        <div className="flex justify-between items-center">
          <input
            type="range"
            min="5"
            max="20"
            step="5"
            value={questionCount}
            onChange={(e) => setQuestionCount(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
          />
          <span className="ml-4 text-gray-700 dark:text-gray-300 font-medium">
            {questionCount}
          </span>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleStartQuiz}
          className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
        >
          {t('quiz.start')}
        </button>
      </div>
    </div>
  );
};

export default QuizStart;
