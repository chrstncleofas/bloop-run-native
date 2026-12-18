import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { useLocalSearchParams } from 'expo-router';
import { useSyncExternalStore } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

const emptySubscribe = () => () => {};

export default function GameScreen() {
  const { level } = useLocalSearchParams<{ level?: string }>();
  const levelIndex = Math.max(0, Math.min(2, Number(level ?? 0) || 0));
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (Platform.OS === 'web') {
    if (!isClient) {
      return (
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading Ocean Renderer...</Text>
        </View>
      );
    }

    return (
      <WithSkiaWeb
        getComponent={() => import('@/render/GameView')}
        componentProps={{ levelIndex }}
        opts={{ locateFile: () => '/canvaskit.wasm' }}
        fallback={
          <View style={styles.loading}>
            <Text style={styles.loadingText}>Loading Ocean Renderer...</Text>
          </View>
        }
      />
    );
  }

  // Lazy require on native so Web does not evaluate Skia before CanvasKit initializes
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const NativeGameView = require('@/render/GameView').default as React.ComponentType<{
    levelIndex: number;
  }>;
  return <NativeGameView levelIndex={levelIndex} />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: '#021224',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#cfefff',
    fontSize: 18,
    fontWeight: '800',
  },
});
