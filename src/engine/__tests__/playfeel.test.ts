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
