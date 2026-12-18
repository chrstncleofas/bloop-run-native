import { Stack } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { syncBackgroundMusic } from '@/audio/soundManager';
import { useGameStore } from '@/store/useGameStore';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const hydrate = useGameStore((s) => s.hydrate);
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);

  useEffect(() => {
    hydrate();
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    SplashScreen.hideAsync().catch(() => {});
  }, [hydrate]);

  useEffect(() => {
    syncBackgroundMusic(soundEnabled);
    const sub = AppState.addEventListener('change', (nextState) => {
      syncBackgroundMusic(nextState === 'active' && soundEnabled);
    });
    return () => sub.remove();
  }, [soundEnabled]);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar hidden style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            contentStyle: { backgroundColor: '#041e36' },
          }}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#041e36',
  },
});
