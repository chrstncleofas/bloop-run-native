import {
  COYOTE_STEPS,
  GLIDE_MAX_FALL,
  GROUND_ROW,
  GROUND_Y,
  JUMP_VELOCITY,
  PERK_JUMP_MULT,
  PERK_SPEED_MULT,
  ROWS,
  RUN_MAX,
  SWIM_MAX_SPEED,
  TILE_SIZE,
} from '@/content/tuning';
import { LEVELS } from '@/content/levels';
import { moveEntityX, moveEntityY } from '@/engine/physics';
import { createPlayer, stepPlayer } from '@/engine/playerStep';
import type { EngineEvent, GameInput, LevelData } from '@/engine/types';

function makeFlatTestLevel(length = 40, waterZones: { c0: number; c1: number }[] = []): LevelData {
  const grid: Uint8Array[] = [];
  for (let r = 0; r < ROWS; r++) {
    grid.push(new Uint8Array(length));
  }
  for (let c = 0; c < length; c++) {
    for (let r = GROUND_ROW; r < ROWS; r++) {
      grid[r][c] = 1;
    }
  }
  return {
    cfg: LEVELS[0],
    length,
    grid,
    crabs: [],
    urchins: [],
    jellies: [],
    eels: [],
    pearls: [],
    shells: [],
    water: waterZones,
    checkpoints: [],
    items: [],
    boss: null,
    spawn: { x: 4 * TILE_SIZE, y: GROUND_Y - 30 },
    goalX: (length - 4) * TILE_SIZE,
  };
}

const noOp = () => {};

