import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>SETTINGS</Text>
      <Pressable style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>BACK</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#06284a', padding: 24, justifyContent: 'space-between' },
  title: { fontSize: 28, fontWeight: '900', color: '#cfefff' },
  back: { alignSelf: 'flex-start', paddingHorizontal: 18, paddingVertical: 10, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10 },
  backText: { color: '#fff', fontWeight: '800' },
});
