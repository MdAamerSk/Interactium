import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const FlashcardStart = ({ onStart }) => {
  const { t } = useTranslation();
  const [cardCount, setCardCount] = useState(20);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-fadeIn">
      <h2 className="text-2xl font-semibold mb-4 text-center">
        {t('flashcards.title')}
      </h2>
      
      <p className="text-gray-600 dark:text-gray-300 mb-6 text-center">
        Learn the periodic table elements with interactive flashcards. Test your memory by guessing the element name from its symbol.
      </p>
      
      <div className="mb-6">
        <label className="block text-gray-700 dark:text-gray-300 mb-2">
          Number of Cards:
        </label>
        <div className="flex justify-between items-center">
          <input
            type="range"
            min="10"
            max="50"
            step="10"
            value={cardCount}
            onChange={(e) => setCardCount(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
          />
          <span className="ml-4 text-gray-700 dark:text-gray-300 font-medium">
            {cardCount}
          </span>
        </div>
      </div>
      
      <div className="flex justify-center">
        <button
          onClick={() => onStart(cardCount)}
          className="px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-opacity-50"
        >
          {t('flashcards.start')}
        </button>
      </div>
    </div>
  );
};

export default FlashcardStart;
