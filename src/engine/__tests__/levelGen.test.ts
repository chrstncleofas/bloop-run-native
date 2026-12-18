import { LEVELS } from '@/content/levels';
import { GROUND_ROW, RUN_MAX, TILE_SIZE } from '@/content/tuning';
import { hurtPlayer } from '@/engine/enemies';
import { buildLevel } from '@/engine/levelGen';
import { createGameState, respawnAtCheckpoint, stepFixed } from '@/engine/step';
import type { EngineEvent, GameInput } from '@/engine/types';

const idleInput: GameInput = { left: false, right: false, jump: false, jumpJustPressed: false };
const noOp = () => {};

describe('Phase 4: Level generator, enemies, chaser, checkpoints, and shield', () => {
  it('generates identical levels for the same seed', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      const a = buildLevel(i);
      const b = buildLevel(i);

      expect(a.length).toBe(b.length);
      expect(a.goalX).toBe(b.goalX);
      expect(a.crabs).toEqual(b.crabs);
      expect(a.urchins).toEqual(b.urchins);
      expect(a.jellies).toEqual(b.jellies);
      expect(a.eels).toEqual(b.eels);
      expect(a.pearls).toEqual(b.pearls);
      expect(a.water).toEqual(b.water);
      for (let r = 0; r < a.grid.length; r++) {
        expect(Array.from(a.grid[r])).toEqual(Array.from(b.grid[r]));
      }
    }
  });

  it('ensures every shipped level is completable with no impassable gap or wall', () => {
    // Bloop jump air time ~ 40 steps at 3.5 px/step => ~140+ px (> 4 tiles)
    const maxJumpGapTiles = Math.floor((RUN_MAX * 40) / TILE_SIZE);
    expect(maxJumpGapTiles).toBeGreaterThanOrEqual(4);

    for (let i = 0; i < LEVELS.length; i++) {
      const lv = buildLevel(i);
      let consecutiveGapCols = 0;

      for (let c = 0; c < lv.length; c++) {
        // Check if column has any solid ground or stepping stone
        let hasFloor = false;
        for (let r = 0; r < lv.grid.length; r++) {
          if (lv.grid[r][c] > 0) {
            hasFloor = true;
            break;
          }
        }
        if (!hasFloor) {
          consecutiveGapCols++;
          expect(consecutiveGapCols).toBeLessThanOrEqual(3);
        } else {
          consecutiveGapCols = 0;
        }

        // Check no full-height wall blocks non-boss-bar columns
        const isBossExitBar = lv.boss && c === lv.boss.barC;
        if (!isBossExitBar) {
          let openRows = 0;
          for (let r = 0; r < GROUND_ROW; r++) {
            if (lv.grid[r][c] === 0) openRows++;
          }
          expect(openRows).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it('makes bubble shield absorb exactly one hit', () => {
    const lv = buildLevel(0);
    const state = createGameState(lv, 0, 'shield');
    const events: EngineEvent[] = [];

    expect(state.player.shield).toBe(true);
    expect(state.hearts).toBe(3);

    // First hit pops shield, hearts stay 3
    hurtPlayer(state, state.player.x + 20, events, noOp);
    expect(state.player.shield).toBe(false);
    expect(state.hearts).toBe(3);
    expect(state.player.inv).toBeGreaterThan(0);

    // Wait out invulnerability
    state.player.inv = 0;

    // Second hit damages hearts
    hurtPlayer(state, state.player.x + 20, events, noOp);
    expect(state.hearts).toBe(2);
    expect(events.some((e) => e.type === 'hurt')).toBe(true);
  });

  it('rubber-bands chaser when far behind and grants grace period on respawn', () => {
    const lv = buildLevel(0);
    const state = createGameState(lv, 0, 'none');
    const events: EngineEvent[] = [];

    state.lvTime = lv.cfg.chaseDelay + 1;
    state.player.x = 1200;
    state.chaser.x = 100; // > 430px behind

    const before = state.chaser.x;
    stepFixed(state, idleInput, events);
    expect(state.chaser.x - before).toBeCloseTo(lv.cfg.chaseSpeed * 2.2, 2);

    // Respawn sets chaser behind checkpoint and gives 60-step grace period
    state.checkpoint = { x: 600, y: lv.spawn.y };
    respawnAtCheckpoint(state);
    expect(state.chaser.x).toBe(600 - 480);
    expect(state.lvTime).toBe(lv.cfg.chaseDelay - 60);
  });
});
