import React from 'react';
import { Deck } from '../types';
import { Folder, Trash2, Play, Layers } from 'lucide-react';
import { Button } from './ui/Button';

interface DeckListProps {
  decks: Deck[];
  onSelectDeck: (deck: Deck) => void;
  onDeleteDeck: (id: string) => void;
  onStudyDeck: (deck: Deck) => void;
}

export const DeckList: React.FC<DeckListProps> = ({ decks, onSelectDeck, onDeleteDeck, onStudyDeck }) => {
  if (decks.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100">
        <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Layers className="text-blue-500 w-10 h-10" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">No Decks Yet</h3>
        <p className="text-gray-500 max-w-md mx-auto">
          Create a new deck manually or upload an Excel file to get started with your study session.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {decks.map((deck) => (
        <div 
          key={deck.id} 
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 flex flex-col h-full"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                <Folder size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 line-clamp-1" title={deck.title}>{deck.title}</h3>
                <p className="text-sm text-gray-500">{deck.cards.length} cards</p>
              </div>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDeleteDeck(deck.id);
              }}
              className="text-gray-400 hover:text-red-500 transition-colors p-2"
              title="Delete Deck"
            >
              <Trash2 size={18} />
            </button>
          </div>
          
          <div className="mt-auto flex gap-3">
            <Button 
              variant="secondary" 
              className="flex-1 text-sm" 
              onClick={() => onSelectDeck(deck)}
            >
              Edit Cards
            </Button>
            <Button 
              variant="primary" 
              className="flex-1 text-sm"
              onClick={() => onStudyDeck(deck)}
              disabled={deck.cards.length === 0}
            >
              <Play size={16} /> Study
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};