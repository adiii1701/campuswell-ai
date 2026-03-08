import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MoodTrackerProps {
  initialMood: string;
  currentMood: string;
  theme?: 'light' | 'dark';
}

/**
 * Visual mood progression tracker
 */
const MoodTracker: React.FC<MoodTrackerProps> = ({ initialMood, currentMood, theme = 'light' }) => {
  const getMoodEmoji = (mood: string): string => {
    const moodMap: Record<string, string> = {
      'very_positive': '😊',
      'positive': '🙂',
      'neutral': '😐',
      'negative': '😟',
      'very_negative': '😰',
      'crisis': '😱'
    };
    return moodMap[mood] || '😐';
  };

  const getMoodLabel = (mood: string): string => {
    const labelMap: Record<string, string> = {
      'very_positive': 'Great',
      'positive': 'Good',
      'neutral': 'Okay',
      'negative': 'Struggling',
      'very_negative': 'Overwhelmed',
      'crisis': 'In Crisis'
    };
    return labelMap[mood] || 'Okay';
  };

  const getMoodScore = (mood: string): number => {
    const scoreMap: Record<string, number> = {
      'very_positive': 5,
      'positive': 4,
      'neutral': 3,
      'negative': 2,
      'very_negative': 1,
      'crisis': 0
    };
    return scoreMap[mood] || 3;
  };

  const initialScore = getMoodScore(initialMood);
  const currentScore = getMoodScore(currentMood);
  const improvement = currentScore - initialScore;

  let trendIcon;
  let trendText;
  let trendColor;

  if (improvement > 0) {
    trendIcon = <TrendingUp className="w-5 h-5" />;
    trendText = "You're feeling better!";
    trendColor = "text-green-600";
  } else if (improvement < 0) {
    trendIcon = <TrendingDown className="w-5 h-5" />;
    trendText = "Things feel harder now";
    trendColor = "text-orange-600";
  } else {
    trendIcon = <Minus className="w-5 h-5" />;
    trendText = "About the same";
    trendColor = "text-gray-600";
  }

  return (
    <div className={`${theme === 'dark' ? 'bg-gray-700' : 'bg-gradient-to-r from-blue-50 to-indigo-50'} rounded-xl p-4 my-4`}>
      <h3 className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-3`}>
        📈 Your Emotional Journey
      </h3>
      
      <div className="flex items-center justify-between">
        <div className="text-center">
          <div className="text-3xl mb-1">{getMoodEmoji(initialMood)}</div>
          <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            When you started
          </div>
          <div className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            {getMoodLabel(initialMood)}
          </div>
        </div>

        <div className={`flex flex-col items-center ${trendColor}`}>
          {trendIcon}
          <div className="text-xs font-medium mt-1">{trendText}</div>
        </div>

        <div className="text-center">
          <div className="text-3xl mb-1">{getMoodEmoji(currentMood)}</div>
          <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Right now
          </div>
          <div className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            {getMoodLabel(currentMood)}
          </div>
        </div>
      </div>

      {improvement > 0 && (
        <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mt-3 text-center`}>
          That's real progress! Talking through things is helping. 💙
        </p>
      )}
      
      {improvement < 0 && (
        <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mt-3 text-center`}>
          Sometimes talking about hard things makes them feel harder at first. That's okay.
        </p>
      )}
    </div>
  );
};

export default MoodTracker;
