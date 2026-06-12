import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

const BAR_COUNT = 36;
const BAR_WIDTH = 3;
const MAX_HEIGHT = 72;
const MIN_HEIGHT = 4;

function AnimatedBar({ index, isActive, color }: { index: number; isActive: boolean; color: string }) {
  const height = useSharedValue(MIN_HEIGHT);

  useEffect(() => {
    if (isActive) {
      const targetHeight = MIN_HEIGHT + Math.random() * (MAX_HEIGHT - MIN_HEIGHT);
      const duration = 400 + Math.random() * 400;
      height.value = withDelay(
        index * 40,
        withRepeat(
          withSequence(
            withTiming(targetHeight, { duration, easing: Easing.inOut(Easing.ease) }),
            withTiming(MIN_HEIGHT + Math.random() * 12, { duration, easing: Easing.inOut(Easing.ease) })
          ),
          -1,
          false
        )
      );
    } else {
      height.value = withTiming(MIN_HEIGHT, { duration: 300 });
    }
  }, [isActive]);

  const animStyle = useAnimatedStyle(() => ({ height: height.value }));

  return (
    <Animated.View style={[styles.bar, { backgroundColor: color, width: BAR_WIDTH }, animStyle]} />
  );
}

interface WaveformAnimationProps {
  isActive: boolean;
  color?: string;
}

export function WaveformAnimation({ isActive, color = 'rgba(160,130,240,0.7)' }: WaveformAnimationProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: BAR_COUNT }, (_, i) => (
        <AnimatedBar key={i} index={i} isActive={isActive} color={color} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: MAX_HEIGHT,
    gap: 3,
  },
  bar: {
    borderRadius: 2,
  },
});
