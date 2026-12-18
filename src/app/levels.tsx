import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LevelsScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>SELECT LEVEL</Text>
      <View style={styles.row}>
        <Pressable style={styles.card} onPress={() => router.push({ pathname: '/game', params: { level: '0' } })}>
          <Text style={styles.cardTitle}>1. Glow Meadows</Text>
        </Pressable>
      </View>
      <Pressable style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>BACK</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#06284a', padding: 24, justifyContent: 'space-between' },
  title: { fontSize: 28, fontWeight: '900', color: '#ffe033' },
  row: { flexDirection: 'row', gap: 16 },
  card: { backgroundColor: 'rgba(255,255,255,0.12)', padding: 20, borderRadius: 14, borderWidth: 1, borderColor: '#6fe3b0' },
  cardTitle: { color: '#fff', fontWeight: '800', fontSize: 18 },
  back: { alignSelf: 'flex-start', paddingHorizontal: 18, paddingVertical: 10, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10 },
  backText: { color: '#fff', fontWeight: '800' },
});
