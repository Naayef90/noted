import { useState, useCallback, useRef } from 'react';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { ensureAudioDir, getAudioPath } from '../utils/fileHelpers';

export function useAudio() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  const durationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const positionTimerRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = useCallback(async (): Promise<string | null> => {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(newRecording);
      setIsRecording(true);

      // Start duration timer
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
      }

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (uri) {
        const audioDir = await ensureAudioDir();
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
      if (sound) {
        await sound.unloadAsync();
      }
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioPath },
        { shouldPlay: true }
      );
      setSound(newSound);
      setIsPlaying(true);

      const status = await newSound.getStatusAsync();
      if (status.isLoaded) {
        setPlaybackDuration(status.durationMillis || 0);
      }

      positionTimerRef.current = setInterval(async () => {
        const status = await newSound.getStatusAsync();
        if (status.isLoaded) {
          setPlaybackPosition(status.positionMillis || 0);
          if (status.didJustFinish) {
            setIsPlaying(false);
            setPlaybackPosition(0);
            if (positionTimerRef.current) {
              clearInterval(positionTimerRef.current);
            }
          }
        }
      }, 100);

      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setIsPlaying(false);
          setPlaybackPosition(0);
          if (positionTimerRef.current) {
            clearInterval(positionTimerRef.current);
          }
        }
      });
    } catch (err) {
      console.error('Failed to play audio:', err);
    }
  }, [sound]);

  const pauseAudio = useCallback(async () => {
    if (sound) {
      await sound.pauseAsync();
      setIsPlaying(false);
      if (positionTimerRef.current) {
        clearInterval(positionTimerRef.current);
      }
    }
  }, [sound]);

  const seekAudio = useCallback(async (positionMillis: number) => {
    if (sound) {
      await sound.setPositionAsync(positionMillis);
      setPlaybackPosition(positionMillis);
    }
  }, [sound]);

  const cleanup = useCallback(async () => {
    if (sound) {
      await sound.unloadAsync();
    }
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
    }
    if (positionTimerRef.current) {
      clearInterval(positionTimerRef.current);
    }
  }, [sound]);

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
