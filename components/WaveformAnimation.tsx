import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withRepeat,
  withDelay,
  Easing,
} from 'react-native-reanimated';

const BAR_COUNT = 40;
const BAR_WIDTH = 3;
const MAX_HEIGHT = 80;

interface WaveformAnimationProps {
  isActive: boolean;
  color?: string;
}

function AnimatedBar({ index, isActive, color }: { index: number; isActive: boolean; color: string }) {
  const height = useSharedValue(5);

  useEffect(() => {
    if (isActive) {
      const randomHeight = Math.random() * 40 + 10;
      height.value = withDelay(
        index * 30,
        withRepeat(
          withTiming(randomHeight, {
            duration: 600 + Math.random() * 400,
            easing: Easing.inOut(Easing.ease),
          }),
          -1,
          true
        )
      );
    } else {
      height.value = withTiming(5, { duration: 200 });
    }
  }, [isActive, index]);

  const animatedStyle = useAnimatedStyle(() => ({
    height: height.value,
  }));

  return (
    <Animated.View
      style={[
        styles.bar,
        { backgroundColor: color, width: BAR_WIDTH },
        animatedStyle,
      ]}
    />
  );
}

export function WaveformAnimation({ isActive, color = 'rgba(160,130,240,0.7)' }: WaveformAnimationProps) {
  const bars = Array.from({ length: BAR_COUNT }, (_, i) => i);

  return (
    <View style={styles.container}>
      {bars.map((i) => (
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
    gap: 2,
  },
  bar: {
    borderRadius: 2,
  },
});
