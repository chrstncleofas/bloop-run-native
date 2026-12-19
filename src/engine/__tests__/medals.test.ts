import { buildLevel } from '@/engine/levelGen';
import { loseLife } from '@/engine/enemies';
import { createGameState, respawnAtCheckpoint, stepFixed } from '@/engine/step';
import type { EngineEvent, GameInput } from '@/engine/types';

const idle: GameInput = { left: false, right: false, jump: false, jumpJustPressed: false };

const newState = () => createGameState(buildLevel(0), 0, 'none');

describe('medals survive a checkpoint retry honestly', () => {
  it.each(['pit', 'chaser'] as const)('a %s death forfeits the no-damage medal', (reason) => {
    const state = newState();
    const events: EngineEvent[] = [];
    loseLife(state, events, reason);
    respawnAtCheckpoint(state);
    expect(state.tookDamage).toBe(true);
  });

  it('falling into a pit forfeits it through the game step too', () => {
    const state = newState();
    state.hearts = 1;
    state.player.y = 2000;
    stepFixed(state, { ...idle }, []);
    expect(state.deathReason).toBe('pit');
    expect(state.tookDamage).toBe(true);
  });

  it('keeps counting run time across a checkpoint retry', () => {
    const state = newState();
    state.started = true;
    for (let i = 0; i < 30; i++) stepFixed(state, { ...idle }, []);
    const before = state.runTime;
    expect(before).toBeGreaterThan(0);
    loseLife(state, [], 'pit');
    respawnAtCheckpoint(state);
    stepFixed(state, { ...idle }, []);
    expect(state.runTime).toBe(before + 1);
  });
});
