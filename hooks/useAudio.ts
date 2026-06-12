import { useState, useCallback, useRef } from 'react';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { ensureAudioDir, getAudioPath } from '../utils/fileHelpers';

export function useAudio() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);

  const durationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const positionTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Use a ref so async callbacks always see the current sound instance
  const soundRef = useRef<Audio.Sound | null>(null);

  const clearPositionTimer = useCallback(() => {
    if (positionTimerRef.current) {
      clearInterval(positionTimerRef.current);
      positionTimerRef.current = null;
    }
  }, []);

  const unloadCurrentSound = useCallback(async () => {
    clearPositionTimer();
    if (soundRef.current) {
      const s = soundRef.current;
      soundRef.current = null;
      try {
        await s.unloadAsync();
      } catch {
        // Already unloaded — ignore
      }
    }
  }, [clearPositionTimer]);

  const startRecording = useCallback(async (): Promise<string | null> => {
    try {
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) return null;

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording: newRecording } = await Audio.Recording.createAsync({
        android: {
          extension: '.m4a',
          outputFormat: 2,
          audioEncoder: 3,
          sampleRate: 16000,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        ios: {
          extension: '.m4a',
          outputFormat: 'aac ',
          audioQuality: 127,
          sampleRate: 16000,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        web: {},
      });
      setRecording(newRecording);
      setIsRecording(true);

      const startTime = Date.now();
      durationTimerRef.current = setInterval(() => {
        setRecordingDuration(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);

      return '';
    } catch (err) {
      console.error('Failed to start recording:', err);
      return null;
    }
  }, []);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    if (!recording) return null;

    try {
      setIsRecording(false);
      if (durationTimerRef.current) {
        clearInterval(durationTimerRef.current);
        durationTimerRef.current = null;
      }

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (uri) {
        await ensureAudioDir();
        const noteId = Date.now().toString();
        const destPath = getAudioPath(noteId);
        await FileSystem.moveAsync({ from: uri, to: destPath });
        return destPath;
      }
      return null;
    } catch (err) {
      console.error('Failed to stop recording:', err);
      return null;
    }
  }, [recording]);

  const cancelRecording = useCallback(async () => {
    if (!recording) return;
    try {
      setIsRecording(false);
      if (durationTimerRef.current) {
        clearInterval(durationTimerRef.current);
        durationTimerRef.current = null;
      }
      await recording.stopAndUnloadAsync();
      setRecording(null);
      setRecordingDuration(0);
    } catch (err) {
      console.error('Failed to cancel recording:', err);
    }
  }, [recording]);

  const playAudio = useCallback(async (audioPath: string) => {
    try {
      await unloadCurrentSound();

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioPath },
        { shouldPlay: true }
      );
      soundRef.current = newSound;
      setIsPlaying(true);
      setPlaybackPosition(0);

      const initialStatus = await newSound.getStatusAsync();
      if (initialStatus.isLoaded) {
        setPlaybackDuration(initialStatus.durationMillis ?? 0);
      }

      newSound.setOnPlaybackStatusUpdate((status) => {
        // Guard: only act if this sound is still the active one
        if (soundRef.current !== newSound) return;
        if (status.isLoaded) {
          setPlaybackPosition(status.positionMillis ?? 0);
          if (status.didJustFinish) {
            setIsPlaying(false);
            setPlaybackPosition(0);
          }
        }
      });
    } catch (err) {
      console.error('Failed to play audio:', err);
    }
  }, [unloadCurrentSound]);

  const pauseAudio = useCallback(async () => {
    if (soundRef.current) {
      try {
        await soundRef.current.pauseAsync();
      } catch {
        // Sound may have been unloaded
      }
      setIsPlaying(false);
    }
  }, []);

  const seekAudio = useCallback(async (positionMillis: number) => {
    if (soundRef.current) {
      try {
        await soundRef.current.setPositionAsync(positionMillis);
        setPlaybackPosition(positionMillis);
      } catch {
        // Sound may have been unloaded
      }
    }
  }, []);

  const cleanup = useCallback(async () => {
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }
    await unloadCurrentSound();
    setIsPlaying(false);
    setPlaybackPosition(0);
    setPlaybackDuration(0);
  }, [unloadCurrentSound]);

  return {
    isRecording,
    isPlaying,
    recordingDuration,
    playbackPosition,
    playbackDuration,
    startRecording,
    stopRecording,
    cancelRecording,
    playAudio,
    pauseAudio,
    seekAudio,
    cleanup,
  };
}
