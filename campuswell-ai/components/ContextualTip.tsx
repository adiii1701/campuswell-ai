import React from 'react';
import { Lightbulb, X } from 'lucide-react';

interface ContextualTipProps {
  tip: string;
  onDismiss: () => void;
  theme?: 'light' | 'dark';
}

/**
 * Contextual tip that appears based on conversation
 */
const ContextualTip: React.FC<ContextualTipProps> = ({ tip, onDismiss, theme = 'light' }) => {
  return (
    <div className={`${
      theme === 'dark' 
        ? 'bg-gradient-to-r from-indigo-900 to-purple-900 border-indigo-700' 
        : 'bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200'
    } border rounded-xl p-4 mb-4 relative animate-fadeIn`}>
      <button
        onClick={onDismiss}
        className={`absolute top-2 right-2 ${theme === 'dark' ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'} transition-colors`}
      >
        <X className="w-4 h-4" />
      </button>
      
      <div className="flex items-start gap-3 pr-6">
        <div className={`flex-shrink-0 ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>
          <Lightbulb className="w-5 h-5" />
        </div>
        <div>
          <h4 className={`font-semibold text-sm ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-900'} mb-1`}>
            💡 Quick Tip
          </h4>
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} leading-relaxed`}>
            {tip}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ContextualTip;
