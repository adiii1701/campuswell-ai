import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CopyButtonProps {
  text: string;
  theme?: 'light' | 'dark';
}

/**
 * Copy button for bot messages
 */
const CopyButton: React.FC<CopyButtonProps> = ({ text, theme = 'light' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded ${
        theme === 'dark' 
          ? 'hover:bg-gray-600 text-gray-400' 
          : 'hover:bg-gray-200 text-gray-500'
      }`}
      title={copied ? 'Copied!' : 'Copy message'}
    >
      {copied ? (
        <Check className="w-4 h-4 text-green-600" />
      ) : (
        <Copy className="w-4 h-4" />
      )}
    </button>
  );
};

export default CopyButton;
