import { loseLife } from '@/engine/enemies';
import type { EngineEvent, GameState } from '@/engine/types';

export function stepChaser(state: GameState, events: EngineEvent[]): void {
  const cfg = state.level.cfg;
  const p = state.player;
  const bossActive = Boolean(state.level.boss?.active && !state.level.boss?.dead);

  if (state.lvTime === cfg.chaseDelay) {
    events.push({ type: 'roar', x: state.chaser.x, y: p.y });
    state.shake = 14;
  }

  p.scared =
    state.mode === 'play' &&
    state.lvTime > cfg.chaseDelay &&
    p.x - state.chaser.x < 170 &&
    !bossActive;

  if (state.lvTime > cfg.chaseDelay && !bossActive) {
    let v = state.chaser.v;
    if (p.x - state.chaser.x > 430) {
      v *= 2.2;
    }
    state.chaser.x += v;
    if (p.x < state.chaser.x - 2 && state.mode === 'play') {
      state.hearts = 0;
      loseLife(state, events);
    }
  }
}
