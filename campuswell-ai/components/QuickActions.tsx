import React from 'react';
import { Phone, Wind, Anchor } from 'lucide-react';

interface QuickActionsProps {
  onAction: (action: 'crisis' | 'breathing' | 'grounding') => void;
}

/**
 * Quick action buttons for immediate help
 */
const QuickActions: React.FC<QuickActionsProps> = ({ onAction }) => {
  return (
    <div className="fixed bottom-24 right-4 flex flex-col gap-2 z-10">
      <button
        onClick={() => onAction('crisis')}
        className="group bg-red-500 text-white p-3 rounded-full shadow-lg hover:bg-red-600 transition-all hover:scale-110"
        title="Crisis Support"
        aria-label="Get crisis support resources"
      >
        <Phone className="w-5 h-5" />
      </button>
      
      <button
        onClick={() => onAction('breathing')}
        className="group bg-blue-500 text-white p-3 rounded-full shadow-lg hover:bg-blue-600 transition-all hover:scale-110"
        title="Breathing Exercise"
        aria-label="Start breathing exercise"
      >
        <Wind className="w-5 h-5" />
      </button>
      
      <button
        onClick={() => onAction('grounding')}
        className="group bg-green-500 text-white p-3 rounded-full shadow-lg hover:bg-green-600 transition-all hover:scale-110"
        title="Grounding Technique"
        aria-label="Start grounding technique"
      >
        <Anchor className="w-5 h-5" />
      </button>
    </div>
  );
};

export default QuickActions;
