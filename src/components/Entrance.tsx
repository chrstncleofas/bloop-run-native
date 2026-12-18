import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useGameStore } from '@/store/useGameStore';

const STAGGER_MS = 80;

/** Slides a block of a menu screen into place. `order` sets its turn in the stagger. */
export function Entrance({
  order = 0,
  style,
  children,
}: {
  order?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  return (
    <Animated.View
      entering={reduceMotion ? undefined : FadeInDown.delay(order * STAGGER_MS).duration(320)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}
