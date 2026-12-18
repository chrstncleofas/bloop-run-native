import { buildLevel } from '@/engine/levelGen';
import { createGameState, stepFixed } from '@/engine/step';
import type { EngineEvent, GameInput } from '@/engine/types';

const idleInput: GameInput = { left: false, right: false, jump: false, jumpJustPressed: false };

describe('Phase 2 Feel: Bubble Burst, hit stop, reduce motion, and chaser warning', () => {
  it('allows one mid-air Bubble Burst per jump and lets the player bounce on it', () => {
    const lv = buildLevel(0);
    const state = createGameState(lv, 0, 'none');
    const events: EngineEvent[] = [];

    // Grounded jump
    stepFixed(state, idleInput, events);
    stepFixed(state, { left: false, right: false, jump: true, jumpJustPressed: true }, events);
    expect(state.player.canBurst).toBe(true);

    // Clear coyote time in air
    for (let i = 0; i < 8; i++) {
      stepFixed(state, { left: false, right: false, jump: true, jumpJustPressed: false }, events);
    }
    expect(state.player.coyote).toBe(0);

    // Trigger Bubble Burst mid-air (-8.5 + 0.55 gravity = -7.95)
    stepFixed(state, { left: false, right: false, jump: true, jumpJustPressed: true }, events);
    expect(state.player.canBurst).toBe(false);
    expect(state.player.vy).toBeCloseTo(-7.95, 2);
    expect(state.burstBubbles.length).toBe(1);

    // Second mid-air press does NOT trigger another burst
    const vyBefore = state.player.vy;
    stepFixed(state, { left: false, right: false, jump: true, jumpJustPressed: true }, events);
    expect(state.burstBubbles.length).toBe(1);
    expect(state.player.vy).toBeGreaterThan(vyBefore);

    // Falling onto the burst bubble bounces the player upward and restores canBurst
    const bb = state.burstBubbles[0];
    state.player.x = bb.x - state.player.w / 2;
    state.player.y = bb.y - state.player.h;
    state.player.vy = 4;
    stepFixed(state, idleInput, events);
    expect(state.player.vy).toBeCloseTo(-10.5, 1);
    expect(state.player.canBurst).toBe(true);
    expect(state.burstBubbles.length).toBe(0);
  });

  it('triggers hit stop on crab stomp and disables it when reduceMotion is true', () => {
    const lv = buildLevel(0);
    const state = createGameState(lv, 0, 'none');
    const events: EngineEvent[] = [];

    const crab = {
      x: 200,
      y: 358,
      w: 28,
      h: 26,
      vx: 0,
      minX: 180,
      maxX: 260,
      deadSteps: 0,
    };
    lv.crabs.push(crab);
    state.player.x = crab.x;
    state.player.y = crab.y - state.player.h + 4;
    state.player.vy = 5;

    stepFixed(state, idleInput, events, false);
    expect(state.hitStopSteps).toBe(4);

    // Next step pauses physics during hit stop
    const pausedX = state.player.x;
    stepFixed(state, { left: false, right: true, jump: false, jumpJustPressed: false }, events, false);
    expect(state.hitStopSteps).toBe(3);
    expect(state.player.x).toBe(pausedX);

    // Reduce motion clears hit stop immediately
    stepFixed(state, { left: false, right: true, jump: false, jumpJustPressed: false }, events, true);
    expect(state.hitStopSteps).toBe(0);
  });

  it('sets player.scared when Gloom Maw closes in', () => {
    const lv = buildLevel(0);
    const state = createGameState(lv, 0, 'none');
    const events: EngineEvent[] = [];

    state.lvTime = lv.cfg.chaseDelay + 5;
    state.chaser.x = state.player.x - 120;
    stepFixed(state, idleInput, events);
    expect(state.player.scared).toBe(true);
  });
});
