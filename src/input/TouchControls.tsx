import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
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

  const leftGesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .onBegin(() => {
          onLeftChange(true);
        })
        .onFinalize(() => {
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
          onRightChange(true);
        })
        .onFinalize(() => {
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
          onJumpChange(true);
        })
        .onFinalize(() => {
          onJumpChange(false);
        })
        .runOnJS(true),
    [onJumpChange]
  );

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View
        style={[
          styles.leftCluster,
          { left: Math.max(16, insets.left + 8), bottom: Math.max(16, insets.bottom + 8) },
        ]}
      >
        <GestureDetector gesture={leftGesture}>
          <View style={styles.dpadBtn}>
            <Text style={styles.btnLabel}>{'<'}</Text>
          </View>
        </GestureDetector>
        <GestureDetector gesture={rightGesture}>
          <View style={styles.dpadBtn}>
            <Text style={styles.btnLabel}>{'>'}</Text>
          </View>
        </GestureDetector>
      </View>

      <View
        style={[
          styles.rightCluster,
          { right: Math.max(16, insets.right + 8), bottom: Math.max(16, insets.bottom + 8) },
        ]}
      >
        <GestureDetector gesture={jumpGesture}>
          <View style={styles.jumpBtn}>
            <Text style={styles.jumpLabel}>JUMP</Text>
            <Text style={styles.swimLabel}>SWIM</Text>
          </View>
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
    gap: 14,
  },
  rightCluster: {
    position: 'absolute',
  },
  dpadBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnLabel: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '900',
  },
  jumpBtn: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,224,51,0.28)',
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  jumpLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  swimLabel: {
    color: '#cfefff',
    fontSize: 11,
    fontWeight: '800',
  },
});
