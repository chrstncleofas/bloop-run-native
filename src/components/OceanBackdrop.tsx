import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useGameStore } from '@/store/useGameStore';

const BUBBLES = [
  { left: '6%', size: 16, dur: 4400 },
  { left: '19%', size: 10, dur: 3500 },
  { left: '34%', size: 20, dur: 5100 },
  { left: '52%', size: 12, dur: 4000 },
  { left: '71%', size: 18, dur: 4700 },
  { left: '88%', size: 14, dur: 3800 },
] as const;

function Bubble({
  left,
  size,
  dur,
  reduceMotion,
}: {
  left: string;
  size: number;
  dur: number;
  reduceMotion: boolean;
}) {
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) {
      y.value = 0;
      return;
    }
    y.value = withRepeat(withTiming(-340, { duration: dur, easing: Easing.linear }), -1, false);
  }, [y, dur, reduceMotion]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.bubble,
        { left: left as `${number}%`, width: size, height: size, borderRadius: size / 2 },
        animStyle,
      ]}
    />
  );
}

function FlowerCloud({ left, top, color }: { left: string; top: number; color: string }) {
  return (
    <View style={[styles.flowerWrap, { left: left as `${number}%`, top }]} pointerEvents="none">
      <View style={[styles.petal, { top: 0, left: 10, borderColor: color }]} />
      <View style={[styles.petal, { top: 8, left: 0, borderColor: color }]} />
      <View style={[styles.petal, { top: 8, left: 20, borderColor: color }]} />
      <View style={[styles.petal, { top: 18, left: 4, borderColor: color }]} />
      <View style={[styles.petal, { top: 18, left: 16, borderColor: color }]} />
    </View>
  );
}

export function OceanBackdrop() {
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Smooth multi-band ocean depth */}
      <View style={[styles.band, { top: '0%', height: '28%', backgroundColor: '#1b8cc9' }]} />
      <View style={[styles.band, { top: '25%', height: '28%', backgroundColor: '#1372ad' }]} />
      <View style={[styles.band, { top: '50%', height: '28%', backgroundColor: '#0d598f' }]} />
      <View style={[styles.band, { top: '75%', height: '25%', backgroundColor: '#08416e' }]} />

      {/* Volumetric sunbeams */}
      <View style={styles.ray1} />
      <View style={styles.ray2} />
      <View style={styles.ray3} />

      {/* Bikini Bottom flower clouds */}
      <FlowerCloud left="12%" top={34} color="rgba(160,240,255,0.28)" />
      <FlowerCloud left="46%" top={22} color="rgba(255,155,205,0.25)" />
      <FlowerCloud left="78%" top={44} color="rgba(160,240,255,0.26)" />

      {/* Distant hills & coral silhouettes */}
      <View style={styles.hillLeft} />
      <View style={styles.hillRight} />
      <View style={styles.sandFloor} />

      {BUBBLES.map((b, idx) => (
        <Bubble
          key={idx}
          left={b.left}
          size={b.size}
          dur={b.dur}
          reduceMotion={reduceMotion}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  band: { position: 'absolute', left: 0, right: 0 },
  ray1: {
    position: 'absolute',
    top: -60,
    left: '14%',
    width: 95,
    height: '140%',
    backgroundColor: 'rgba(255,255,255,0.06)',
    transform: [{ rotate: '16deg' }],
  },
  ray2: {
    position: 'absolute',
    top: -60,
    left: '48%',
    width: 130,
    height: '140%',
    backgroundColor: 'rgba(255,255,255,0.045)',
    transform: [{ rotate: '16deg' }],
  },
  ray3: {
    position: 'absolute',
    top: -60,
    right: '12%',
    width: 80,
    height: '140%',
    backgroundColor: 'rgba(255,255,255,0.055)',
    transform: [{ rotate: '16deg' }],
  },
  flowerWrap: { position: 'absolute', width: 38, height: 36 },
  petal: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 4,
  },
  hillLeft: {
    position: 'absolute',
    bottom: 12,
    left: '-8%',
    width: '62%',
    height: 110,
    borderTopLeftRadius: 200,
    borderTopRightRadius: 220,
    backgroundColor: 'rgba(7,48,84,0.6)',
  },
  hillRight: {
    position: 'absolute',
    bottom: 12,
    right: '-10%',
    width: '60%',
    height: 92,
    borderTopLeftRadius: 220,
    borderTopRightRadius: 180,
    backgroundColor: 'rgba(6,40,72,0.65)',
  },
  sandFloor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 18,
    backgroundColor: '#e2bd6e',
    borderTopWidth: 4,
    borderTopColor: '#48b868',
  },
  bubble: {
    position: 'absolute',
    bottom: -24,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.42)',
    backgroundColor: 'rgba(255,255,255,0.09)',
  },
});
