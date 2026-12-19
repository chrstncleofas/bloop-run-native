import { RESPAWN_PAUSE_STEPS, SWIM_CEILING_Y, TILE_SIZE } from '@/content/tuning';
import { buildLevel } from '@/engine/levelGen';
import { createGameState, stepFixed, stepGame } from '@/engine/step';
import type { GameInput } from '@/engine/types';

const press = (): GameInput => ({ left: false, right: false, jump: true, jumpJustPressed: true });
const still = (): GameInput => ({ left: false, right: false, jump: false, jumpJustPressed: false });
const newState = () => createGameState(buildLevel(0), 0, 'none');

describe('input and rewards', () => {
  it('keeps a jump press through a frame that runs no physics step', () => {
    const state = newState();
    for (let i = 0; i < 30; i++) stepFixed(state, still(), []);
    expect(state.player.onGround).toBe(true);

    const input = press();
    stepGame(state, input, 8); // half a step, as on a 120 Hz screen
    expect(input.jumpJustPressed).toBe(true);
    stepGame(state, input, 9);
    expect(input.jumpJustPressed).toBe(false);
    expect(state.player.vy).toBeLessThan(0);
  });

  it.each([
    [2, 3],
    [3, 3],
  ])('every 25th pearl with %i hearts leaves %i', (before, after) => {
    const state = newState();
    for (let i = 0; i < 30; i++) stepFixed(state, still(), []);
    state.hearts = before;
    state.pearlsTotal = 24;
    const p = state.player;
    state.level.pearls.push({ x: p.x + p.w / 2, y: p.y + p.h / 2, got: false, ph: 0 });
    stepFixed(state, still(), []);
    expect(state.pearlsTotal).toBe(25);
    expect(state.hearts).toBe(after);
  });
});

describe('forgiving play', () => {
  const settle = () => {
    const state = newState();
    for (let i = 0; i < 30; i++) stepFixed(state, still(), []);
    return state;
  };

  it('lifts the player at least two tiles on a quick tap', () => {
    const state = settle();
    const groundY = state.player.y;
    let top = groundY;
    stepFixed(state, press(), []);
    for (let i = 0; i < 40; i++) {
      stepFixed(state, still(), []);
      top = Math.min(top, state.player.y);
    }
    expect(groundY - top).toBeGreaterThanOrEqual(2 * TILE_SIZE);
  });

  it('takes one heart for a pit fall and puts the player back on safe ground', () => {
    const state = settle();
    const safe = { ...state.safeSpot };
    state.player.y = 2000;
    stepFixed(state, still(), []);
    expect(state.mode).toBe('play');
    expect(state.hearts).toBe(2);
    expect(state.player.x).toBe(safe.x);
    expect(state.player.y).toBe(safe.y);
    expect(state.player.inv).toBeGreaterThan(0);
    expect(state.chaser.x).toBeLessThan(safe.x);
  });
});

describe('water', () => {
  const START_Y = 200;
  const swimmer = (y: number) => {
    const state = newState();
    state.level.water.push({ c0: 0, c1: state.level.length });
    state.player.y = y;
    return state;
  };

  it('sinks from the surface to the floor within two seconds', () => {
    const state = swimmer(0);
    for (let i = 0; i < 120; i++) stepFixed(state, still(), []);
    expect(state.player.onGround).toBe(true);
  });

  it('drifts back down soon after one tap', () => {
    const state = swimmer(START_Y);
    stepFixed(state, press(), []);
    for (let i = 0; i < 45; i++) stepFixed(state, still(), []);
    expect(state.player.y).toBeGreaterThanOrEqual(START_Y);
  });

  it('still rises while jump is held', () => {
    const state = swimmer(START_Y);
    for (let i = 0; i < 30; i++) stepFixed(state, { ...still(), jump: true }, []);
    expect(state.player.y).toBeLessThan(START_Y - 2 * TILE_SIZE);
  });
});