describe('Phase 2: Physics, collision, swimming, and perks', () => {
  it('reaches expected jump height and supports variable jump cut', () => {
    const level = makeFlatTestLevel();
    const pFull = createPlayer(level.spawn, 'none');
    const pShort = createPlayer(level.spawn, 'none');
    const events: EngineEvent[] = [];

    // Grounded step first
    const idle: GameInput = { left: false, right: false, jump: false, jumpJustPressed: false };
    stepPlayer(pFull, level, 'none', idle, 1, events, noOp, noOp);
    stepPlayer(pShort, level, 'none', idle, 1, events, noOp, noOp);

    let minYFull = pFull.y;
    let minYShort = pShort.y;

    for (let i = 0; i < 40; i++) {
      stepPlayer(
        pFull,
        level,
        'none',
        { left: false, right: false, jump: true, jumpJustPressed: i === 0 },
        i + 2,
        events,
        noOp,
        noOp
      );
      minYFull = Math.min(minYFull, pFull.y);

      stepPlayer(
        pShort,
        level,
        'none',
        { left: false, right: false, jump: i < 3, jumpJustPressed: i === 0 },
        i + 2,
        events,
        noOp,
        noOp
      );
      minYShort = Math.min(minYShort, pShort.y);
    }

    const fullHeight = level.spawn.y - minYFull;
    const shortHeight = level.spawn.y - minYShort;

    expect(fullHeight).toBeGreaterThan(95);
    expect(fullHeight).toBeLessThan(125);
    // A short press stays high on purpose: tap-to-jump has to clear a 3-tile gap.
    expect(shortHeight).toBeLessThan(fullHeight * 0.85);
    expect(events.some((e) => e.type === 'jump')).toBe(true);
  });

  it('allows jumping within coyote time window and denies after it expires', () => {
    const level = makeFlatTestLevel();
    // Create a gap starting at column 6
    for (let c = 6; c < 12; c++) {
      for (let r = GROUND_ROW; r < ROWS; r++) {
        level.grid[r][c] = 0;
      }
    }

    const pInside = createPlayer({ x: 6 * TILE_SIZE + 2, y: GROUND_Y - 30 }, 'none');
    pInside.onGround = true;
    pInside.coyote = COYOTE_STEPS;

    const events: EngineEvent[] = [];
    // Step 5 frames in air (still within 7 coyote steps)
    for (let i = 0; i < 5; i++) {
      stepPlayer(
        pInside,
        level,
        'none',
        { left: false, right: false, jump: false, jumpJustPressed: false },
        i + 1,
        events,
        noOp,
        noOp
      );
    }
    expect(pInside.coyote).toBeGreaterThan(0);
    stepPlayer(
      pInside,
      level,
      'none',
      { left: false, right: false, jump: true, jumpJustPressed: true },
      6,
      events,
      noOp,
      noOp
    );
    expect(pInside.vy).toBeCloseTo(JUMP_VELOCITY + 0.55, 2);

    // Now test after coyote expires (8 steps in air, no burst)
    const pExpired = createPlayer({ x: 6 * TILE_SIZE + 2, y: GROUND_Y - 30 }, 'none');
    pExpired.onGround = true;
    pExpired.coyote = COYOTE_STEPS;
    pExpired.canBurst = false;
    for (let i = 0; i < COYOTE_STEPS + 1; i++) {
      stepPlayer(
        pExpired,
        level,
        'none',
        { left: false, right: false, jump: false, jumpJustPressed: false },
        i + 1,
        events,
        noOp,
        noOp
      );
    }
    expect(pExpired.coyote).toBe(0);
    const vyBefore = pExpired.vy;
    stepPlayer(
      pExpired,
      level,
      'none',
      { left: false, right: false, jump: true, jumpJustPressed: true },
      10,
      events,
      noOp,
      noOp
    );
    expect(pExpired.vy).toBeGreaterThan(vyBefore);
  });

  it('prevents wall and floor tunneling even at extreme speeds', () => {
    const level = makeFlatTestLevel();
    // Place a 1-tile thick vertical wall at col 10
    for (let r = 0; r < GROUND_ROW; r++) {
      level.grid[r][10] = 2;
    }

    const runner = {
      x: 8 * TILE_SIZE,
      y: GROUND_Y - 30,
      w: 22,
      h: 30,
      vx: 120,
      vy: 0,
      onGround: true,
    };
    moveEntityX(runner, level.grid, level.length);
    expect(runner.x + runner.w).toBeLessThanOrEqual(10 * TILE_SIZE);
    expect(runner.vx).toBe(0);

    const faller = {
      x: 4 * TILE_SIZE,
      y: 2 * TILE_SIZE,
      w: 22,
      h: 30,
      vx: 0,
      vy: 500,
      onGround: false,
    };
    moveEntityY(faller, level.grid, level.length);
    expect(faller.y + faller.h).toBe(GROUND_Y);
    expect(faller.onGround).toBe(true);
    expect(faller.vy).toBe(0);
  });

  it('applies swimming physics inside water zones', () => {
    const level = makeFlatTestLevel(40, [{ c0: 2, c1: 15 }]);
    const p = createPlayer({ x: 4 * TILE_SIZE, y: 6 * TILE_SIZE }, 'none');
    const events: EngineEvent[] = [];

    for (let i = 0; i < 30; i++) {
      stepPlayer(
        p,
        level,
        'none',
        { left: false, right: true, jump: i === 5, jumpJustPressed: i === 5 },
        i + 1,
        events,
        noOp,
        noOp
      );
    }

    expect(p.inWater).toBe(true);
    expect(p.vx).toBeLessThanOrEqual(SWIM_MAX_SPEED);
    expect(events.some((e) => e.type === 'swim')).toBe(true);
  });

  it('applies each character perk distinctively', () => {
    const level = makeFlatTestLevel();
    const events: EngineEvent[] = [];

    // Shelby: starts with shield
    const shelby = createPlayer(level.spawn, 'shield');
    expect(shelby.shield).toBe(true);

    // Puffy: glide caps fall speed
    const puffy = createPlayer({ x: level.spawn.x, y: 4 * TILE_SIZE }, 'glide');
    puffy.vy = 5;
    stepPlayer(
      puffy,
      level,
      'glide',
      { left: false, right: false, jump: true, jumpJustPressed: false },
      1,
      events,
      noOp,
      noOp
    );
    expect(puffy.vy).toBe(GLIDE_MAX_FALL);
    expect(puffy.gliding).toBe(true);

    // Zippy: +20% top speed
    const zippy = createPlayer(level.spawn, 'speed');
    zippy.onGround = true;
    for (let i = 0; i < 30; i++) {
      stepPlayer(
        zippy,
        level,
        'speed',
        { left: false, right: true, jump: false, jumpJustPressed: false },
        i + 1,
        events,
        noOp,
        noOp
      );
    }
    expect(zippy.vx).toBeGreaterThan(RUN_MAX);
    expect(zippy.vx).toBeCloseTo(RUN_MAX * PERK_SPEED_MULT, 2);

    // Gilda: +15% jump velocity
    const gilda = createPlayer(level.spawn, 'jump');
    gilda.onGround = true;
    gilda.coyote = COYOTE_STEPS;
    stepPlayer(
      gilda,
      level,
      'jump',
      { left: false, right: false, jump: true, jumpJustPressed: true },
      1,
      events,
      noOp,
      noOp
    );
    expect(gilda.vy).toBeCloseTo(JUMP_VELOCITY * PERK_JUMP_MULT + 0.55, 2);
  });
});
