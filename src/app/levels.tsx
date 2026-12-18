import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OceanBackdrop } from '@/components/OceanBackdrop';
import { ScreenHeader } from '@/components/ScreenHeader';
import { LEVELS } from '@/content/levels';
import { Entrance } from '@/components/Entrance';
import { useGameStore } from '@/store/useGameStore';

export default function LevelsScreen() {
  const router = useRouter();
  const bestLevelCleared = useGameStore((s) => s.bestLevelCleared);
  const levelStats = useGameStore((s) => s.levelStats);
  const pearls = useGameStore((s) => s.pearls);

  return (
    <SafeAreaView style={styles.container}>
      <OceanBackdrop />
      <ScreenHeader
        title="BIKINI BOTTOM STAGES"
        right={<Text style={styles.pearls}>Patties: {pearls}</Text>}
      />

      <View style={styles.row}>
        {LEVELS.map((lv, idx) => {
          const unlocked = idx <= bestLevelCleared;
          const cleared = idx < bestLevelCleared;
          const stats = levelStats[idx] ?? { shells: 0, timeMedal: false, noDamageMedal: false };
          return (
            <Entrance key={lv.id} order={idx + 1} style={styles.cardSlot}>
              <Pressable
                  style={[styles.card, !unlocked && styles.cardLocked]}
                disabled={!unlocked}
                onPress={() => router.push({ pathname: '/game', params: { level: String(idx) } })}
              >
                <Text style={styles.badge}>
                  {cleared ? 'CLEARED' : unlocked ? 'READY' : `CLEAR STAGE ${idx}`}
                </Text>
                <Text style={styles.cardTitle}>
                  {idx + 1}. {lv.name}
                </Text>
                <Text style={styles.cardSub}>{lv.subtitle}</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.cardMeta}>Shells: {stats.shells}/3</Text>
                  <Text style={styles.cardMeta}>
                    {stats.timeMedal ? 'Speed' : '--'} • {stats.noDamageMedal ? 'No-Hit' : '--'}
                  </Text>
                </View>
              </Pressable>
            </Entrance>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#073560', padding: 20, justifyContent: 'space-between' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '900', color: '#ffe93b', letterSpacing: 1 },
  pearls: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffe033',
    backgroundColor: 'rgba(4,22,44,0.68)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  row: { flexDirection: 'row', gap: 14, flex: 1, alignItems: 'center' },
  cardSlot: { flex: 1 },
  card: {
    backgroundColor: 'rgba(4,22,44,0.65)',
    padding: 18,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#ffe93b',
    borderBottomWidth: 5,
    borderBottomColor: '#b59a12',
    gap: 8,
  },
  cardLocked: { opacity: 0.45, borderColor: 'rgba(255,255,255,0.25)' },
  badge: { color: '#ffe033', fontSize: 11, fontWeight: '900' },
  cardTitle: { color: '#ffffff', fontWeight: '900', fontSize: 18 },
  cardSub: { color: '#cfefff', fontSize: 13 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  cardMeta: { color: '#ffe033', fontSize: 11, fontWeight: '800' },
  back: {
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 10,
  },
  backText: { color: '#ffffff', fontWeight: '800' },
});
