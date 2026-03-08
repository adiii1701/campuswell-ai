import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface BreathingExerciseProps {
  onClose: () => void;
  theme?: 'light' | 'dark';
}

/**
 * Interactive breathing exercise with visual timer
 */
const BreathingExercise: React.FC<BreathingExerciseProps> = ({ onClose, theme = 'light' }) => {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('inhale');
  const [countdown, setCountdown] = useState(4);
  const [cycle, setCycle] = useState(1);
  const [isActive, setIsActive] = useState(false);

  const phaseConfig = {
    inhale: { duration: 4, next: 'hold', label: 'Breathe IN', color: 'from-blue-400 to-blue-600' },
    hold: { duration: 7, next: 'exhale', label: 'HOLD', color: 'from-purple-400 to-purple-600' },
    exhale: { duration: 8, next: 'rest', label: 'Breathe OUT', color: 'from-green-400 to-green-600' },
    rest: { duration: 2, next: 'inhale', label: 'Rest', color: 'from-gray-400 to-gray-600' }
  };

  useEffect(() => {
    if (!isActive) return;

    const timer = setInterval(() => {
      setCountdown(prev => {
        // Let the countdown reach 0 so the progress ring can complete,
        // then advance to the next phase on the following tick.
        if (prev <= 0) {
          const currentPhase = phaseConfig[phase];
          const nextPhase = currentPhase.next as typeof phase;

          if (phase === 'rest') {
            const newCycle = cycle + 1;
            setCycle(newCycle);

            // Stop after 4 full cycles and keep the final state visible
            if (newCycle > 4) {
              setIsActive(false);
              return prev;
            }
          }

          setPhase(nextPhase);
          return phaseConfig[nextPhase].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, phase, cycle]);

  const startExercise = () => {
    setIsActive(true);
    setPhase('inhale');
    setCountdown(4);
    setCycle(1);
  };

  const currentConfig = phaseConfig[phase];
  const progress = ((currentConfig.duration - countdown) / currentConfig.duration) * 100;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl max-w-md w-full p-6 relative`}>
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 ${theme === 'dark' ? 'text-gray-400 hover:text-gray-200' : 'text-gray-400 hover:text-gray-600'} transition-colors`}
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mb-2`}>
          4-7-8 Breathing
        </h2>
        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mb-6`}>
          This technique calms your nervous system and reduces anxiety
        </p>

        {!isActive ? (
          <div className="text-center py-8">
            <div className="mb-6">
              <div className="text-6xl mb-4">🫁</div>
              <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-4`}>
                We'll do 4 cycles together:
              </p>
              <ul className={`text-left ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} text-sm space-y-2 max-w-xs mx-auto`}>
                <li>• Breathe IN for 4 seconds</li>
                <li>• HOLD for 7 seconds</li>
                <li>• Breathe OUT for 8 seconds</li>
                <li>• Rest for 2 seconds</li>
              </ul>
            </div>
            <button
              onClick={startExercise}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl hover:shadow-lg transition-all hover:scale-105 font-medium"
            >
              Start Exercise
            </button>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="mb-6">
              <div className="relative w-48 h-48 mx-auto">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className={theme === 'dark' ? 'text-gray-700' : 'text-gray-200'}
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="url(#gradient)"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 88}`}
                    strokeDashoffset={`${2 * Math.PI * 88 * (1 - progress / 100)}`}
                    className="transition-all duration-1000 ease-linear"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" className={currentConfig.color.split(' ')[0].replace('from-', 'stop-')} />
                      <stop offset="100%" className={currentConfig.color.split(' ')[1].replace('to-', 'stop-')} />
                    </linearGradient>
                  </defs>
                </svg>
                
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className={`text-6xl font-bold bg-gradient-to-r ${currentConfig.color} bg-clip-text text-transparent`}>
                    {countdown}
                  </div>
                  <div className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mt-2`}>
                    {currentConfig.label}
                  </div>
                </div>
              </div>
            </div>

            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
              Cycle {cycle} of 4
            </div>

            {cycle >= 4 && phase === 'rest' && countdown <= 1 && (
              <div className="mt-6">
                <p className={`text-lg font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'} mb-4`}>
                  ✨ Great job! How do you feel now?
                </p>
                <button
                  onClick={onClose}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all"
                >
                  I feel calmer
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BreathingExercise;
