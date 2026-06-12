import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, StatusBar, Alert } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { useAudio } from '../hooks/useAudio';
import { useWhisper } from '../hooks/useWhisper';
import { useNotesStore } from '../store/notesStore';
import { useSettingsStore } from '../store/settingsStore';
import { WaveformAnimation } from '../components/WaveformAnimation';
import { colors, spacing } from '../constants/theme';
import { formatDuration } from '../utils/formatDate';
import { generateTitle } from '../utils/autoTitle';
import { useT } from '../utils/i18n';

const { width: W } = Dimensions.get('window');

// Deep-linked screens may have no history — fall back to the notes screen
function goBackOrHome() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}

function PulseRing() {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.6);

  useEffect(() => {
    scale.value = withRepeat(
      withTiming(1.6, { duration: 1200, easing: Easing.out(Easing.ease) }),
      -1,
      false
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 1200 }),
        withTiming(0.6, { duration: 0 })
      ),
      -1,
      false
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        styles.pulseRing,
        style,
      ]}
    />
  );
}

export default function RecordScreen() {
  const { isRecording, recordingDuration, startRecording, stopRecording, cancelRecording } = useAudio();
  const { isTranscribing, isDownloading, downloadProgress, error: whisperError, isModelLoaded, downloadModel, initWhisper, transcribeAudio } = useWhisper();
  const addNote = useNotesStore((s) => s.addNote);
  const transcriptionLanguage = useSettingsStore((s) => s.transcriptionLanguage);
  const incrementNoteCount = useSettingsStore((s) => s.incrementNoteCount);
  const hasStarted = useRef(false);
  const [modelReady, setModelReady] = useState(false);
  const t = useT();

  useEffect(() => {
    async function init() {
      const exists = await downloadModel();
      if (exists) {
        const ok = await initWhisper();
        setModelReady(ok);
      }
    }
    init();
  }, []);

  useEffect(() => {
    if (!hasStarted.current) {
      hasStarted.current = true;
      startRecording().then((result) => {
        if (result === null) {
          Alert.alert(
            t('micAccessTitle'),
            t('micAccessBody'),
            [{ text: t('ok'), onPress: () => goBackOrHome() }]
          );
        }
      });
    }
  }, []);

  const handleStop = async () => {
    const audioPath = await stopRecording();
    if (!audioPath) return;

    const transcript = modelReady
      ? await transcribeAudio(audioPath, transcriptionLanguage)
      : '';

    const now = Date.now();
    const noteId = `note_${now}`;
    const title = generateTitle(transcript);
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
  };

  const handleCancel = async () => {
    await cancelRecording();
    goBackOrHome();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Cancel */}
      <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
        <Text style={styles.cancelText}>{t('cancel')}</Text>
      </TouchableOpacity>

      {/* Center content */}
      <View style={styles.center}>
        {isDownloading ? (
          <View style={styles.statusBlock}>
            <Text style={styles.statusTitle}>{t('downloadingModel')}</Text>
            <Text style={styles.statusSub}>{t('oneTimeDownload')}</Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${downloadProgress * 100}%` }]} />
            </View>
            <Text style={styles.statusSub}>{Math.round(downloadProgress * 100)}%</Text>
          </View>
        ) : whisperError ? (
          <View style={styles.statusBlock}>
            <Text style={styles.statusTitle}>{t('transcriptionUnavailable')}</Text>
            <Text style={[styles.statusSub, { color: '#FF6B8A' }]}>{whisperError}</Text>
            <Text style={styles.statusSub}>{t('recordingStillSaved')}</Text>
          </View>
        ) : isTranscribing ? (
          <View style={styles.statusBlock}>
            <Text style={styles.statusTitle}>{t('transcribing')}</Text>
            <Text style={styles.statusSub}>{t('convertingVoice')}</Text>
          </View>
        ) : (
          <>
            <Text style={styles.heading}>{t('recording')}</Text>
            <Text style={styles.subtitle}>{t('speakClearly')}</Text>
            <View style={styles.waveformWrapper}>
              <WaveformAnimation isActive={isRecording} color={colors.recordWaveform} />
            </View>
            <Text style={styles.timer}>{formatDuration(recordingDuration)}</Text>
            <View style={styles.liveRow}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>{t('live')}</Text>
            </View>
          </>
        )}
      </View>

      {/* Stop button */}
      {!isDownloading && !isTranscribing && (
        <View style={styles.bottomRow}>
          <View style={styles.stopWrapper}>
            <PulseRing />
            <TouchableOpacity onPress={handleStop} activeOpacity={0.8}>
              <LinearGradient
                colors={colors.recordStopGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.stopButton}
              >
                <View style={styles.stopSquare} />
              </LinearGradient>
            </TouchableOpacity>
          </View>
          <Text style={styles.stopLabel}>{t('tapToStop')}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.recordBackground,
  },
  cancelBtn: {
    position: 'absolute',
    top: 60,
    left: spacing.xl,
    zIndex: 10,
    padding: spacing.sm,
  },
  cancelText: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 16,
    fontFamily: 'Sora_400Regular',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxxl,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 22,
    fontFamily: 'Sora_700Bold',
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.recordSubtitle,
    fontSize: 14,
    fontFamily: 'Sora_400Regular',
    marginBottom: spacing.xxl,
  },
  waveformWrapper: {
    marginBottom: spacing.xl,
  },
  timer: {
    color: colors.recordTimer,
    fontSize: 52,
    fontFamily: 'Sora_400Regular',
    fontVariant: ['tabular-nums'],
    marginBottom: spacing.sm,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FF6B8A',
  },
  liveText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 12,
    fontFamily: 'Sora_400Regular',
  },
  bottomRow: {
    paddingBottom: 80,
    alignItems: 'center',
    gap: spacing.md,
  },
  stopWrapper: {
    width: 72,
    height: 72,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseRing: {
    borderRadius: 36,
    borderWidth: 2,
    borderColor: '#FF6B8A',
    width: 72,
    height: 72,
  },
  stopButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopSquare: {
    width: 26,
    height: 26,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  stopLabel: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 12,
    fontFamily: 'Sora_400Regular',
  },
  statusBlock: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  statusTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Sora_700Bold',
  },
  statusSub: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    fontFamily: 'Sora_400Regular',
  },
  progressTrack: {
    width: W * 0.6,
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
});
