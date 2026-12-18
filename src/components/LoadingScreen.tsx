import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { MASCOT_SVG } from '@/art/mascot';
import { useGameStore } from '@/store/useGameStore';
import { svgUri } from '@/utils/svgUri';

const MASCOT_URI = svgUri(MASCOT_SVG);
const FILL_MS = 1600;
const TIP_MS = 1400;
const BAR_WIDTH = 240;

const TIPS = [
  'Tap twice for a bubble jump.',
  'Hold the jump to fly higher.',
  'Chain pickups to build a combo.',
  'Three stars: every shell, fast, and no hits.',
];

// left (% of width), size, rise time and start delay in ms
const BUBBLES = [
  [8, 22, 3600, 0],
  [19, 10, 2800, 700],
  [31, 14, 3200, 300],
  [68, 12, 3000, 900],
  [79, 26, 4000, 200],
  [91, 16, 3300, 500],
] as const;

function Bubble({ spec, still }: { spec: (typeof BUBBLES)[number]; still: boolean }) {
  const [left, size, duration, delay] = spec;
  const { height } = useWindowDimensions();
  const rise = useSharedValue(0);

  useEffect(() => {
    if (still) return;
    rise.set(
      withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false))
    );
  }, [still, delay, duration, rise]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -rise.get() * (height + size * 2) }],
  }));

  return (
    <Animated.View
      style={[
        styles.bubble,
        { left: `${left}%`, width: size, height: size, borderRadius: size / 2 },
        still ? { bottom: delay / 5 } : { bottom: -size },
        style,
      ]}
    />
  );
}

/** Shown while the save loads and, on web, while the renderer downloads. */
export function LoadingScreen() {
  const still = useGameStore((s) => s.settings.reduceMotion);
  const { height } = useWindowDimensions();
  const [tip, setTip] = useState(0);
  const swim = useSharedValue(0);
  const fill = useSharedValue(0);

  useEffect(() => {
    const id = setInterval(() => setTip((t) => (t + 1) % TIPS.length), TIP_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    // Stops short of full: the screen leaves when loading is done, not when the bar is.
    fill.set(withTiming(0.95, { duration: FILL_MS, easing: Easing.out(Easing.quad) }));
    if (still) return;
    swim.set(withRepeat(withTiming(1, { duration: 700, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [still, fill, swim]);

  const swimStyle = useAnimatedStyle(() => {
    const t = swim.get();
    return {
      transform: [
        { translateY: (0.5 - t) * 16 },
        { rotate: `${(t - 0.5) * 8}deg` },
        { scaleX: 1 + (t - 0.5) * 0.08 },
        { scaleY: 1 - (t - 0.5) * 0.08 },
      ],
    };
  });
  const fillStyle = useAnimatedStyle(() => ({ width: fill.get() * BAR_WIDTH }));
  const mascotSize = Math.min(170, height * 0.42);

  return (
    <View style={styles.screen} accessibilityRole="progressbar" accessibilityLabel="Loading">
      <LinearGradient colors={['#1a8fc4', '#0b4f82', '#06284a']} style={StyleSheet.absoluteFill} />
      {BUBBLES.map((spec) => (
        <Bubble key={spec[0]} spec={spec} still={still} />
      ))}
      <Animated.View style={swimStyle}>
        <Image
          source={{ uri: MASCOT_URI }}
          style={{ width: mascotSize, height: mascotSize }}
          contentFit="contain"
        />
      </Animated.View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
      <Text style={styles.tip}>{TIPS[tip]}</Text>
      <View style={styles.seabed} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    overflow: 'hidden',
    backgroundColor: '#06284a',
  },
  bubble: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.55)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  track: {
    width: BAR_WIDTH + 6,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
    borderColor: '#101630',
    backgroundColor: 'rgba(255,255,255,0.18)',
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: '#ffe033', borderRadius: 6 },
  tip: { color: '#eaf8ff', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  seabed: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 18,
    backgroundColor: '#e8b968',
    borderTopWidth: 6,
    borderTopColor: '#1fbf75',
  },
});
