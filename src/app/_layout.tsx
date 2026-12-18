import { Stack, usePathname } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Animated, { FadeOut } from 'react-native-reanimated';
import { syncBackgroundMusic } from '@/audio/soundManager';
import { LoadingScreen } from '@/components/LoadingScreen';
import { useGameStore } from '@/store/useGameStore';

SplashScreen.preventAutoHideAsync().catch(() => {});

// Long enough to see the loading screen instead of a flash of it.
const MIN_LOADING_MS = 1600;

export default function RootLayout() {
  const hydrate = useGameStore((s) => s.hydrate);
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);
  const hydrated = useGameStore((s) => s.hydrated);
  const pathname = usePathname();
  const bgmTrack = pathname.startsWith('/game') ? 'game' : 'menu';
  const [waited, setWaited] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setWaited(true), MIN_LOADING_MS);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    hydrate();
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
  }, [hydrate]);

  useEffect(() => {
    syncBackgroundMusic(soundEnabled, bgmTrack);
    const sub = AppState.addEventListener('change', (nextState) => {
      syncBackgroundMusic(nextState === 'active' && soundEnabled, bgmTrack);
    });
    return () => sub.remove();
  }, [soundEnabled, bgmTrack]);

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
        {(!hydrated || !waited) && (
          <Animated.View exiting={FadeOut.duration(300)} style={StyleSheet.absoluteFill}>
            {/* The native splash stays up until our own screen has something to show. */}
            <View style={styles.root} onLayout={() => SplashScreen.hideAsync().catch(() => {})}>
              <LoadingScreen />
            </View>
          </Animated.View>
        )}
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
