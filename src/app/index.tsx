import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getCharacterById } from '@/content/characters';
import { useGameStore } from '@/store/useGameStore';

const BUBBLES = [
  { left: '8%', size: 18, delay: 0, dur: 4200 },
  { left: '22%', size: 12, delay: 800, dur: 3600 },
  { left: '38%', size: 22, delay: 400, dur: 5000 },
  { left: '64%', size: 14, delay: 1100, dur: 3900 },
  { left: '78%', size: 20, delay: 200, dur: 4600 },
  { left: '90%', size: 11, delay: 1400, dur: 3400 },
] as const;

function FloatingBubble({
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
    y.value = withRepeat(
      withTiming(-280, { duration: dur, easing: Easing.linear }),
      -1,
      false
    );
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

export default function TitleScreen() {
  const router = useRouter();
  const pearls = useGameStore((s) => s.pearls);
  const selectedId = useGameStore((s) => s.selectedId);
  const bestLevelCleared = useGameStore((s) => s.bestLevelCleared);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const hero = getCharacterById(selectedId);

  const bob = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      bob.value = 0;
      pulse.value = 1;
      return;
    }
    bob.value = withRepeat(
      withTiming(-10, { duration: 1300, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.04, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [bob, pulse, reduceMotion]);

  const emblemStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }],
  }));

  const playStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <SafeAreaView style={styles.container}>
      {/* Layered Bikini Bottom Ocean Backdrop */}
      <View style={styles.skyTop} pointerEvents="none" />
      <View style={styles.skyMid} pointerEvents="none" />
      <View style={styles.lightRay1} pointerEvents="none" />
      <View style={styles.lightRay2} pointerEvents="none" />
      <View style={styles.sandFloor} pointerEvents="none" />

      {BUBBLES.map((b, idx) => (
        <FloatingBubble
          key={idx}
          left={b.left}
          size={b.size}
          dur={b.dur}
          reduceMotion={reduceMotion}
        />
      ))}

      <View style={styles.topBar}>
        <View style={styles.pillBox}>
          <View style={[styles.pillDot, { backgroundColor: hero.body }]} />
          <Text style={styles.pillText}>{hero.name}</Text>
        </View>
        <View style={styles.pillBox}>
          <Text style={styles.pillLabel}>STAGES</Text>
          <Text style={styles.pillText}>{bestLevelCleared}/3</Text>
        </View>
        <View style={styles.pillBox}>
          <Text style={styles.pillLabel}>PATTIES</Text>
          <Text style={styles.pillGold}>{pearls}</Text>
        </View>
      </View>

      <View style={styles.center}>
        <Animated.View style={[styles.heroCard, emblemStyle]}>
          <View
            style={[
              styles.heroBody,
              {
                backgroundColor: hero.body,
                borderColor: hero.dark,
                borderRadius: hero.feat === 'sponge' ? 14 : 34,
              },
            ]}
          >
            <View style={styles.eyeRow}>
              <View style={styles.eye}>
                <View style={styles.pupil} />
              </View>
              <View style={styles.eye}>
                <View style={styles.pupil} />
              </View>
            </View>
            {hero.feat === 'sponge' && (
              <View style={styles.spongeOutfit}>
                <View style={styles.spongeTie} />
              </View>
            )}
          </View>
        </Animated.View>

        <View style={styles.titleWrap}>
          <Text style={styles.titleShadow}>SPONGEBOB RUN</Text>
          <Text style={styles.title}>SPONGEBOB RUN</Text>
        </View>

        <Text style={styles.subtitle}>
          Dash, jump, and swim through Bikini Bottom while outrunning the Alaskan Bull Worm!
        </Text>

        <View style={styles.row}>
          <Animated.View style={playStyle}>
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.btnPressed]}
              onPress={() => router.push('/levels')}
            >
              <Text style={styles.primaryText}>PLAY NOW</Text>
            </Pressable>
          </Animated.View>

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
            onPress={() => router.push('/shop')}
          >
            <Text style={styles.btnText}>SHOP</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
            onPress={() => router.push('/gallery')}
          >
            <Text style={styles.btnText}>GALLERY</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
            onPress={() => router.push('/settings')}
          >
            <Text style={styles.btnText}>SETTINGS</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#06325b', padding: 16, overflow: 'hidden' },
  skyTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: '#1174b3',
    opacity: 0.75,
  },
  skyMid: {
    position: 'absolute',
    top: '45%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#084578',
    opacity: 0.85,
  },
  lightRay1: {
    position: 'absolute',
    top: -40,
    left: '18%',
    width: 90,
    height: '130%',
    backgroundColor: 'rgba(255,255,255,0.06)',
    transform: [{ rotate: '16deg' }],
  },
  lightRay2: {
    position: 'absolute',
    top: -40,
    right: '22%',
    width: 120,
    height: '130%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    transform: [{ rotate: '16deg' }],
  },
  sandFloor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 22,
    backgroundColor: '#d6b068',
    borderTopWidth: 4,
    borderTopColor: '#48b868',
  },
  bubble: {
    position: 'absolute',
    bottom: -24,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 },
  pillBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(4,22,44,0.68)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  pillDot: { width: 12, height: 12, borderRadius: 6 },
  pillLabel: { color: '#9fc6e0', fontWeight: '800', fontSize: 11, letterSpacing: 0.8 },
  pillText: { color: '#ffffff', fontWeight: '900', fontSize: 14 },
  pillGold: { color: '#ffe033', fontWeight: '900', fontSize: 15 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, zIndex: 2 },
  heroCard: {
    padding: 8,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  heroBody: {
    width: 72,
    height: 72,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  eyeRow: { flexDirection: 'row', gap: 10, marginTop: -4 },
  eye: {
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#14304a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pupil: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#2196f3' },
  spongeOutfit: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 18,
    backgroundColor: '#ffffff',
    borderBottomWidth: 9,
    borderBottomColor: '#7c4a1d',
    alignItems: 'center',
  },
  spongeTie: {
    width: 7,
    height: 11,
    backgroundColor: '#e5392b',
    borderRadius: 2,
    marginTop: 1,
  },
  titleWrap: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  titleShadow: {
    position: 'absolute',
    top: 3,
    fontSize: 44,
    fontWeight: '900',
    color: '#041e36',
    letterSpacing: 2,
  },
  title: { fontSize: 44, fontWeight: '900', color: '#ffe93b', letterSpacing: 2 },
  subtitle: {
    fontSize: 14,
    color: '#e0f4ff',
    fontWeight: '700',
    textAlign: 'center',
    maxWidth: 520,
  },
  row: { flexDirection: 'row', gap: 12, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' },
  primaryBtn: {
    backgroundColor: '#ff6a4d',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 16,
    borderBottomWidth: 4,
    borderBottomColor: '#c43e22',
  },
  primaryText: { color: '#ffffff', fontWeight: '900', fontSize: 18, letterSpacing: 0.8 },
  btn: {
    backgroundColor: 'rgba(10,45,82,0.72)',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.4)',
  },
  btnPressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  btnText: { color: '#ffffff', fontWeight: '900', fontSize: 15 },
});
