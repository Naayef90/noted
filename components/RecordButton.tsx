import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, withSpring, useSharedValue } from 'react-native-reanimated';
import { colors } from '../constants/theme';

interface RecordButtonProps {
  onPress: () => void;
  size?: number;
  disabled?: boolean;
}

export function RecordButton({ onPress, size = 60, disabled }: RecordButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.wrapper, animatedStyle, { width: size, height: size, borderRadius: size / 2 }]}>
      <TouchableOpacity
        onPressIn={() => { scale.value = withSpring(0.92, { damping: 15 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 15 }); }}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={1}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      >
        <LinearGradient
          colors={colors.fabGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradient, { width: size, height: size, borderRadius: size / 2 }]}
        >
          <Ionicons name="mic" size={size * 0.42} color="#FFFFFF" />
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    shadowColor: colors.fabShadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 10,
  },
  gradient: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
