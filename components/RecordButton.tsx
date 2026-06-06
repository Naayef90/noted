import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';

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
    <Animated.View style={[styles.wrapper, animatedStyle]}>
      <TouchableOpacity
        onPressIn={() => { scale.value = withSpring(0.92); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
        style={[styles.button, { width: size, height: size, borderRadius: size / 2 }]}
      >
        <Ionicons name="mic" size={size * 0.45} color="#FFFFFF" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    shadowColor: 'rgba(140,110,200,0.35)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 8,
  },
  button: {
    backgroundColor: '#E8621A',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
