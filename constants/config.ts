export const FREE_NOTE_LIMIT = 15;

export const PRODUCT_ID = 'voicenotes_premium_lifetime';

export const DEEP_LINK_SCHEME = 'voicenotes';

// Quantized base model (~78MB) — matches spec's "base model ~75MB", same accuracy class as full base
export const WHISPER_MODEL_URL = 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base-q8_0.bin';
export const WHISPER_MODEL_FILENAME = 'ggml-base-q8_0.bin';

export const AUDIO_FORMAT = '.m4a';
export const AUDIO_DIR = 'audio/';

export const STORE_KEYS = {
  THEME: 'theme',
  FONT_SIZE: 'font_size',
  TRANSCRIPTION_LANGUAGE: 'transcription_language',
  APP_LANGUAGE: 'app_language',
  IS_PREMIUM: 'is_premium',
  NOTE_COUNT: 'note_count',
} as const;
