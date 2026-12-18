// Native build. Skia is compiled into the app, so the game renders straight away.
// The web build uses GameLoader.web.tsx, which downloads CanvasKit first.
import GameView from '@/render/GameView';

export function GameLoader({ levelIndex }: { levelIndex: number }) {
  return <GameView levelIndex={levelIndex} />;
}
