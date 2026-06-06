import { create } from 'zustand';
import { getSetting, setSetting } from '../db/database';
import { STORE_KEYS } from '../constants/config';

interface SettingsState {
  theme: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  transcriptionLanguage: string;
  isPremium: boolean;
  noteCount: number;

  loadSettings: () => Promise<void>;
  setTheme: (theme: 'light' | 'dark' | 'system') => Promise<void>;
  setFontSize: (size: 'small' | 'medium' | 'large') => Promise<void>;
  setTranscriptionLanguage: (lang: string) => Promise<void>;
  setPremium: (premium: boolean) => Promise<void>;
  incrementNoteCount: () => Promise<void>;
  decrementNoteCount: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  theme: 'system',
  fontSize: 'medium',
  transcriptionLanguage: 'auto',
  isPremium: false,
  noteCount: 0,

  loadSettings: async () => {
    try {
      const theme = await getSetting(STORE_KEYS.THEME);
      const fontSize = await getSetting(STORE_KEYS.FONT_SIZE);
      const lang = await getSetting(STORE_KEYS.TRANSCRIPTION_LANGUAGE);
      const premium = await getSetting(STORE_KEYS.IS_PREMIUM);
      const count = await getSetting(STORE_KEYS.NOTE_COUNT);

      set({
        theme: (theme as 'light' | 'dark' | 'system') || 'system',
        fontSize: (fontSize as 'small' | 'medium' | 'large') || 'medium',
        transcriptionLanguage: lang || 'auto',
        isPremium: premium === 'true',
        noteCount: parseInt(count || '0', 10),
      });
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  },

  setTheme: async (theme) => {
    await setSetting(STORE_KEYS.THEME, theme);
    set({ theme });
  },

  setFontSize: async (fontSize) => {
    await setSetting(STORE_KEYS.FONT_SIZE, fontSize);
    set({ fontSize });
  },

  setTranscriptionLanguage: async (transcriptionLanguage) => {
    await setSetting(STORE_KEYS.TRANSCRIPTION_LANGUAGE, transcriptionLanguage);
    set({ transcriptionLanguage });
  },

  setPremium: async (isPremium) => {
    await setSetting(STORE_KEYS.IS_PREMIUM, isPremium ? 'true' : 'false');
    set({ isPremium });
  },

  incrementNoteCount: async () => {
    const newCount = get().noteCount + 1;
    await setSetting(STORE_KEYS.NOTE_COUNT, newCount.toString());
    set({ noteCount: newCount });
  },

  decrementNoteCount: async () => {
    const newCount = Math.max(0, get().noteCount - 1);
    await setSetting(STORE_KEYS.NOTE_COUNT, newCount.toString());
    set({ noteCount: newCount });
  },
}));
