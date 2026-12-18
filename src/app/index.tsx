import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TitleScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <Text style={styles.title}>BLOOP RUN</Text>
        <Text style={styles.subtitle}>Underwater Side-Scrolling Platformer</Text>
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
  container: { flex: 1, backgroundColor: '#06284a' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  title: { fontSize: 48, fontWeight: '900', color: '#6fe3b0', letterSpacing: 2 },
  subtitle: { fontSize: 16, color: '#cfefff', fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' },
  primaryBtn: { backgroundColor: '#ff6a4d', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  primaryText: { color: '#fff', fontWeight: '900', fontSize: 18 },
  btn: { backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 20, paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
