import React from 'react';
import { useTranslation } from 'react-i18next';

const FlashcardNavigation = ({
  currentIndex,
  totalCards,
  onPrevious,
  onNext,
  onReset,
  isFirstCard,
  isLastCard
}) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-md mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {t('flashcards.card')} {currentIndex + 1}/{totalCards}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {Math.round(((currentIndex + 1) / totalCards) * 100)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
          <div
            className="bg-yellow-500 h-2.5 rounded-full"
            style={{ width: `${((currentIndex + 1) / totalCards) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="flex space-x-4">
        <button
          onClick={onPrevious}
          disabled={isFirstCard}
          className={`px-4 py-2 rounded-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-opacity-50 ${
            isFirstCard
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-yellow-500 text-white hover:bg-yellow-600'
          }`}
        >
          {t('flashcards.previous')}
        </button>
        
        <button
          onClick={onNext}
          disabled={isLastCard}
          className={`px-4 py-2 rounded-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-opacity-50 ${
            isLastCard
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-yellow-500 text-white hover:bg-yellow-600'
          }`}
        >
          {t('flashcards.next')}
        </button>
      </div>

      {isLastCard && (
        <button
          onClick={onReset}
          className="mt-6 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
        >
          {t('flashcards.restart')}
        </button>
      )}
    </div>
  );
};

export default FlashcardNavigation;
