import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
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

// Tidewick: a tiny original seafloor town built from sunken junk (teapot house, umbrella market, boot bakery)
const TIDEWICK_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 220" preserveAspectRatio="xMidYMax slice">
  <!-- Sunken Boot Bakery (left) -->
  <g transform="translate(46, 0)">
    <path d="M24 94 L72 94 L74 166 L108 176 Q116 190 106 205 L20 205 Z" fill="#8b5e3c" stroke="#5c3a1e" stroke-width="3"/>
    <rect x="24" y="88" width="48" height="10" rx="4" fill="#d97706"/>
    <path d="M36 205 L36 168 Q48 156 60 168 L60 205 Z" fill="#fef3c7" stroke="#5c3a1e" stroke-width="2.5"/>
    <circle cx="52" cy="128" r="9" fill="#7dd3fc" stroke="#5c3a1e" stroke-width="2.5"/>
  </g>
  <!-- Umbrella Market Stall (center-left) -->
  <g transform="translate(200, 0)">
    <line x1="56" y1="108" x2="56" y2="205" stroke="#c9d6e3" stroke-width="4"/>
    <path d="M12 122 C18 84 94 84 100 122 Z" fill="#ff6a4d" stroke="#b91c1c" stroke-width="2.5"/>
    <path d="M34 122 C38 88 74 88 78 122 Z" fill="#ffe033"/>
    <rect x="22" y="168" width="68" height="37" rx="4" fill="#a16207" stroke="#713f12" stroke-width="2.5"/>
  </g>
  <!-- Teapot House (right) -->
  <g transform="translate(610, 0)">
    <ellipse cx="76" cy="150" rx="48" ry="52" fill="#9b6bcc" stroke="#6b3fa0" stroke-width="3"/>
    <path d="M118 142 Q146 116 138 96 Q128 96 120 126" fill="none" stroke="#9b6bcc" stroke-width="10" stroke-linecap="round"/>
    <path d="M32 134 Q10 134 14 162 Q22 174 34 170" fill="none" stroke="#6b3fa0" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="76" cy="96" rx="22" ry="8" fill="#ffd24a" stroke="#b45309" stroke-width="2.5"/>
    <circle cx="76" cy="84" r="7" fill="#ffd24a" stroke="#b45309" stroke-width="2"/>
    <path d="M60 202 L60 164 Q76 150 92 164 L92 202 Z" fill="#4b1f63" stroke="#2e1065" stroke-width="2.5"/>
    <circle cx="96" cy="136" r="10" fill="#ffe9a8" stroke="#6b3fa0" stroke-width="2.5"/>
  </g>
  <!-- Seaweed & coral accents -->
  <path d="M370 205 L370 166 M370 184 L356 170 M370 176 L384 164" stroke="#2dd4bf" stroke-width="7" stroke-linecap="round" opacity="0.55"/>
  <path d="M530 205 L530 172 M530 188 L518 176 M530 182 L542 170" stroke="#4ade80" stroke-width="6" stroke-linecap="round" opacity="0.5"/>
</svg>`)}`;

const JELLY_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">
  <path d="M12 28 C12 10 48 10 48 28 Z" fill="#ff7ab8" opacity="0.85"/>
  <rect x="12" y="26" width="36" height="4" fill="#c0307a" opacity="0.85"/>
  <path d="M18 30 Q15 42 20 52 M30 30 Q33 42 28 54 M42 30 Q45 42 40 52" fill="none" stroke="#ff9ad0" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
</svg>`)}`;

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

export function OceanBackdrop() {
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const bestLevelCleared = useGameStore((s) => s.bestLevelCleared);
  const jellyBob = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      jellyBob.value = 0;
      return;
    }
    jellyBob.value = withRepeat(
      withTiming(-12, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [jellyBob, reduceMotion]);

  const jellyStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: jellyBob.value }],
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#28b8e6', '#1073b3', '#073d6e']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Volumetric sunbeams */}
      <View style={styles.ray1} />
      <View style={styles.ray2} />
      <View style={styles.ray3} />

      {/* Drifting jellyfish */}
      <Animated.View style={[styles.jelly1, jellyStyle]}>
        <Image source={{ uri: JELLY_SVG }} style={{ width: 42, height: 42 }} contentFit="contain" />
      </Animated.View>
      <Animated.View style={[styles.jelly2, jellyStyle]}>
        <Image source={{ uri: JELLY_SVG }} style={{ width: 32, height: 32 }} contentFit="contain" />
      </Animated.View>

      {/* Distant ocean hills */}
      <View style={styles.hillLeft} />
      <View style={styles.hillRight} />

      {/* Tidewick seafloor town regains vibrancy per cleared stage */}
      <Image
        source={{ uri: TIDEWICK_SVG }}
        style={[styles.tidewick, { opacity: 0.48 + bestLevelCleared * 0.16 }]}
        contentFit="cover"
      />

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
  ray1: {
    position: 'absolute',
    top: -60,
    left: '14%',
    width: 95,
    height: '140%',
    backgroundColor: 'rgba(255,255,255,0.07)',
    transform: [{ rotate: '16deg' }],
  },
  ray2: {
    position: 'absolute',
    top: -60,
    left: '48%',
    width: 130,
    height: '140%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    transform: [{ rotate: '16deg' }],
  },
  ray3: {
    position: 'absolute',
    top: -60,
    right: '12%',
    width: 80,
    height: '140%',
    backgroundColor: 'rgba(255,255,255,0.06)',
    transform: [{ rotate: '16deg' }],
  },
  jelly1: { position: 'absolute', left: '20%', top: '24%' },
  jelly2: { position: 'absolute', right: '18%', top: '28%' },
  hillLeft: {
    position: 'absolute',
    bottom: 12,
    left: '-8%',
    width: '62%',
    height: 110,
    borderTopLeftRadius: 200,
    borderTopRightRadius: 220,
    backgroundColor: 'rgba(7,48,84,0.45)',
  },
  hillRight: {
    position: 'absolute',
    bottom: 12,
    right: '-10%',
    width: '60%',
    height: 92,
    borderTopLeftRadius: 220,
    borderTopRightRadius: 180,
    backgroundColor: 'rgba(6,40,72,0.5)',
  },
  tidewick: {
    position: 'absolute',
    bottom: 14,
    left: 0,
    right: 0,
    height: 180,
    opacity: 0.78,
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
