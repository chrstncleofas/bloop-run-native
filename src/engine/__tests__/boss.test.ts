import { GROUND_ROW, TILE_SIZE } from '@/content/tuning';
import { stepBoss } from '@/engine/boss';
import { buildLevel } from '@/engine/levelGen';
import { createGameState } from '@/engine/step';
import type { EngineEvent, GameInput } from '@/engine/types';

const idleInput: GameInput = { left: false, right: false, jump: false, jumpJustPressed: false };
const noOp = () => {};

describe('Phase 5: King Claw boss fight', () => {
  it('seals arena gate on entry, dies on 3rd stomp, and opens the exit gate', () => {
    const lv = buildLevel(2); // Deep Rock Run
    expect(lv.boss).not.toBeNull();
    const boss = lv.boss!;
    const state = createGameState(lv, 2, 'none');
    const events: EngineEvent[] = [];

    // Before entering arena, exit bar is sealed (3), entry gate is open (0)
    expect(lv.grid[0][boss.barC]).toBe(3);
    expect(lv.grid[0][boss.gateC]).toBe(0);
    expect(boss.active).toBe(false);

    // Move player into arena
    state.player.x = (boss.gateC + 6) * TILE_SIZE;
    stepBoss(state, idleInput, events, noOp);
    expect(boss.active).toBe(true);
    expect(boss.intro).toBe(149);
    expect(lv.grid[0][boss.gateC]).toBe(3);
    expect(events.some((e) => e.type === 'roar')).toBe(true);

    // Skip intro
    boss.intro = 0;

    // Stomp 3 times
    for (let hit = 1; hit <= 3; hit++) {
      boss.hurtT = 0;
      state.player.x = boss.x + 10;
      state.player.y = boss.y - state.player.h + 10;
      state.player.vy = 5; // falling downward onto boss crown
      stepBoss(state, idleInput, events, noOp);
      expect(boss.hp).toBe(3 - hit);
    }

    expect(boss.dead).toBe(true);
    expect(events.some((e) => e.type === 'boss_defeat')).toBe(true);
    for (let r = 0; r < GROUND_ROW; r++) {
      expect(lv.grid[r][boss.gateC]).toBe(0);
      expect(lv.grid[r][boss.barC]).toBe(0);
    }
  });

  it('hurts player on side contact instead of damaging boss', () => {
    const lv = buildLevel(2);
    const boss = lv.boss!;
    const state = createGameState(lv, 2, 'none');
    const events: EngineEvent[] = [];

    boss.active = true;
    boss.intro = 0;
    boss.hurtT = 0;

    state.player.x = boss.x - state.player.w + 8;
    state.player.y = boss.y + 30; // side level, not above crown
    state.player.vy = 0;

    stepBoss(state, idleInput, events, noOp);
    expect(boss.hp).toBe(3);
    expect(state.hearts).toBe(2);
    expect(events.some((e) => e.type === 'hurt')).toBe(true);
  });
});
