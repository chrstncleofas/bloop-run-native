import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OceanBackdrop } from '@/components/OceanBackdrop';
import { useGameStore } from '@/store/useGameStore';
import { safeBack } from '@/utils/navigation';

export default function SettingsScreen() {
  const router = useRouter();
  const settings = useGameStore((s) => s.settings);
  const setSoundEnabled = useGameStore((s) => s.setSoundEnabled);
  const setHapticsEnabled = useGameStore((s) => s.setHapticsEnabled);
  const setReduceMotion = useGameStore((s) => s.setReduceMotion);
  const resetProgress = useGameStore((s) => s.resetProgress);

  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <OceanBackdrop />
      <Text style={styles.title}>SETTINGS</Text>

      <View style={styles.panel}>
        <View style={styles.row}>
          <Text style={styles.label}>Sound Effects</Text>
          <Switch value={settings.soundEnabled} onValueChange={setSoundEnabled} />
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Haptics (Vibration)</Text>
          <Switch value={settings.hapticsEnabled} onValueChange={setHapticsEnabled} />
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Reduce Motion (Disables screen shake and flashes)</Text>
          <Switch value={settings.reduceMotion} onValueChange={setReduceMotion} />
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable style={styles.back} onPress={() => safeBack(router)}>
          <Text style={styles.backText}>BACK</Text>
        </Pressable>

        {!confirmReset ? (
          <Pressable style={styles.resetBtn} onPress={() => setConfirmReset(true)}>
            <Text style={styles.resetText}>RESET PROGRESS</Text>
          </Pressable>
        ) : (
          <View style={styles.confirmRow}>
            <Text style={styles.confirmWarn}>Erase pearls & unlocks?</Text>
            <Pressable
              style={styles.confirmYes}
              onPress={() => {
                resetProgress();
                setConfirmReset(false);
              }}
            >
              <Text style={styles.resetText}>CONFIRM</Text>
            </Pressable>
            <Pressable style={styles.back} onPress={() => setConfirmReset(false)}>
              <Text style={styles.backText}>CANCEL</Text>
            </Pressable>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#06284a', padding: 24, justifyContent: 'space-between' },
  title: { fontSize: 28, fontWeight: '900', color: '#cfefff' },
  panel: {
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: '#ffffff', fontSize: 16, fontWeight: '700', flex: 1, paddingRight: 12 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { paddingHorizontal: 18, paddingVertical: 10, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10 },
  backText: { color: '#ffffff', fontWeight: '800' },
  resetBtn: { paddingHorizontal: 18, paddingVertical: 10, backgroundColor: '#b3261e', borderRadius: 10 },
  confirmYes: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#e5392b', borderRadius: 10 },
  resetText: { color: '#ffffff', fontWeight: '900' },
  confirmRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  confirmWarn: { color: '#ffd1d9', fontWeight: '800' },
});
