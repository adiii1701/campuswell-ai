import React from 'react';

/**
 * Animated typing indicator to show bot is thinking
 */
const TypingIndicator: React.FC = () => {
  return (
    <div className="flex items-start mb-4">
      <div className="flex-shrink-0 mr-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold">
          AI
        </div>
      </div>
      <div className="bg-white rounded-2xl px-4 py-3 shadow-sm max-w-[80%]">
        <div className="flex space-x-2">
          <div 
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: '0ms', animationDuration: '1s' }}
          ></div>
          <div 
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: '150ms', animationDuration: '1s' }}
          ></div>
          <div 
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: '300ms', animationDuration: '1s' }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
