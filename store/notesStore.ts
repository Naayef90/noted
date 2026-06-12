import { create } from 'zustand';
import { Note } from '../types';
import {
  getAllNotes,
  getNoteById,
  insertNote,
  updateNote,
  deleteNote,
  deleteAllNotes,
  searchNotes,
  getNoteCount,
} from '../db/database';

interface NotesState {
  notes: Note[];
  isLoading: boolean;
  searchQuery: string;

  loadNotes: () => Promise<void>;
  loadNote: (id: string) => Promise<Note | null>;
  addNote: (note: Note) => Promise<void>;
  editNote: (id: string, updates: Partial<Pick<Note, 'title' | 'transcript' | 'is_pinned' | 'reminder_at'>>) => Promise<void>;
  removeNote: (id: string) => Promise<void>;
  togglePin: (id: string, isPinned: number) => Promise<void>;
  getCount: () => Promise<number>;
  clearAllNotes: () => Promise<void>;
  search: (query: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  isLoading: false,
  searchQuery: '',

  loadNotes: async () => {
    set({ isLoading: true });
    try {
      const notes = await getAllNotes();
      set({ notes, isLoading: false });
    } catch (error) {
      console.error('Failed to load notes:', error);
      set({ isLoading: false });
    }
  },

  loadNote: async (id: string) => {
    try {
      return await getNoteById(id);
    } catch (error) {
      console.error('Failed to load note:', error);
      return null;
    }
  },

  addNote: async (note: Note) => {
    try {
      await insertNote(note);
      set((state) => ({ notes: [note, ...state.notes] }));
    } catch (error) {
      console.error('Failed to add note:', error);
    }
  },

  editNote: async (id: string, updates) => {
    try {
      await updateNote(id, { ...updates, updated_at: Date.now() });
      set((state) => ({
        notes: state.notes.map((n) =>
          n.id === id ? { ...n, ...updates, updated_at: Date.now() } : n
        ),
      }));
    } catch (error) {
      console.error('Failed to update note:', error);
    }
  },

  removeNote: async (id: string) => {
    try {
      await deleteNote(id);
      set((state) => ({
        notes: state.notes.filter((n) => n.id !== id),
      }));
      const { useSettingsStore } = require('../store/settingsStore');
      useSettingsStore.getState().decrementNoteCount();
    } catch (error) {
      console.error('Failed to delete note:', error);
    }
  },

  togglePin: async (id: string, isPinned: number) => {
    const newPinned = isPinned ? 0 : 1;
    try {
      await updateNote(id, { is_pinned: newPinned, updated_at: Date.now() });
      set((state) => ({
        notes: state.notes
          .map((n) => (n.id === id ? { ...n, is_pinned: newPinned, updated_at: Date.now() } : n))
          .sort((a, b) => b.is_pinned - a.is_pinned || b.created_at - a.created_at),
      }));
    } catch (error) {
      console.error('Failed to toggle pin:', error);
    }
  },

  getCount: async () => {
    try {
      return await getNoteCount();
    } catch {
      return 0;
    }
  },

  clearAllNotes: async () => {
    try {
      await deleteAllNotes();
      set({ notes: [] });
    } catch (error) {
      console.error('Failed to clear all notes:', error);
    }
  },

  search: async (query: string) => {
    if (!query.trim()) {
      const notes = await getAllNotes();
      set({ notes, searchQuery: query });
      return;
    }
    try {
      const results = await searchNotes(query);
      set({ notes: results, searchQuery: query });
    } catch (error) {
      console.error('Search failed:', error);
    }
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },
}));
