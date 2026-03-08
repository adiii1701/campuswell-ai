import React from 'react';

interface ProgressIndicatorProps {
  current: number;
  total: number;
  theme?: 'light' | 'dark';
}

/**
 * Progress indicator for assessment flow
 */
const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ current, total, theme = 'light' }) => {
  const percentage = Math.round((current / total) * 100);
  
  return (
    <div className="mb-4 px-1">
      <div className={`flex justify-between text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mb-2`}>
        <span className="font-medium">Question {current} of {total}</span>
        <span className="font-medium">{percentage}% complete</span>
      </div>
      <div className={`w-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2.5 overflow-hidden`}>
        <div 
          className="bg-gradient-to-r from-indigo-600 to-purple-600 h-2.5 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'} mt-1.5`}>
        Just a few more questions to personalize your support
      </p>
    </div>
  );
};

export default ProgressIndicator;
