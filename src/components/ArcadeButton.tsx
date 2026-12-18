import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { playButtonTap, syncBackgroundMusic } from '@/audio/soundManager';
import { useGameStore } from '@/store/useGameStore';

export type ArcadeButtonVariant = 'primary' | 'gold' | 'ocean' | 'emerald' | 'danger';

const VARIANTS: Record<
  ArcadeButtonVariant,
  { bg: string; lip: string; border: string; text: string }
> = {
  primary: { bg: '#ff6a4d', lip: '#b83218', border: '#111827', text: '#ffffff' },
  gold: { bg: '#ffe033', lip: '#c49200', border: '#111827', text: '#111827' },
  ocean: { bg: '#1565a8', lip: '#0b3861', border: '#7dd3fc', text: '#ffffff' },
  emerald: { bg: '#22c55e', lip: '#15803d', border: '#111827', text: '#ffffff' },
  danger: { bg: '#ef4444', lip: '#991b1b', border: '#111827', text: '#ffffff' },
};

interface ArcadeButtonProps {
  label?: string;
  children?: ReactNode;
  onPress: () => void;
  variant?: ArcadeButtonVariant;
  pulse?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function ArcadeButton({
  label,
  children,
  onPress,
  variant = 'ocean',
  pulse = false,
  disabled = false,
  style,
  accessibilityLabel,
}: ArcadeButtonProps) {
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);
  const press = useSharedValue(0);
  const idle = useSharedValue(0);
  const palette = VARIANTS[variant];

  useEffect(() => {
    if (!pulse || disabled || reduceMotion) {
      idle.value = 0;
      return;
    }
    idle.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 900, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [pulse, disabled, reduceMotion, idle]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: press.value * 3 },
      { scale: 1 - press.value * 0.06 + idle.value * 0.035 },
    ],
  }));

  return (
    <Animated.View style={animStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        disabled={disabled}
        onPress={() => {
          playButtonTap(soundEnabled);
          syncBackgroundMusic(soundEnabled);
          onPress();
        }}
        onPressIn={() => {
          press.value = withSpring(1, { damping: 14, stiffness: 320 });
        }}
        onPressOut={() => {
          press.value = withSpring(0, { damping: 12, stiffness: 260 });
        }}
        style={[
          styles.btn,
          {
            backgroundColor: palette.bg,
            borderColor: palette.border,
            borderBottomColor: palette.lip,
          },
          disabled && styles.disabled,
          style,
        ]}
      >
        <View style={styles.gloss} pointerEvents="none" />
        {children ?? <Text style={[styles.label, { color: palette.text }]}>{label}</Text>}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  btn: {
    minWidth: 48,
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  gloss: {
    position: 'absolute',
    top: 2,
    left: 6,
    right: 6,
    height: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  label: {
    fontWeight: '900',
    fontSize: 15,
    letterSpacing: 0.7,
    textShadowColor: 'rgba(0,0,0,0.22)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  disabled: {
    opacity: 0.55,
  },
});
