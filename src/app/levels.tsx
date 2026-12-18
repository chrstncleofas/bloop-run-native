import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LEVELS } from '@/content/levels';
import { useGameStore } from '@/store/useGameStore';

export default function LevelsScreen() {
  const router = useRouter();
  const bestLevelCleared = useGameStore((s) => s.bestLevelCleared);
  const pearls = useGameStore((s) => s.pearls);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>BIKINI BOTTOM STAGES</Text>
        <Text style={styles.pearls}>Patties: {pearls}</Text>
      </View>

      <View style={styles.row}>
        {LEVELS.map((lv, idx) => {
          const unlocked = idx <= bestLevelCleared;
          const cleared = idx < bestLevelCleared;
          return (
            <Pressable
              key={lv.id}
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
              <Text style={styles.cardMeta}>
                {lv.length} tiles {lv.hasBoss ? '• Boss: Robo-Plankton' : ''}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>BACK</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#06284a', padding: 20, justifyContent: 'space-between' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '900', color: '#ffe033' },
  pearls: { fontSize: 18, fontWeight: '800', color: '#ffd1ff' },
  row: { flexDirection: 'row', gap: 14, flex: 1, alignItems: 'center' },
  card: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#6fe3b0',
    gap: 8,
  },
  cardLocked: { opacity: 0.45, borderColor: 'rgba(255,255,255,0.25)' },
  badge: { color: '#ffe033', fontSize: 11, fontWeight: '900' },
  cardTitle: { color: '#ffffff', fontWeight: '900', fontSize: 18 },
  cardSub: { color: '#cfefff', fontSize: 13 },
  cardMeta: { color: '#9fc6e0', fontSize: 12, fontWeight: '700' },
  back: {
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 10,
  },
  backText: { color: '#ffffff', fontWeight: '800' },
});
