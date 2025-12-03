import React, { useState } from 'react';
import { Deck } from '../types';
import { FlashcardView } from './FlashcardView';
import { Button } from './ui/Button';
import { ArrowLeft, ArrowRight, X, Shuffle } from 'lucide-react';

interface StudySessionProps {
  deck: Deck;
  onExit: () => void;
}

export const StudySession: React.FC<StudySessionProps> = ({ deck, onExit }) => {
  const [cards, setCards] = useState(deck.cards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 200);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 200);
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    setTimeout(() => {
      const shuffled = [...cards].sort(() => Math.random() - 0.5);
      setCards(shuffled);
      setCurrentIndex(0);
    }, 200);
  };

  const currentCard = cards[currentIndex];

  if (!currentCard) return <div>No cards in this deck.</div>;

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{deck.title}</h2>
          <p className="text-sm text-gray-500">Card {currentIndex + 1} of {cards.length}</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="ghost" onClick={handleShuffle} title="Shuffle Deck">
            <Shuffle size={20} />
          </Button>
          <Button variant="secondary" onClick={onExit}>
            <X size={20} className="mr-2" /> End Session
          </Button>
        </div>
      </div>

      {/* Card Area */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
        <FlashcardView 
          card={currentCard} 
          isFlipped={isFlipped} 
          onFlip={() => setIsFlipped(!isFlipped)} 
        />
      </div>

      {/* Controls */}
      <div className="mt-8 flex items-center justify-center gap-6">
        <Button 
          variant="secondary" 
          onClick={handlePrev}
          className="w-32"
        >
          <ArrowLeft size={20} /> Previous
        </Button>
        
        <div className="text-sm font-medium text-gray-400">
          Use arrow keys to navigate
        </div>

        <Button 
          variant="primary" 
          onClick={handleNext}
          className="w-32"
        >
          Next <ArrowRight size={20} />
        </Button>
      </div>
    </div>
  );
};