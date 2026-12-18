// Web build. Kept apart from GameLoader.tsx because the CanvasKit loader imports
// Node modules that the Android and iOS bundles cannot resolve.
import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { useSyncExternalStore } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const emptySubscribe = () => () => {};

export function GameLoader({ levelIndex }: { levelIndex: number }) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const loading = (
    <View style={styles.loading}>
      <Text style={styles.loadingText}>Loading Ocean Renderer...</Text>
    </View>
  );

  if (!isClient) return loading;

  return (
    <WithSkiaWeb
      getComponent={() => import('@/render/GameView')}
      componentProps={{ levelIndex }}
      opts={{ locateFile: () => '/canvaskit.wasm' }}
      fallback={loading}
    />
  );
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
