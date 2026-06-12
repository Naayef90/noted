import { useState, useCallback, useRef } from 'react';
import * as FileSystem from 'expo-file-system';
import { FFmpegKit, ReturnCode } from 'ffmpeg-kit-react-native';
import { getWhisperModelPath, ensureWhisperDir } from '../utils/fileHelpers';
import { WHISPER_MODEL_URL } from '../constants/config';

export function useWhisper() {
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const whisperContextRef = useRef<any>(null);

  const checkModelExists = useCallback(async (): Promise<boolean> => {
    try {
      const modelPath = await getWhisperModelPath();
      const info = await FileSystem.getInfoAsync(modelPath);
      if (!info.exists) return false;
      // Reject obviously incomplete downloads (model should be >10MB)
      if ((info as any).size && (info as any).size < 10_000_000) {
        await FileSystem.deleteAsync(modelPath, { idempotent: true });
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  const downloadModel = useCallback(async (): Promise<boolean> => {
    try {
      const exists = await checkModelExists();
      if (exists) {
        return true;
      }

      setIsDownloading(true);
      setDownloadProgress(0);
      setError(null);

      await ensureWhisperDir();
      const modelPath = await getWhisperModelPath();

      const downloadResumable = FileSystem.createDownloadResumable(
        WHISPER_MODEL_URL,
        modelPath,
        {},
        (progress) => {
          const pct = progress.totalBytesExpectedToWrite > 0
            ? progress.totalBytesWritten / progress.totalBytesExpectedToWrite
            : 0;
          setDownloadProgress(pct);
        }
      );

      const result = await downloadResumable.downloadAsync();
      setIsDownloading(false);

      if (!result || result.status !== 200) {
        setError('Download failed. Please check your connection and try again.');
        await FileSystem.deleteAsync(modelPath, { idempotent: true });
        return false;
      }

      return true;
    } catch (err) {
      console.error('Whisper model download error:', err);
      setError('Failed to download transcription model. Check your internet connection.');
      setIsDownloading(false);
      return false;
    }
  }, [checkModelExists]);

  const initWhisper = useCallback(async (): Promise<boolean> => {
    try {
      const modelPath = await getWhisperModelPath();
      const { initWhisper: whisperInit } = require('whisper.rn');
      console.log('Initializing Whisper from:', modelPath);
      const context = await whisperInit({ filePath: modelPath });
      whisperContextRef.current = context;
      setIsModelLoaded(true);
      console.log('Whisper initialized successfully');
      return true;
    } catch (err) {
      console.error('Whisper init failed:', err);
      setError('Failed to initialize transcription engine.');
      return false;
    }
  }, []);

  const convertToWav = useCallback(async (inputPath: string): Promise<string | null> => {
    const wavPath = inputPath.replace(/\.[^.]+$/, '_converted.wav');
    console.log('Converting audio to WAV:', wavPath);
    const session = await FFmpegKit.execute(`-y -i "${inputPath}" -ar 16000 -ac 1 -f wav "${wavPath}"`);
    const returnCode = await session.getReturnCode();
    if (ReturnCode.isSuccess(returnCode)) {
      console.log('Audio conversion successful');
      return wavPath;
    }
    const logs = await session.getAllLogsAsString();
    console.error('FFmpeg conversion failed:', logs);
    return null;
  }, []);

  const transcribeAudio = useCallback(async (
    audioPath: string,
    language?: string
  ): Promise<string> => {
    setIsTranscribing(true);
    setError(null);
    let wavPath: string | null = null;
    try {
      const context = whisperContextRef.current;
      if (!context) {
        console.warn('Whisper context not ready — skipping transcription');
        setIsTranscribing(false);
        return '';
      }

      wavPath = await convertToWav(audioPath);
      if (!wavPath) {
        setError('Audio conversion failed.');
        setIsTranscribing(false);
        return '';
      }

      // whisper.cpp defaults to language "en" when none is given, which forces
      // English transcription — always pass the language, 'auto' enables detection
      const options: Record<string, any> = {
        maxLen: 0,
        language: language || 'auto',
      };
      console.log('Transcribing WAV:', wavPath);
      const { promise } = context.transcribe(wavPath, options);
      const { result } = await promise;
      console.log('Transcription result:', result?.substring(0, 80));
      setIsTranscribing(false);
      return (result || '').trim();
    } catch (err) {
      console.error('Transcription error:', err);
      setError('Transcription failed.');
      setIsTranscribing(false);
      return '';
    } finally {
      if (wavPath) {
        FileSystem.deleteAsync(wavPath, { idempotent: true }).catch(() => {});
      }
    }
  }, [convertToWav]);

  const releaseWhisper = useCallback(async () => {
    try {
      if (whisperContextRef.current) {
        await whisperContextRef.current.release();
        whisperContextRef.current = null;
      }
      setIsModelLoaded(false);
    } catch (err) {
      console.error('Failed to release Whisper:', err);
    }
  }, []);

  return {
    isModelLoaded,
    isDownloading,
    downloadProgress,
    isTranscribing,
    error,
    checkModelExists,
    downloadModel,
    initWhisper,
    transcribeAudio,
    releaseWhisper,
  };
}
