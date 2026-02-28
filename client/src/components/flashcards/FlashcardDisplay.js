import React from 'react';
import { useTranslation } from 'react-i18next';

const FlashcardDisplay = ({ flashcard, isFlipped, onFlip }) => {
  const { t } = useTranslation();

  if (!flashcard) return null;

  return (
    <div 
      className={`flashcard ${isFlipped ? 'flipped' : ''}`}
      onClick={onFlip}
    >
      <div className="flashcard-inner">
        {/* Front of the card (Symbol) */}
        <div className="flashcard-front bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              {t('flashcards.elementSymbol')}
            </p>
            <h2 className="text-6xl font-bold">{flashcard.question}</h2>
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              {t('flashcards.tapToFlip')}
            </p>
          </div>
        </div>
        
        {/* Back of the card (Element Name) */}
        <div className="flashcard-back bg-yellow-50 dark:bg-yellow-900 text-gray-900 dark:text-white">
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              {t('flashcards.elementName')}
            </p>
            <h2 className="text-4xl font-bold">{flashcard.correctAnswer}</h2>
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              {t('flashcards.tapToFlip')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlashcardDisplay;
