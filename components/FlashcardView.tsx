import React, { useState, useEffect } from 'react';
import { Flashcard } from '../types';
import { RefreshCw, Lightbulb } from 'lucide-react';
import { explainCardContent } from '../services/geminiService';

interface FlashcardViewProps {
  card: Flashcard;
  isFlipped: boolean;
  onFlip: () => void;
}

export const FlashcardView: React.FC<FlashcardViewProps> = ({ card, isFlipped, onFlip }) => {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loadingExplanation, setLoadingExplanation] = useState(false);

  // Reset explanation when card changes
  useEffect(() => {
    setExplanation(null);
    setLoadingExplanation(false);
  }, [card]);

  const handleExplain = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card flip
    if (explanation) return; // Already explained

    setLoadingExplanation(true);
    const text = await explainCardContent(card.front, card.back);
    setExplanation(text);
    setLoadingExplanation(false);
  };

  return (
    <div className="w-full max-w-2xl h-96 perspective-1000 cursor-pointer group" onClick={onFlip}>
      <div className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${isFlipped ? 'rotate-y-180' : ''}`}>
        
        {/* Front Face */}
        <div className="absolute w-full h-full backface-hidden bg-white border border-gray-200 rounded-2xl shadow-xl flex flex-col items-center justify-center p-8 overflow-y-auto">
          <span className="absolute top-4 left-4 text-xs font-bold text-blue-500 tracking-wider uppercase">Front</span>
          <p className="text-3xl font-medium text-gray-800 text-center select-none whitespace-pre-wrap">{card.front}</p>
          <div className="absolute bottom-4 text-gray-400 text-sm flex items-center gap-2">
            <RefreshCw size={14} /> Click to flip
          </div>
        </div>

        {/* Back Face */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-blue-50 border border-blue-100 rounded-2xl shadow-xl flex flex-col items-center justify-center p-8 overflow-y-auto">
          <span className="absolute top-4 left-4 text-xs font-bold text-blue-500 tracking-wider uppercase">Back</span>
          <p className="text-2xl font-medium text-gray-800 text-center select-none mb-6 whitespace-pre-wrap">{card.back}</p>
          
          {/* AI Explanation Section */}
          <div className="mt-4 w-full">
            {!explanation && !loadingExplanation && (
              <button 
                onClick={handleExplain}
                className="mx-auto flex items-center gap-2 text-sm text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-full transition-colors"
              >
                <Lightbulb size={16} />
                Ask AI to Explain
              </button>
            )}
            
            {loadingExplanation && (
              <div className="flex justify-center text-indigo-500">
                <span className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {explanation && (
              <div className="bg-white/60 p-4 rounded-xl border border-indigo-100 text-sm text-indigo-900 animate-in fade-in slide-in-from-bottom-2 text-left">
                <div className="flex items-center gap-2 font-semibold mb-1 text-indigo-700">
                  <Lightbulb size={14} /> AI Insight
                </div>
                {explanation}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};