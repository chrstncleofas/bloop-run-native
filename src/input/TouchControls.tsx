import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const JUMP_SIZE = 112;

interface TouchControlsProps {
  onJumpChange: (pressed: boolean) => void;
}

/** The hero walks on its own, so JUMP is the only control. Render below the HUD so PAUSE stays tappable. */
export function TouchControls({ onJumpChange }: TouchControlsProps) {
  const insets = useSafeAreaInsets();
  const [held, setHeld] = useState(false);

  // Pausing or dying unmounts the button mid-press, so let go.
  useEffect(() => () => onJumpChange(false), [onJumpChange]);

  // Press and release go straight through. Counting fingers in a shared value left
  // the jump stuck down on phones, where reading it right after writing is stale.
  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .shouldCancelWhenOutside(false)
        .onBegin(() => {
          setHeld(true);
          onJumpChange(true);
        })
        .onFinalize(() => {
          setHeld(false);
          onJumpChange(false);
        })
        .runOnJS(true),
    [onJumpChange]
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <GestureDetector gesture={gesture}>
        <View
          style={[
            styles.jumpBtn,
            held && styles.jumpBtnHeld,
            { right: Math.max(20, insets.right + 12), bottom: Math.max(20, insets.bottom + 12) },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Jump"
        >
          <Text style={styles.jumpLabel}>JUMP</Text>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  jumpBtn: {
    position: 'absolute',
    width: JUMP_SIZE,
    height: JUMP_SIZE,
    borderRadius: JUMP_SIZE / 2,
    backgroundColor: 'rgba(255,106,77,0.9)',
    borderWidth: 3,
    borderColor: '#ffe033',
    borderBottomWidth: 7,
    borderBottomColor: '#a82c14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  jumpBtnHeld: { transform: [{ scale: 0.9 }], borderBottomWidth: 3 },
  jumpLabel: { color: '#ffffff', fontSize: 22, fontWeight: '900', letterSpacing: 1 },
});
