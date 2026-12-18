import {
  FIXED_DT_MS,
  GROUND_ROW,
  GROUND_Y,
  MAX_FRAME_DT_MS,
  ROWS,
  TILE_SIZE,
  VIEW_WIDTH,
} from '@/content/tuning';
import { LEVELS } from '@/content/levels';
import type { CharacterPerk } from '@/content/characters';
import { createPlayer, stepPlayer } from '@/engine/playerStep';
import type { EngineEvent, GameInput, GameState, LevelData } from '@/engine/types';

export function createTestLevel(): LevelData {
  const length = 60;
  const grid: Uint8Array[] = [];
  for (let r = 0; r < ROWS; r++) {
    grid.push(new Uint8Array(length));
  }
  for (let c = 0; c < length; c++) {
    if (c >= 18 && c <= 20) continue; // small gap
    for (let r = GROUND_ROW; r < ROWS; r++) {
      grid[r][c] = 1;
    }
  }
  // Stepping platform
  grid[9][24] = 2;
  grid[9][25] = 2;
  grid[9][26] = 2;

  return {
    cfg: LEVELS[0],
    length,
    grid,
    crabs: [],
    urchins: [],
    jellies: [],
    eels: [],
    pearls: [
      { x: 10 * TILE_SIZE + 16, y: GROUND_Y - 36, got: false, ph: 0 },
      { x: 19 * TILE_SIZE + 16, y: GROUND_Y - 96, got: false, ph: 1 },
      { x: 25 * TILE_SIZE + 16, y: 9 * TILE_SIZE - 20, got: false, ph: 2 },
    ],
    water: [{ c0: 32, c1: 44 }],
    checkpoints: [{ x: 28 * TILE_SIZE, y: GROUND_Y, on: false }],
    items: [],
    boss: null,
    spawn: { x: 4 * TILE_SIZE, y: GROUND_Y - 30 },
    goalX: (length - 6) * TILE_SIZE,
  };
}

export function createGameState(
  level: LevelData,
  levelIndex: number,
  perk: CharacterPerk
): GameState {
  return {
    levelIndex,
    perk,
    level,
    player: createPlayer(level.spawn, perk),
    chaser: { x: level.spawn.x - 520, v: level.cfg.chaseSpeed },
    checkpoint: { x: level.spawn.x, y: level.spawn.y },
    mode: 'play',
    modeSteps: 0,
    tick: 0,
    lvTime: 0,
    lives: 3,
    hearts: 3,
    pearlsLevel: 0,
    pearlsTotal: 0,
    camX: 0,
    camTargetX: 0,
    shake: 0,
    accumulatorMs: 0,
    parts: [],
    pops: [],
    discoveredCharacters: [],
  };
}

function spawnParticle(
  state: GameState,
  x: number,
  y: number,
  kind: 'bubble' | 'spark' | 'puff',
  col: string,
  count: number
): void {
  for (let i = 0; i < count; i++) {
    if (state.parts.length >= 120) state.parts.shift();
    state.parts.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.8) * 4,
      life: 0,
      max: 24 + Math.random() * 16,
      col,
      kind,
      r: 1.5 + Math.random() * 2.5,
    });
  }
}

export function stepFixed(state: GameState, input: GameInput, events: EngineEvent[]): void {
  state.tick++;
  state.modeSteps++;

  // Update particles
  for (let i = state.parts.length - 1; i >= 0; i--) {
    const q = state.parts[i];
    q.life++;
    q.x += q.vx;
    q.y += q.vy;
    if (q.kind === 'bubble') {
      q.vy = -0.8;
      q.vx *= 0.95;
    } else {
      q.vy += 0.12;
    }
    if (q.life >= q.max) {
      state.parts.splice(i, 1);
    }
  }

  for (let i = state.pops.length - 1; i >= 0; i--) {
    const q = state.pops[i];
    q.t++;
    q.y -= 0.6;
    if (q.t >= 60) {
      state.pops.splice(i, 1);
    }
  }

  if (state.shake > 0) {
    state.shake *= 0.85;
    if (state.shake < 0.2) state.shake = 0;
  }

  if (state.mode !== 'play') return;

  state.lvTime++;
  const p = state.player;
  stepPlayer(
    p,
    state.level,
    state.perk,
    input,
    state.tick,
    events,
    () => {
      state.lives--;
      state.mode = 'dying';
      state.modeSteps = 0;
      p.vy = -9;
      p.vx = 0;
      events.push({ type: 'die', x: p.x, y: p.y });
    },
    (x, y, kind, col, count) => spawnParticle(state, x, y, kind, col, count)
  );

  // Collectibles
  for (let i = 0; i < state.level.pearls.length; i++) {
    const pearl = state.level.pearls[i];
    if (pearl.got) continue;
    if (Math.abs(p.x + p.w / 2 - pearl.x) < 20 && Math.abs(p.y + p.h / 2 - pearl.y) < 24) {
      pearl.got = true;
      state.pearlsLevel++;
      state.pearlsTotal++;
      events.push({ type: 'coin', x: pearl.x, y: pearl.y });
      spawnParticle(state, pearl.x, pearl.y, 'spark', '#ffd24a', 5);
    }
  }

  // Goal
  if (p.x + p.w > state.level.goalX + 10) {
    state.mode = 'clear';
    state.modeSteps = 0;
    events.push({ type: 'win', x: state.level.goalX, y: GROUND_Y - 40 });
  }

  // Camera
  const maxCam = Math.max(0, state.level.length * TILE_SIZE - VIEW_WIDTH);
  state.camTargetX = Math.max(0, Math.min(maxCam, p.x - 300 + p.vx * 12));
  state.camX += (state.camTargetX - state.camX) * 0.12;
}

export function stepGame(state: GameState, input: GameInput, dtMs: number): EngineEvent[] {
  const clampedDt = Math.min(Math.max(0, dtMs), MAX_FRAME_DT_MS);
  state.accumulatorMs += clampedDt;
  const events: EngineEvent[] = [];
  let firstStep = true;

  while (state.accumulatorMs >= FIXED_DT_MS) {
    stepFixed(
      state,
      firstStep ? input : { ...input, jumpJustPressed: false },
      events
    );
    firstStep = false;
    state.accumulatorMs -= FIXED_DT_MS;
  }

  return events;
}
