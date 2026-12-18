import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getCharacterById } from '@/content/characters';
import { useGameStore } from '@/store/useGameStore';

export default function TitleScreen() {
  const router = useRouter();
  const pearls = useGameStore((s) => s.pearls);
  const selectedId = useGameStore((s) => s.selectedId);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const hero = getCharacterById(selectedId);

  const bob = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) {
      bob.value = 0;
      return;
    }
    bob.value = withRepeat(
      withTiming(-10, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [bob, reduceMotion]);

  const emblemStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }],
  }));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.pill}>Hero: {hero.name}</Text>
        <Text style={styles.pill}>Patties: {pearls}</Text>
      </View>

      <View style={styles.center}>
        <Animated.View style={[styles.emblem, { backgroundColor: hero.body, borderColor: hero.accent }, emblemStyle]}>
          <View style={styles.eyeRow}>
            <View style={styles.eye}><View style={styles.pupil} /></View>
            <View style={styles.eye}><View style={styles.pupil} /></View>
          </View>
        </Animated.View>

        <Text style={[styles.title, { color: '#ffe93b' }]}>SPONGEBOB RUN</Text>
        <Text style={styles.subtitle}>Run, jump, and swim! Outrun the Alaskan Bull Worm!</Text>

        <View style={styles.row}>
          <Pressable style={styles.primaryBtn} onPress={() => router.push('/levels')}>
            <Text style={styles.primaryText}>PLAY</Text>
          </Pressable>
          <Pressable style={styles.btn} onPress={() => router.push('/shop')}>
            <Text style={styles.btnText}>SHOP</Text>
          </Pressable>
          <Pressable style={styles.btn} onPress={() => router.push('/gallery')}>
            <Text style={styles.btnText}>GALLERY</Text>
          </Pressable>
          <Pressable style={styles.btn} onPress={() => router.push('/settings')}>
            <Text style={styles.btnText}>SETTINGS</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#06284a', padding: 16 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between' },
  pill: {
    color: '#ffe033',
    fontWeight: '800',
    fontSize: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  emblem: {
    width: 64,
    height: 64,
    borderRadius: 28,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  eyeRow: { flexDirection: 'row', gap: 8 },
  eye: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pupil: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#14304a' },
  title: { fontSize: 44, fontWeight: '900', color: '#6fe3b0', letterSpacing: 2 },
  subtitle: { fontSize: 15, color: '#cfefff', fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' },
  primaryBtn: { backgroundColor: '#ff6a4d', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  primaryText: { color: '#ffffff', fontWeight: '900', fontSize: 18 },
  btn: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  btnText: { color: '#ffffff', fontWeight: '800', fontSize: 16 },
});
