import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../hooks/useAudio';
import { useWhisper } from '../hooks/useWhisper';
import { useNotesStore } from '../store/notesStore';
import { useSettingsStore } from '../store/settingsStore';
import { WaveformAnimation } from '../components/WaveformAnimation';
import { colors, spacing } from '../constants/theme';
import { formatDuration } from '../utils/formatDate';
import { generateTitle } from '../utils/autoTitle';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function RecordScreen() {
  const { isRecording, recordingDuration, startRecording, stopRecording, cancelRecording } = useAudio();
  const { isTranscribing, downloadProgress, isDownloading, downloadModel, initWhisper, transcribeAudio } = useWhisper();
  const addNote = useNotesStore((s) => s.addNote);
  const transcriptionLanguage = useSettingsStore((s) => s.transcriptionLanguage);
  const incrementNoteCount = useSettingsStore((s) => s.incrementNoteCount);
  const [recordedAudioPath, setRecordedAudioPath] = useState<string | null>(null);
  const [recordedDuration, setRecordedDuration] = useState(0);
  const [statusText, setStatusText] = useState('');
  const hasStartedRef = useRef(false);

  useEffect(() => {
    async function init() {
      const modelExists = await downloadModel();
      if (modelExists) {
        await initWhisper();
      }
    }
    init();
  }, []);

  useEffect(() => {
    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      startRecording();
    }
  }, []);

  const handleStop = async () => {
    const audioPath = await stopRecording();
    if (audioPath) {
      setRecordedAudioPath(audioPath);
      setRecordedDuration(recordingDuration);
      setStatusText('Transcribing...');

      const transcript = await transcribeAudio(audioPath, transcriptionLanguage);

      const now = Date.now();
      const title = generateTitle(transcript);
      const noteId = `note_${now}`;

      const newNote = {
        id: noteId,
        title,
        transcript,
        audio_path: audioPath,
        duration_seconds: recordingDuration,
        created_at: now,
        updated_at: now,
        is_pinned: 0,
        reminder_at: null,
      };

      await addNote(newNote);
      await incrementNoteCount();

      router.replace(`/note/${noteId}`);
    }
  };

  const handleCancel = async () => {
    await cancelRecording();
    router.back();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>

      <View style={styles.centerContent}>
        {isDownloading ? (
          <View style={styles.downloadStatus}>
            <Text style={styles.statusTitle}>Downloading Whisper Model...</Text>
            <View style={styles.progressBar}>
              <View
                style={[styles.progressFill, { width: `${downloadProgress * 100}%` }]}
              />
            </View>
            <Text style={styles.statusSubtitle}>
              {Math.round(downloadProgress * 100)}%
            </Text>
          </View>
        ) : isTranscribing ? (
          <View style={styles.transcribingStatus}>
            <Text style={styles.statusTitle}>Transcribing...</Text>
            <Text style={styles.statusSubtitle}>
              Converting your voice to text
            </Text>
          </View>
        ) : (
          <>
            <WaveformAnimation isActive={isRecording} color="rgba(160,130,240,0.7)" />
            <Text style={styles.timer}>{formatDuration(recordingDuration)}</Text>
            <Text style={styles.recordingLabel}>
              {isRecording ? 'Recording...' : 'Ready'}
            </Text>
          </>
        )}
      </View>

      <View style={styles.bottomContent}>
        {!isDownloading && !isTranscribing && (
          <TouchableOpacity style={styles.stopButton} onPress={handleStop}>
            <View style={styles.stopInner} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.recordBg,
  },
  cancelButton: {
    position: 'absolute',
    top: 60,
    left: spacing.xl,
    zIndex: 10,
    padding: spacing.sm,
  },
  cancelText: {
    color: '#FFFFFF',
    fontSize: 16,
    opacity: 0.7,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxl,
  },
  timer: {
    color: '#E8DCFF',
    fontSize: 48,
    fontWeight: '200',
    marginTop: spacing.xxl,
    fontVariant: ['tabular-nums'],
  },
  recordingLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    marginTop: spacing.md,
  },
  downloadStatus: {
    alignItems: 'center',
  },
  statusTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: spacing.lg,
  },
  statusSubtitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    marginTop: spacing.sm,
  },
  progressBar: {
    width: SCREEN_WIDTH * 0.6,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  transcribingStatus: {
    alignItems: 'center',
  },
  bottomContent: {
    paddingBottom: 80,
    alignItems: 'center',
  },
  stopButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.recordAccent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopInner: {
    width: 28,
    height: 28,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
});
