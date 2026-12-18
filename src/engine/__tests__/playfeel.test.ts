import { TILE_SIZE } from '@/content/tuning';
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
