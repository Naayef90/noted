import { useState, useCallback, useRef } from 'react';
import * as FileSystem from 'expo-file-system';
import { getWhisperModelPath, ensureWhisperDir } from '../utils/fileHelpers';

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
      return info.exists;
    } catch {
      return false;
    }
  }, []);

  const downloadModel = useCallback(async (): Promise<boolean> => {
    try {
      const exists = await checkModelExists();
      if (exists) {
        setIsModelLoaded(true);
        return true;
      }

      setIsDownloading(true);
      setDownloadProgress(0);
      setError(null);

      await ensureWhisperDir();
      const modelPath = await getWhisperModelPath();

      const downloadResumable = FileSystem.createDownloadResumable(
        'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin',
        modelPath,
        {},
        (downloadProgress) => {
          const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
          setDownloadProgress(progress);
        }
      );

      await downloadResumable.downloadAsync();
      setIsDownloading(false);
      setIsModelLoaded(true);
      return true;
    } catch (err) {
      setError('Failed to download model. Please try again.');
      setIsDownloading(false);
      return false;
    }
  }, [checkModelExists]);

  const initWhisper = useCallback(async (): Promise<boolean> => {
    try {
      const modelPath = await getWhisperModelPath();
      const { initWhisper: whisperInit } = require('whisper.rn');
      const context = await whisperInit({ filePath: modelPath });
      whisperContextRef.current = context;
      setIsModelLoaded(true);
      return true;
    } catch (err) {
      setError('Failed to initialize Whisper');
      return false;
    }
  }, []);

  const transcribeAudio = useCallback(async (
    audioPath: string,
    language?: string
  ): Promise<string> => {
    setIsTranscribing(true);
    setError(null);
    try {
      const context = whisperContextRef.current;
      if (!context) {
        throw new Error('Whisper not initialized');
      }
      const options: Record<string, any> = {};
      if (language && language !== 'auto') {
        options.language = language;
      }
      const { promise } = context.transcribe(audioPath, options);
      const { result } = await promise;
      setIsTranscribing(false);
      return result || '';
    } catch (err) {
      setError('Transcription failed');
      setIsTranscribing(false);
      return '';
    }
  }, []);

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
