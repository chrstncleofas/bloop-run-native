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

const CONCH_STREET_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 220" preserveAspectRatio="xMidYMax slice">
  <!-- Patrick's Rock -->
  <path d="M40 205 C40 140 130 140 130 205 Z" fill="#6d4c41" stroke="#4e342e" stroke-width="3"/>
  <line x1="85" y1="145" x2="85" y2="115" stroke="#eab308" stroke-width="3"/>
  <polygon points="85,115 102,121 85,127" fill="#eab308"/>
  <!-- Squidward's Moai House -->
  <path d="M175 205 L188 78 Q220 66 252 78 L265 205 Z" fill="#335c67" stroke="#1d3557" stroke-width="3"/>
  <rect x="172" y="108" width="12" height="32" rx="4" fill="#2b4c57"/>
  <rect x="256" y="108" width="12" height="32" rx="4" fill="#2b4c57"/>
  <rect x="192" y="96" width="56" height="11" rx="4" fill="#1d3557"/>
  <circle cx="204" cy="120" r="9" fill="#7dd3fc" stroke="#1d3557" stroke-width="2.5"/>
  <circle cx="236" cy="120" r="9" fill="#7dd3fc" stroke="#1d3557" stroke-width="2.5"/>
  <path d="M214 118 L226 118 L230 154 L210 154 Z" fill="#284b57" stroke="#1d3557" stroke-width="2"/>
  <path d="M208 205 L208 172 Q220 162 232 172 L232 205 Z" fill="#7c4a1d" stroke="#1d3557" stroke-width="2.5"/>
  <!-- SpongeBob's Pineapple House -->
  <g transform="translate(620, 0)">
    <path d="M55 74 L30 22 L62 56 L72 10 L82 56 L114 22 L89 74 Z" fill="#2e9e49" stroke="#14532d" stroke-width="2.5"/>
    <ellipse cx="72" cy="138" rx="46" ry="70" fill="#f59e0b" stroke="#b45309" stroke-width="3"/>
    <line x1="38" y1="98" x2="106" y2="152" stroke="#b45309" stroke-width="2" opacity="0.6"/>
    <line x1="32" y1="124" x2="100" y2="178" stroke="#b45309" stroke-width="2" opacity="0.6"/>
    <line x1="106" y1="98" x2="38" y2="152" stroke="#b45309" stroke-width="2" opacity="0.6"/>
    <line x1="112" y1="124" x2="44" y2="178" stroke="#b45309" stroke-width="2" opacity="0.6"/>
    <circle cx="92" cy="116" r="10" fill="#7dd3fc" stroke="#64748b" stroke-width="3"/>
    <path d="M56 205 L56 164 Q72 150 88 164 L88 205 Z" fill="#64748b" stroke="#334155" stroke-width="2.5"/>
  </g>
  <!-- Coral accents -->
  <path d="M350 205 L350 165 M350 182 L336 168 M350 175 L364 162" stroke="#ff7ab8" stroke-width="7" stroke-linecap="round" opacity="0.55"/>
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

function FlowerCloud({
  left,
  top,
  color,
  scale = 1,
}: {
  left: string;
  top: number;
  color: string;
  scale?: number;
}) {
  return (
    <View
      style={[styles.flowerWrap, { left: left as `${number}%`, top, transform: [{ scale }] }]}
      pointerEvents="none"
    >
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

      {/* Bikini Bottom flower clouds */}
      <FlowerCloud left="8%" top={40} color="rgba(255,255,255,0.28)" scale={1.3} />
      <FlowerCloud left="36%" top={24} color="rgba(255,150,210,0.28)" scale={1.1} />
      <FlowerCloud left="66%" top={46} color="rgba(255,235,120,0.24)" scale={1.25} />
      <FlowerCloud left="86%" top={30} color="rgba(255,255,255,0.25)" scale={0.95} />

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

      {/* Conch Street (Patrick's Rock, Squidward's Moai, SpongeBob's Pineapple) */}
      <Image
        source={{ uri: CONCH_STREET_SVG }}
        style={styles.conchStreet}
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
  flowerWrap: { position: 'absolute', width: 38, height: 36 },
  petal: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 4,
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
  conchStreet: {
    position: 'absolute',
    bottom: 14,
    left: 0,
    right: 0,
    height: 180,
    opacity: 0.92,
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
