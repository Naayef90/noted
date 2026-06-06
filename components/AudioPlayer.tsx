import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../hooks/useAudio';
import { colors, spacing, borderRadius } from '../constants/theme';
import { formatDuration } from '../utils/formatDate';

interface AudioPlayerProps {
  audioPath: string;
  duration: number;
}

export function AudioPlayer({ audioPath, duration }: AudioPlayerProps) {
  const { isPlaying, playbackPosition, playAudio, pauseAudio } = useAudio();

  const currentPosition = playbackPosition > 0 ? Math.floor(playbackPosition / 1000) : 0;
  const progress = playbackDuration > 0 ? playbackPosition / playbackDuration : 0;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => (isPlaying ? pauseAudio() : playAudio(audioPath))}
        style={styles.button}
      >
        <Ionicons
          name={isPlaying ? 'pause-circle' : 'play-circle'}
          size={40}
          color={colors.primary}
        />
      </TouchableOpacity>
      <View style={styles.info}>
        <View style={styles.track}>
          <View style={[styles.progress, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.duration}>
          {formatDuration(currentPosition)} / {formatDuration(duration)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.cardLight,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.cardBorderLight,
  },
  button: {
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
  },
  track: {
    height: 4,
    backgroundColor: colors.cardBorderLight,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  duration: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