describe('auto walk', () => {
  const run = (state: ReturnType<typeof newState>, steps: number) => {
    for (let i = 0; i < steps; i++) stepFixed(state, still(), []);
  };

  it('stands still until the first jump, then walks on its own', () => {
    const state = newState();
    run(state, 120);
    const startX = state.player.x;
    expect(state.lvTime).toBe(0);
    expect(startX).toBe(state.level.spawn.x);

    stepFixed(state, press(), []);
    run(state, 60);
    expect(state.player.x).toBeGreaterThan(startX + 2 * TILE_SIZE);
  });

  it('waits a moment after a pit fall before walking again', () => {
    const state = newState();
    run(state, 30);
    stepFixed(state, press(), []);
    state.player.y = 2000;
    run(state, 1);
    const x = state.player.x;
    run(state, RESPAWN_PAUSE_STEPS);
    expect(state.player.x).toBe(x);
    run(state, 30);
    expect(state.player.x).toBeGreaterThan(x);
  });

  it('turns around inside the boss arena', () => {
    const state = createGameState(buildLevel(2), 2, 'none');
    const boss = state.level.boss!;
    boss.active = true;
    boss.intro = 10000;
    state.started = true;
    state.player.x = boss.barC * TILE_SIZE - state.player.w - 1;
    run(state, 1);
    expect(state.walkDir).toBe(-1);
  });
});

describe('every stage can be finished with jump alone', () => {
  // Searches over when to press and how long to hold. Hazards and the chaser are
  // switched off: the question is whether walls and pits can be passed without steering.
  const solve = (index: number) => {
    const start = createGameState(buildLevel(index), index, 'none');
    start.chaser.v = 0;
    const seen = new Set<string>();
    const open = [start];
    let best = 0;
    for (let tries = 0; open.length > 0 && tries < 60000; tries++) {
      const node = open.pop()!;
      for (const action of ['hold', 'press', 'none'] as const) {
        const state = structuredClone(node);
        for (let i = 0; i < 6 && state.mode === 'play'; i++) {
          state.player.inv = 2;
          const justPressed = i === 0 && (action === 'press' || !state.started);
          const jump = action !== 'none';
          stepFixed(state, { left: false, right: false, jump, jumpJustPressed: justPressed }, []);
        }
        const p = state.player;
        if (state.mode === 'clear') return { cleared: true, reached: 100 };
        if (state.mode !== 'play' || state.hearts < 3) continue;
        const b = state.level.boss;
        const key = [
          Math.round(p.x / 6), Math.round(p.y / 6), Math.round(p.vy), p.onGround, p.canBurst,
          state.walkDir, b?.active ? `${b.hp}:${Math.round(b.x / 24)}` : '',
        ].join();
        if (seen.has(key)) continue;
        seen.add(key);
        best = Math.max(best, p.x);
        open.push(state);
      }
    }
    return { cleared: false, reached: Math.round((best / start.level.goalX) * 100) };
  };

  it.each([0, 1, 2])('stage %i', (index) => {
    expect(solve(index)).toEqual({ cleared: true, reached: 100 });
  });
});

describe('mashing or holding JUMP through water', () => {
  const zones = [0, 1, 2].flatMap((level) => buildLevel(level).water.map((_, zone) => [level, zone]));

  it.each(zones)('stage %i, water %i never traps the hero', (index, zone) => {
    for (const every of [6, 12, 24, 0]) {
      const state = createGameState(buildLevel(index), index, 'none');
      const { c0, c1 } = state.level.water[zone];
      state.chaser.v = 0;
      state.started = true;
      state.player.x = (c0 + 1) * TILE_SIZE;
      state.player.y = 300;
      let highest = state.player.y;
      for (let i = 0; i < 900 && state.player.x < (c1 - 1) * TILE_SIZE; i++) {
        state.player.inv = 2;
        // every = 0 holds the button down the whole way
        const jumpJustPressed = every > 0 && i % every === 0;
        stepFixed(state, { left: false, right: false, jump: every === 0 || jumpJustPressed, jumpJustPressed }, []);
        highest = Math.min(highest, state.player.y);
      }
      expect(state.player.x).toBeGreaterThanOrEqual((c1 - 1) * TILE_SIZE);
      expect(highest).toBeGreaterThan(SWIM_CEILING_Y - 8);
    }
  });
});
