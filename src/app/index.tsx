import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArcadeButton } from '@/components/ArcadeButton';
import { CartoonPortrait } from '@/components/CartoonPortrait';
import { OceanBackdrop } from '@/components/OceanBackdrop';
import { getCharacterById } from '@/content/characters';
import { Entrance } from '@/components/Entrance';
import { useGameStore } from '@/store/useGameStore';

export default function TitleScreen() {
  const router = useRouter();
  const pearls = useGameStore((s) => s.pearls);
  const selectedId = useGameStore((s) => s.selectedId);
  const bestLevelCleared = useGameStore((s) => s.bestLevelCleared);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const hero = getCharacterById(selectedId);
  // Short landscape phones: shrink the cast so it clears the top pills.
  const compact = useWindowDimensions().height < 420;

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
      <OceanBackdrop />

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
        <Entrance order={0}>
          <Animated.View style={[styles.castRow, emblemStyle]}>
            <View style={styles.sideHero}>
              <CartoonPortrait id="patrick" size={compact ? 56 : 70} />
            </View>
            <View style={styles.heroCard}>
              <CartoonPortrait id={hero.id} size={compact ? 80 : 102} />
            </View>
            <View style={styles.sideHero}>
              <CartoonPortrait id="gary" size={compact ? 50 : 62} />
            </View>
          </Animated.View>
        </Entrance>

        <Entrance order={1}>
          <View style={styles.titleWrap}>
            <Text style={styles.titleShadow}>SPONGEBOB RUN</Text>
            <Text style={[styles.title, { color: '#ffe93b' }]}>SPONGEBOB RUN</Text>
          </View>
        </Entrance>

        <Entrance order={2}>
          <Text style={styles.subtitle}>
            Dash, jump, and swim through Bikini Bottom while outrunning the Alaskan Bull Worm!
          </Text>
        </Entrance>

        <Entrance order={3} style={styles.fullRow}>
          <View style={styles.row}>
            <Animated.View style={playStyle}>
              <ArcadeButton
                variant="primary"
                pulse
                onPress={() => router.push('/levels')}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryText}>PLAY NOW</Text>
              </ArcadeButton>
            </Animated.View>

            <ArcadeButton label="SHOP" variant="gold" onPress={() => router.push('/shop')} />
            <ArcadeButton label="GALLERY" variant="ocean" onPress={() => router.push('/gallery')} />
            <ArcadeButton label="SETTINGS" variant="ocean" onPress={() => router.push('/settings')} />
          </View>
        </Entrance>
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
  fullRow: { alignSelf: 'stretch', alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, zIndex: 2 },
  castRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  sideHero: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(4,22,44,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  heroCard: {
    padding: 10,
    borderRadius: 26,
    backgroundColor: 'rgba(4,22,44,0.58)',
    borderWidth: 2,
    borderColor: 'rgba(255,233,59,0.55)',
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
    backgroundColor: 'rgba(4,22,44,0.85)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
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
