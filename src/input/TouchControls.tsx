import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TOUCH_SIZE = 176; // bigger than the wheel so a thumb that lands nearby still counts
const WHEEL_SIZE = 128;
const KNOB_SIZE = 58;
const DEAD_ZONE = 10; // px from centre before the hero starts walking
const VERTICAL_ZONE = 20; // wider, so a thumb that drifts while walking does not jump or dive
const KNOB_TRAVEL = (WHEEL_SIZE - KNOB_SIZE) / 2;
const JUMP_SIZE = 96;

interface TouchControlsProps {
  onLeftChange: (pressed: boolean) => void;
  onRightChange: (pressed: boolean) => void;
  onJumpChange: (pressed: boolean) => void;
  onDownChange: (pressed: boolean) => void;
}

/** Walk with the wheel (up jumps, down dives), jump with the button or by tapping anywhere else. Render below the HUD so PAUSE stays tappable. */
export function TouchControls({
  onLeftChange,
  onRightChange,
  onJumpChange,
  onDownChange,
}: TouchControlsProps) {
  const insets = useSafeAreaInsets();
  const knobX = useSharedValue(0);
  const knobY = useSharedValue(0);
  const wheelUp = useSharedValue(false);
  const jumpFingers = useSharedValue(0);
  const [buttonHeld, setButtonHeld] = useState(false);

  // The button and the screen can be held together. Every new finger is a new press
  // (so the bubble jump works), and the jump lets go only when the last finger does.
  const pressJump = useCallback(() => {
    jumpFingers.set(jumpFingers.get() + 1);
    onJumpChange(false);
    onJumpChange(true);
  }, [jumpFingers, onJumpChange]);
  const releaseJump = useCallback(() => {
    jumpFingers.set(Math.max(0, jumpFingers.get() - 1));
    if (jumpFingers.get() === 0) onJumpChange(false);
  }, [jumpFingers, onJumpChange]);

  // Pausing or dying unmounts the controls mid-press, so let go of everything.
  useEffect(
    () => () => {
      onLeftChange(false);
      onRightChange(false);
      onJumpChange(false);
      onDownChange(false);
    },
    [onLeftChange, onRightChange, onJumpChange, onDownChange]
  );

  const wheelGesture = useMemo(() => {
    // Pushing up counts as a finger on jump, so it shares the button's press and release.
    const setUp = (up: boolean) => {
      if (up === wheelUp.get()) return;
      wheelUp.set(up);
      if (up) pressJump();
      else releaseJump();
    };
    const steer = (x: number, y: number) => {
      const dx = x - TOUCH_SIZE / 2;
      const dy = y - TOUCH_SIZE / 2;
      const reach = Math.min(1, KNOB_TRAVEL / (Math.hypot(dx, dy) || 1));
      knobX.set(dx * reach);
      knobY.set(dy * reach);
      onLeftChange(dx < -DEAD_ZONE);
      onRightChange(dx > DEAD_ZONE);
      setUp(dy < -VERTICAL_ZONE);
      onDownChange(dy > VERTICAL_ZONE);
    };
    return Gesture.Pan()
      .minDistance(0)
      .shouldCancelWhenOutside(false)
      .onBegin((e) => steer(e.x, e.y))
      .onUpdate((e) => steer(e.x, e.y))
      .onFinalize(() => {
        knobX.set(withSpring(0, { damping: 14, stiffness: 340 }));
        knobY.set(withSpring(0, { damping: 14, stiffness: 340 }));
        onLeftChange(false);
        onRightChange(false);
        onDownChange(false);
        setUp(false);
      })
      .runOnJS(true);
  }, [knobX, knobY, wheelUp, onLeftChange, onRightChange, onDownChange, pressJump, releaseJump]);

  const jumpGesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .shouldCancelWhenOutside(false)
        .onBegin(pressJump)
        .onFinalize(releaseJump)
        .runOnJS(true),
    [pressJump, releaseJump]
  );

  const buttonGesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .shouldCancelWhenOutside(false)
        .onBegin(() => {
          setButtonHeld(true);
          pressJump();
        })
        .onFinalize(() => {
          setButtonHeld(false);
          releaseJump();
        })
        .runOnJS(true),
    [pressJump, releaseJump]
  );

  const knobAnim = useAnimatedStyle(() => ({
    transform: [{ translateX: knobX.get() }, { translateY: knobY.get() }],
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <GestureDetector gesture={jumpGesture}>
        <View style={StyleSheet.absoluteFill} accessibilityLabel="Tap to jump" />
      </GestureDetector>

      <GestureDetector gesture={buttonGesture}>
        <View
          style={[
            styles.jumpBtn,
            buttonHeld && styles.jumpBtnHeld,
            { right: Math.max(20, insets.right + 12), bottom: Math.max(20, insets.bottom + 12) },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Jump"
        >
          <Text style={styles.jumpLabel}>JUMP</Text>
        </View>
      </GestureDetector>

      <GestureDetector gesture={wheelGesture}>
        <View
          style={[styles.touchArea, { left: insets.left, bottom: insets.bottom }]}
          accessibilityLabel="Move wheel"
        >
          <View style={styles.wheel} pointerEvents="none">
            <Text style={styles.arrow}>{'‹'}</Text>
            <Text style={styles.arrow}>{'›'}</Text>
            <Text style={[styles.arrow, styles.arrowUp]}>{'‹'}</Text>
            <Text style={[styles.arrow, styles.arrowDown]}>{'›'}</Text>
            <Animated.View style={[styles.knob, knobAnim]} />
          </View>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  touchArea: {
    position: 'absolute',
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    borderRadius: WHEEL_SIZE / 2,
    backgroundColor: 'rgba(17,94,163,0.45)',
    borderWidth: 3,
    borderColor: '#7dd3fc',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  arrow: { color: '#ffffff', fontSize: 30, fontWeight: '900' },
  arrowUp: { position: 'absolute', top: 0, left: WHEEL_SIZE / 2 - 9, transform: [{ rotate: '90deg' }] },
  arrowDown: { position: 'absolute', bottom: 0, left: WHEEL_SIZE / 2 - 9, transform: [{ rotate: '90deg' }] },
  knob: {
    position: 'absolute',
    left: KNOB_TRAVEL - 3,
    top: KNOB_TRAVEL - 3,
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: KNOB_SIZE / 2,
    backgroundColor: 'rgba(255,224,51,0.92)',
    borderWidth: 3,
    borderColor: '#072a4a',
  },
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
  jumpLabel: { color: '#ffffff', fontSize: 19, fontWeight: '900', letterSpacing: 1 },
});
