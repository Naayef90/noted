import * as FileSystem from 'expo-file-system';
import { AUDIO_DIR, AUDIO_FORMAT } from '../constants/config';

export async function ensureAudioDir(): Promise<string> {
  const audioDir = FileSystem.documentDirectory + AUDIO_DIR;
  const dirInfo = await FileSystem.getInfoAsync(audioDir);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(audioDir, { intermediates: true });
  }
  return audioDir;
}

export function getAudioPath(noteId: string): string {
  return FileSystem.documentDirectory + AUDIO_DIR + noteId + AUDIO_FORMAT;
}

export async function deleteAudioFile(audioPath: string): Promise<void> {
  try {
    const info = await FileSystem.getInfoAsync(audioPath);
    if (info.exists) {
      await FileSystem.deleteAsync(audioPath);
    }
  } catch (error) {
    console.error('Error deleting audio file:', error);
  }
}

export async function getWhisperModelPath(): Promise<string> {
  return FileSystem.documentDirectory + 'whisper/ggml-base.bin';
}

export async function ensureWhisperDir(): Promise<string> {
  const whisperDir = FileSystem.documentDirectory + 'whisper/';
  const dirInfo = await FileSystem.getInfoAsync(whisperDir);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(whisperDir, { intermediates: true });
  }
  return whisperDir;
}
