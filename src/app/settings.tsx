import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OceanBackdrop } from '@/components/OceanBackdrop';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Entrance } from '@/components/Entrance';
import { useGameStore } from '@/store/useGameStore';

export default function SettingsScreen() {
  const settings = useGameStore((s) => s.settings);
  const setSoundEnabled = useGameStore((s) => s.setSoundEnabled);
  const setHapticsEnabled = useGameStore((s) => s.setHapticsEnabled);
  const setReduceMotion = useGameStore((s) => s.setReduceMotion);
  const resetProgress = useGameStore((s) => s.resetProgress);

  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <OceanBackdrop />
      <ScreenHeader title="SETTINGS" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Entrance order={1}>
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
              <Text style={styles.label}>Reduce Motion (Disables screen shake & flashes)</Text>
              <Switch value={settings.reduceMotion} onValueChange={setReduceMotion} />
            </View>
          </View>
        </Entrance>

        <Entrance order={2}>
          <View style={styles.resetSection}>
            {!confirmReset ? (
              <Pressable style={styles.resetBtn} onPress={() => setConfirmReset(true)}>
                <Text style={styles.resetText}>RESET PROGRESS</Text>
              </Pressable>
            ) : (
              <View style={styles.confirmCard}>
                <Text style={styles.confirmWarn}>Erase all pearls & character unlocks?</Text>
                <View style={styles.confirmBtns}>
                  <Pressable
                    style={styles.confirmYes}
                    onPress={() => {
                      resetProgress();
                      setConfirmReset(false);
                    }}
                  >
                    <Text style={styles.resetText}>CONFIRM RESET</Text>
                  </Pressable>
                  <Pressable style={styles.cancelBtn} onPress={() => setConfirmReset(false)}>
                    <Text style={styles.cancelText}>CANCEL</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        </Entrance>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#073560', padding: 16, gap: 12, overflow: 'hidden' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', gap: 14, width: '100%', maxWidth: 680, alignSelf: 'center' },
  panel: {
    backgroundColor: 'rgba(4,22,44,0.72)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    padding: 16,
    gap: 14,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  label: { color: '#ffffff', fontSize: 15, fontWeight: '700', flex: 1 },
  resetSection: { alignItems: 'flex-end', width: '100%' },
  resetBtn: {
    minHeight: 48,
    paddingHorizontal: 20,
    backgroundColor: '#b3261e',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmCard: {
    width: '100%',
    backgroundColor: 'rgba(4,22,44,0.85)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#e5392b',
    padding: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  confirmBtns: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  confirmYes: {
    minHeight: 48,
    paddingHorizontal: 16,
    backgroundColor: '#e5392b',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    minHeight: 48,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: { color: '#ffffff', fontWeight: '900', fontSize: 13 },
  cancelText: { color: '#ffffff', fontWeight: '800', fontSize: 13 },
  confirmWarn: { color: '#ffd1d9', fontWeight: '800', fontSize: 14, flexShrink: 1 },
});
