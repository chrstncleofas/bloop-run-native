import { GRAVITY, GROUND_ROW, GROUND_Y, TILE_SIZE } from '@/content/tuning';
import { addPopup, hurtPlayer } from '@/engine/enemies';
import { rectsOverlap } from '@/engine/physics';
import type { EngineEvent, GameInput, GameState } from '@/engine/types';

export function stepBoss(
  state: GameState,
  input: GameInput,
  events: EngineEvent[],
  spawnParticle: (x: number, y: number, kind: 'bubble' | 'spark' | 'puff', col: string, count: number) => void
): void {
  const b = state.level.boss;
  const p = state.player;
  if (!b || b.dead) return;

  if (!b.active && p.x > (b.gateC + 5) * TILE_SIZE) {
    b.active = true;
    b.intro = 150;
    for (let r = 0; r < GROUND_ROW; r++) {
      state.level.grid[r][b.gateC] = 3;
    }
    state.chaser.x = Math.min(state.chaser.x, b.gateC * TILE_SIZE - 160);
    events.push({ type: 'roar', x: b.x, y: b.y });
    state.shake = 14;
  }

  if (!b.active) return;

  if (b.intro > 0) {
    b.intro--;
    return;
  }

  if (b.hurtT > 0) b.hurtT--;

  const minX = (b.gateC + 2) * TILE_SIZE;
  const maxX = b.barC * TILE_SIZE;
  const rageMult = b.hp === 1 ? 1.35 : 1;

  if (b.hurtT <= 30) {
    b.x += b.vx * rageMult;
  }
  if (b.x < minX) {
    b.x = minX;
    b.vx = Math.abs(b.vx);
  }
  if (b.x + b.w > maxX) {
    b.x = maxX - b.w;
    b.vx = -Math.abs(b.vx);
  }

  b.hopT--;
  if (b.hopT <= 0 && b.onGnd) {
    b.vy = -10;
    b.onGnd = false;
    b.hopT = b.hp === 1 ? 45 : 75;
    const dir = p.x - b.x >= 0 ? 1 : -1;
    b.vx = dir * Math.abs(b.vx);
  }

  b.vy += GRAVITY;
  b.y += b.vy;
  const groundBossY = GROUND_Y - b.h;
  if (b.y >= groundBossY) {
    b.y = groundBossY;
    b.vy = 0;
    if (!b.onGnd) {
      state.shake = 6;
      spawnParticle(b.x + b.w / 2, GROUND_Y, 'puff', '#fff6c8', 8);
    }
    b.onGnd = true;
  }

  if (state.mode === 'play' && b.hurtT === 0 && rectsOverlap(p, b, 4)) {
    if (p.vy > 0 && p.y + p.h - b.y < 24) {
      b.hp--;
      b.hurtT = 70;
      p.vy = -11;
      p.jumping = input.jump;
      p.stompBounceT = 12;
      state.hitStopSteps = 5;
      state.shake = 10;
      spawnParticle(b.x + b.w / 2, b.y + 10, 'spark', '#ff6a4d', 14);
      b.vx = (b.vx >= 0 ? 1 : -1) * (1.3 + (b.maxHp - b.hp) * 0.7);

      if (b.hp <= 0) {
        b.dead = true;
        state.shake = 16;
        events.push({ type: 'boss_defeat', x: b.x + b.w / 2, y: b.y + b.h / 2 });
        spawnParticle(b.x + b.w / 2, b.y + b.h / 2, 'spark', '#ffd24a', 40);
        addPopup(state, b.x - 10, b.y - 20, 'BOSS DEFEATED!', '#ffe033');
        for (let r = 0; r < GROUND_ROW; r++) {
          state.level.grid[r][b.gateC] = 0;
          state.level.grid[r][b.barC] = 0;
        }
      } else {
        events.push({ type: 'boss_hit', x: b.x + b.w / 2, y: b.y + 10 });
        addPopup(state, b.x, b.y - 10, `${b.hp} LEFT!`, '#ff9a8a');
      }
    } else {
      hurtPlayer(state, b.x + b.w / 2, events, spawnParticle, 'boss');
    }
  }
}
