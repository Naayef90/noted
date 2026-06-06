export interface Note {
  id: string;
  title: string;
  transcript: string;
  audio_path: string;
  duration_seconds: number;
  created_at: number;
  updated_at: number;
  is_pinned: number;
  reminder_at: number | null;
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  font_size: 'small' | 'medium' | 'large';
  transcription_language: string;
  is_premium: boolean;
  note_count: number;
}

export type FontSizeScale = {
  base: number;
  title: number;
  body: number;
  caption: number;
};
