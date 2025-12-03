import * as XLSX from 'xlsx';
import { Flashcard } from '../types';

// Robust ID generator that works in non-secure contexts
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

export const parseExcelFile = async (file: File): Promise<Flashcard[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error("File is empty"));
          return;
        }

        const workbook = XLSX.read(data, { type: 'array' });
        
        if (workbook.SheetNames.length === 0) {
            reject(new Error("Excel file contains no sheets"));
            return;
        }

        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        // Convert to JSON, array of arrays
        const jsonData = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 });

        const cards: Flashcard[] = [];

        // We assume strictly 2 columns.
        jsonData.forEach((row) => {
          if (row && row.length >= 2) {
            const front = row[0] ? String(row[0]).trim() : '';
            const back = row[1] ? String(row[1]).trim() : '';
            
            if (front && back) {
              cards.push({
                id: generateId(),
                front,
                back
              });
            }
          }
        });

        if (cards.length === 0) {
          reject(new Error("No valid flashcards found. Please ensure the first sheet has 2 columns (Front, Back)."));
        } else {
          resolve(cards);
        }

      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};