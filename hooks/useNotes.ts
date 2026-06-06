import { useEffect } from 'react';
import { useNotesStore } from '../store/notesStore';

export function useNotes() {
  const {
    notes,
    isLoading,
    searchQuery,
    loadNotes,
    loadNote,
    addNote,
    editNote,
    removeNote,
    togglePin,
    getCount,
    search,
    setSearchQuery,
  } = useNotesStore();

  useEffect(() => {
    loadNotes();
  }, []);

  return {
    notes,
    isLoading,
    searchQuery,
    loadNotes,
    loadNote,
    addNote,
    editNote,
    removeNote,
    togglePin,
    getCount,
    search,
    setSearchQuery,
  };
}
