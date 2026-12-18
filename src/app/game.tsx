import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function GameScreen() {
  const router = useRouter();
  const { level } = useLocalSearchParams<{ level?: string }>();
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>Game Canvas Placeholder (Level {Number(level ?? 0) + 1})</Text>
      <Pressable style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>EXIT</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#041e36', alignItems: 'center', justifyContent: 'center', gap: 16 },
  text: { color: '#fff', fontSize: 20, fontWeight: '800' },
  back: { paddingHorizontal: 18, paddingVertical: 10, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10 },
  backText: { color: '#fff', fontWeight: '800' },
});
