// Web build. Kept apart from GameLoader.tsx because the CanvasKit loader imports
// Node modules that the Android and iOS bundles cannot resolve.
import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { useSyncExternalStore } from 'react';
import { LoadingScreen } from '@/components/LoadingScreen';

const emptySubscribe = () => () => {};

export function GameLoader({ levelIndex }: { levelIndex: number }) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const loading = <LoadingScreen />;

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
