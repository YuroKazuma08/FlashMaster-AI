export interface Flashcard {
  id: string;
  front: string;
  back: string;
}

export interface Deck {
  id: string;
  title: string;
  cards: Flashcard[];
  createdAt: number;
}

export type ViewMode = 'list' | 'study' | 'edit';

export interface ExcelRow {
  0: string; // Front
  1: string; // Back
}