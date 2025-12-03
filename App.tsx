import React, { useState, useEffect, useRef } from 'react';
import { Plus, Upload, GraduationCap } from 'lucide-react';
import { DeckList } from './components/DeckList';
import { StudySession } from './components/StudySession';
import { Button } from './components/ui/Button';
import { parseExcelFile } from './services/excelService';
import { Deck, Flashcard, ViewMode } from './types';

// Robust ID generator that works in non-secure contexts
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

// Initial dummy data to show app structure if empty
const INITIAL_DECKS: Deck[] = [
  {
    id: '1',
    title: 'Spanish Basics',
    createdAt: Date.now(),
    cards: [
      { id: 'c1', front: 'Hola', back: 'Hello' },
      { id: 'c2', front: 'Adiós', back: 'Goodbye' },
      { id: 'c3', front: 'Gracias', back: 'Thank you' },
    ]
  }
];

export default function App() {
  const [decks, setDecks] = useState<Deck[]>(() => {
    const saved = localStorage.getItem('flashmaster_decks');
    return saved ? JSON.parse(saved) : INITIAL_DECKS;
  });
  
  const [activeDeck, setActiveDeck] = useState<Deck | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [isImporting, setIsImporting] = useState(false);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'import' | 'delete'>('create');
  const [deckNameInput, setDeckNameInput] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [deckToDelete, setDeckToDelete] = useState<string | null>(null);
  
  // File input ref for Excel upload
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('flashmaster_decks', JSON.stringify(decks));
  }, [decks]);

  const handleOpenCreateModal = () => {
    setModalMode('create');
    setDeckNameInput('');
    setIsModalOpen(true);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setPendingFile(file);
    setModalMode('import');
    // Default name is filename without extension
    const defaultName = file.name.replace(/\.[^/.]+$/, "");
    setDeckNameInput(defaultName);
    setIsModalOpen(true);
    
    // Reset input so same file can be selected again
    event.target.value = '';
  };

  const handleModalConfirm = async () => {
    // Handle Delete
    if (modalMode === 'delete' && deckToDelete) {
        setDecks(decks.filter(d => d.id !== deckToDelete));
        if (activeDeck?.id === deckToDelete) {
            setActiveDeck(null);
            setViewMode('list');
        }
        setIsModalOpen(false);
        setDeckToDelete(null);
        return;
    }

    // Handle Create and Import
    if (!deckNameInput.trim()) return;

    if (modalMode === 'create') {
        const newDeck: Deck = {
            id: generateId(),
            title: deckNameInput.trim(),
            cards: [],
            createdAt: Date.now()
        };
        setDecks([newDeck, ...decks]);
        setIsModalOpen(false);
    } else if (modalMode === 'import' && pendingFile) {
        setIsImporting(true);
        try {
            const cards = await parseExcelFile(pendingFile);
            const newDeck: Deck = {
                id: generateId(),
                title: deckNameInput.trim(),
                cards,
                createdAt: Date.now()
            };
            setDecks([newDeck, ...decks]);
            setIsModalOpen(false);
            setPendingFile(null);
        } catch (error) {
            console.error(error);
            alert(`Error parsing Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`);
            // Don't close modal on error so they can try again or cancel
        } finally {
            setIsImporting(false);
        }
    }
  };

  const handleDeleteDeck = (id: string) => {
    setDeckToDelete(id);
    setModalMode('delete');
    setIsModalOpen(true);
  };

  const startStudy = (deck: Deck) => {
    setActiveDeck(deck);
    setViewMode('study');
  };

  const openDeckEditor = (deck: Deck) => {
    setActiveDeck(deck);
    setViewMode('edit');
  };

  // Simple deck editor render function
  const renderEditor = () => {
    if (!activeDeck) return null;
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Editing: {activeDeck.title}</h2>
          <Button variant="secondary" onClick={() => setViewMode('list')}>Done</Button>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-12 bg-gray-50 border-b border-gray-200 p-4 font-semibold text-gray-600">
            <div className="col-span-5">Front</div>
            <div className="col-span-5">Back</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>
          <div className="divide-y divide-gray-100">
            {activeDeck.cards.map((card) => (
              <div key={card.id} className="grid grid-cols-12 p-4 items-center gap-4 hover:bg-gray-50">
                 <div className="col-span-5 text-gray-800 whitespace-pre-wrap">{card.front}</div>
                 <div className="col-span-5 text-gray-600 whitespace-pre-wrap">{card.back}</div>
                 <div className="col-span-2 text-right">
                   <button 
                    onClick={() => {
                       const newCards = activeDeck.cards.filter(c => c.id !== card.id);
                       const updatedDeck = { ...activeDeck, cards: newCards };
                       setDecks(decks.map(d => d.id === activeDeck.id ? updatedDeck : d));
                       setActiveDeck(updatedDeck);
                    }}
                    className="text-red-500 hover:bg-red-50 p-2 rounded-lg text-sm"
                   >
                     Remove
                   </button>
                 </div>
              </div>
            ))}
            {activeDeck.cards.length === 0 && (
               <div className="p-8 text-center text-gray-500">No cards yet. Add some or import from Excel.</div>
            )}
          </div>
          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <Button 
               variant="primary" 
               className="w-full"
               onClick={() => {
                 const front = prompt("Front text:");
                 if (!front) return;
                 const back = prompt("Back text:");
                 if (!back) return;
                 const newCard: Flashcard = { id: generateId(), front, back };
                 const updatedDeck = { ...activeDeck, cards: [...activeDeck.cards, newCard] };
                 setDecks(decks.map(d => d.id === activeDeck.id ? updatedDeck : d));
                 setActiveDeck(updatedDeck);
               }}
            >
              <Plus size={18} /> Add New Card
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const getModalTitle = () => {
    switch(modalMode) {
        case 'create': return 'Create New Deck';
        case 'import': return 'Import Deck';
        case 'delete': return 'Delete Deck';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setViewMode('list')}
          >
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <GraduationCap size={24} />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              FlashMaster AI
            </h1>
          </div>
          
          {viewMode === 'list' && (
            <div className="flex gap-3">
              <input 
                type="file" 
                accept=".xlsx, .xls" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileSelect}
              />
              <Button 
                variant="secondary" 
                onClick={() => fileInputRef.current?.click()}
                isLoading={isImporting}
              >
                <Upload size={18} /> Import Excel
              </Button>
              <Button onClick={handleOpenCreateModal}>
                <Plus size={18} /> New Deck
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {viewMode === 'list' && (
          <>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">My Decks</h2>
              <p className="text-gray-500">Select a deck to start studying or manage your flashcards.</p>
            </div>
            <DeckList 
              decks={decks} 
              onSelectDeck={openDeckEditor} 
              onDeleteDeck={handleDeleteDeck}
              onStudyDeck={startStudy}
            />
          </>
        )}

        {viewMode === 'study' && activeDeck && (
          <StudySession deck={activeDeck} onExit={() => setViewMode('list')} />
        )}

        {viewMode === 'edit' && activeDeck && renderEditor()}
      </main>

      {/* Custom Modal for Deck Creation/Import/Delete */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {getModalTitle()}
            </h3>
            
            {modalMode === 'delete' ? (
                <div className="mb-6">
                    <p className="text-gray-600">Are you sure you want to delete this deck? This action cannot be undone.</p>
                </div>
            ) : (
                <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Deck Name</label>
                <input 
                    type="text" 
                    value={deckNameInput}
                    onChange={(e) => setDeckNameInput(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder={modalMode === 'create' ? "e.g., Biology Chapter 1" : "Name your imported deck"}
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleModalConfirm()}
                />
                {modalMode === 'import' && (
                    <p className="mt-2 text-xs text-gray-500">
                        Importing from: <span className="font-medium text-gray-700">{pendingFile?.name}</span>
                    </p>
                )}
                </div>
            )}

            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={() => { setIsModalOpen(false); setPendingFile(null); setDeckToDelete(null); }}>Cancel</Button>
              <Button 
                variant={modalMode === 'delete' ? 'danger' : 'primary'}
                onClick={handleModalConfirm}
                disabled={modalMode !== 'delete' && (!deckNameInput.trim() || (modalMode === 'import' && isImporting))}
                isLoading={modalMode === 'import' && isImporting}
              >
                {modalMode === 'create' ? 'Create Deck' : modalMode === 'import' ? 'Import' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}