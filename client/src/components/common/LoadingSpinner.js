import React from 'react';
import { useTranslation } from 'react-i18next';

const LoadingSpinner = ({ size = 'default', showText = true }) => {
  const { t } = useTranslation();

  // Size classes
  const sizeClasses = {
    sm: 'h-4 w-4 border-t-2 border-b-2',
    md: 'h-8 w-8 border-t-2 border-b-2',
    default: 'h-32 w-32 border-t-4 border-b-4'
  };

  // Get the appropriate size class
  const spinnerSizeClass = sizeClasses[size] || sizeClasses.default;

  return (
    <div className={`flex ${size === 'default' ? 'flex-col min-h-[70vh]' : 'flex-row'} items-center justify-center`}>
      <div className={`animate-spin rounded-full ${spinnerSizeClass} border-blue-500`}></div>
      {showText && size === 'default' && (
        <p className="mt-4 text-gray-600 dark:text-gray-400">{t('common.loading')}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;
