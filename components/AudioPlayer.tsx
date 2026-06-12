import React, { useEffect } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../hooks/useAudio';
import { GlassCard } from './GlassCard';
import { colors, spacing, fontSizes } from '../constants/theme';
import { formatDuration } from '../utils/formatDate';
import { useTheme } from '../hooks/useTheme';
import { useSettingsStore } from '../store/settingsStore';

interface AudioPlayerProps {
  audioPath: string;
  duration: number;
}

export function AudioPlayer({ audioPath, duration }: AudioPlayerProps) {
  const theme = useTheme();
  const fontSize = useSettingsStore((s) => s.fontSize);
  const fs = fontSizes[fontSize];
  const { isPlaying, playbackPosition, playbackDuration, playAudio, pauseAudio, cleanup } = useAudio();

  useEffect(() => () => { cleanup(); }, []);

  const positionSecs = playbackPosition > 0 ? Math.floor(playbackPosition / 1000) : 0;
  const totalSecs = playbackDuration > 0 ? Math.floor(playbackDuration / 1000) : duration;
  const progress = playbackDuration > 0 ? Math.min(playbackPosition / playbackDuration, 1) : 0;

  return (
    <GlassCard style={styles.container}>
      <View style={styles.inner}>
        <TouchableOpacity
          onPress={() => (isPlaying ? pauseAudio() : playAudio(audioPath))}
          style={styles.playButton}
        >
          <Ionicons
            name={isPlaying ? 'pause-circle' : 'play-circle'}
            size={44}
            color={colors.primary}
          />
        </TouchableOpacity>

        <View style={styles.info}>
          <View style={[styles.track, { backgroundColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(200,185,240,0.3)' }]}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={[styles.time, { color: theme.textTertiary, fontSize: fs.caption, fontFamily: 'Sora_400Regular' }]}>
            {formatDuration(positionSecs)} / {formatDuration(totalSecs)}
          </Text>
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  container: {},
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  playButton: {},
  info: {
    flex: 1,
  },
  track: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  time: {},
});
