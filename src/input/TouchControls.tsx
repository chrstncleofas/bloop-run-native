import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface TouchControlsProps {
  onLeftChange: (pressed: boolean) => void;
  onRightChange: (pressed: boolean) => void;
  onJumpChange: (pressed: boolean) => void;
}

export function TouchControls({
  onLeftChange,
  onRightChange,
  onJumpChange,
}: TouchControlsProps) {
  const insets = useSafeAreaInsets();

  const [leftHeld, setLeftHeld] = useState(false);
  const [rightHeld, setRightHeld] = useState(false);
  const [jumpHeld, setJumpHeld] = useState(false);

  const leftPress = useSharedValue(0);
  const rightPress = useSharedValue(0);
  const jumpPress = useSharedValue(0);

  useEffect(() => {
    leftPress.value = withSpring(leftHeld ? 1 : 0, { damping: 14, stiffness: 340 });
  }, [leftHeld, leftPress]);

  useEffect(() => {
    rightPress.value = withSpring(rightHeld ? 1 : 0, { damping: 14, stiffness: 340 });
  }, [rightHeld, rightPress]);

  useEffect(() => {
    jumpPress.value = withSpring(jumpHeld ? 1 : 0, { damping: 14, stiffness: 340 });
  }, [jumpHeld, jumpPress]);

  const leftGesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .onBegin(() => {
          setLeftHeld(true);
          onLeftChange(true);
        })
        .onFinalize(() => {
          setLeftHeld(false);
          onLeftChange(false);
        })
        .runOnJS(true),
    [onLeftChange]
  );

  const rightGesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .onBegin(() => {
          setRightHeld(true);
          onRightChange(true);
        })
        .onFinalize(() => {
          setRightHeld(false);
          onRightChange(false);
        })
        .runOnJS(true),
    [onRightChange]
  );

  const jumpGesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .onBegin(() => {
          setJumpHeld(true);
          onJumpChange(true);
        })
        .onFinalize(() => {
          setJumpHeld(false);
          onJumpChange(false);
        })
        .runOnJS(true),
    [onJumpChange]
  );

  const leftAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: leftPress.value * 3 }, { scale: 1 - leftPress.value * 0.08 }],
  }));
  const rightAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: rightPress.value * 3 }, { scale: 1 - rightPress.value * 0.08 }],
  }));
  const jumpAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: jumpPress.value * 3 }, { scale: 1 - jumpPress.value * 0.08 }],
  }));

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View
        style={[
          styles.leftCluster,
          { left: Math.max(16, insets.left + 8), bottom: Math.max(16, insets.bottom + 8) },
        ]}
      >
        <GestureDetector gesture={leftGesture}>
          <Animated.View style={[styles.dpadBtn, leftAnim]}>
            <View style={styles.gloss} pointerEvents="none" />
            <Text style={styles.btnLabel}>{'<'}</Text>
          </Animated.View>
        </GestureDetector>
        <GestureDetector gesture={rightGesture}>
          <Animated.View style={[styles.dpadBtn, rightAnim]}>
            <View style={styles.gloss} pointerEvents="none" />
            <Text style={styles.btnLabel}>{'>'}</Text>
          </Animated.View>
        </GestureDetector>
      </View>

      <View
        style={[
          styles.rightCluster,
          { right: Math.max(16, insets.right + 8), bottom: Math.max(16, insets.bottom + 8) },
        ]}
      >
        <GestureDetector gesture={jumpGesture}>
          <Animated.View style={[styles.jumpBtn, jumpAnim]}>
            <View style={styles.gloss} pointerEvents="none" />
            <Text style={styles.jumpLabel}>JUMP</Text>
            <Text style={styles.swimLabel}>SWIM</Text>
          </Animated.View>
        </GestureDetector>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
  },
  leftCluster: {
    position: 'absolute',
    flexDirection: 'row',
    gap: 10,
  },
  rightCluster: {
    position: 'absolute',
  },
  dpadBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(17,94,163,0.78)',
    borderWidth: 2.5,
    borderColor: '#7dd3fc',
    borderBottomWidth: 5,
    borderBottomColor: '#072a4a',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gloss: {
    position: 'absolute',
    top: 3,
    left: 10,
    right: 10,
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  btnLabel: {
    color: '#ffffff',
    fontSize: 25,
    fontWeight: '900',
  },
  jumpBtn: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(255,106,77,0.88)',
    borderWidth: 2.5,
    borderColor: '#ffe033',
    borderBottomWidth: 6,
    borderBottomColor: '#a82c14',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  jumpLabel: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  swimLabel: {
    color: '#ffe033',
    fontSize: 10,
    fontWeight: '900',
  },
});
