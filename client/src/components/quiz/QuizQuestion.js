import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';

const QuizQuestion = ({
  question,
  selectedOption,
  onOptionSelect,
  onSubmit,
  questionNumber,
  totalQuestions
}) => {
  const { t } = useTranslation();
  const questionRef = useRef(null);

  useEffect(() => {
    // Animate the question when it changes
    if (questionRef.current) {
      gsap.fromTo(
        questionRef.current,
        { opacity: 0, x: 20 },
        { opacity: 1, x: 0, duration: 0.3 }
      );
    }
  }, [question]);

  if (!question) return null;

  return (
    <div ref={questionRef} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {t('quiz.question')} {questionNumber}/{totalQuestions}
        </span>
        <div className="w-full max-w-xs bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 ml-4">
          <div
            className="bg-blue-500 h-2.5 rounded-full"
            style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
          ></div>
        </div>
      </div>

      <h3 className="text-xl font-medium mb-6">{question.question}</h3>

      <div className="space-y-3 mb-6">
        {question.options.map((option, index) => (
          <div
            key={index}
            className={`quiz-option ${selectedOption === option ? 'selected' : ''}`}
            onClick={() => onOptionSelect(option)}
          >
            <div className="flex items-center">
              <div className="w-6 h-6 flex items-center justify-center rounded-full border-2 border-gray-300 dark:border-gray-600 mr-3">
                {selectedOption === option && (
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                )}
              </div>
              <span>{option}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <button
          onClick={onSubmit}
          disabled={!selectedOption}
          className={`px-6 py-3 rounded-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 ${
            selectedOption
              ? 'bg-blue-500 text-white hover:bg-blue-600'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {t('quiz.submit')}
        </button>
      </div>
    </div>
  );
};

export default QuizQuestion;
