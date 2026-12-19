import { LEVELS } from '@/content/levels';
import { GROUND_ROW, GROUND_Y, ROWS, TILE_SIZE } from '@/content/tuning';
import { createRng } from '@/engine/rng';
import type { LevelData } from '@/engine/types';

export function buildLevel(levelIndex: number): LevelData {
  const cfg = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, levelIndex))];
  const rnd = createRng(cfg.seed);
  const L = cfg.length;

  const grid: Uint8Array[] = [];
  for (let r = 0; r < ROWS; r++) {
    grid.push(new Uint8Array(L));
  }

  const lv: LevelData = {
    cfg,
    length: L,
    grid,
    crabs: [],
    urchins: [],
    jellies: [],
    eels: [],
    pearls: [],
    shells: [],
    water: [],
    checkpoints: [],
    items: [],
    boss: null,
    spawn: { x: 6 * TILE_SIZE, y: GROUND_Y - 30 },
    goalX: (L - 7) * TILE_SIZE,
  };

  const ri = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
  const ground = (a: number, b: number) => {
    for (let c = a; c < Math.min(b, L); c++) {
      for (let r = GROUND_ROW; r < ROWS; r++) {
        grid[r][c] = 1;
      }
    }
  };
  const block = (c: number, r: number, t = 2) => {
    if (c >= 0 && c < L && r >= 0 && r < ROWS) {
      grid[r][c] = t;
    }
  };
  const addPearl = (x: number, y: number) => {
    lv.pearls.push({ x, y, got: false, ph: rnd() * 6 });
  };

  const flat = (x: number, w: number, isCheckpoint = false): number => {
    ground(x, x + w);
    if (isCheckpoint) {
      lv.checkpoints.push({ x: (x + 2) * TILE_SIZE, y: GROUND_Y, on: false });
      lv.items.push({
        x: (x + 4) * TILE_SIZE,
        y: GROUND_Y - 46,
        type: lv.checkpoints.length % 2 === 1 ? 'shield' : 'speed',
        got: false,
      });
      return x + w;
    }

    const mid = x + (w >> 1);
    if (w >= 6 && rnd() < cfg.powerChance) {
      lv.items.push({
        x: (x + 1) * TILE_SIZE + 16,
        y: GROUND_Y - 46,
        type: rnd() < 0.55 ? 'shield' : 'speed',
        got: false,
      });
    }

    const hasUrchin = w >= 6 && rnd() < cfg.urchinChance;
    if (hasUrchin) {
      const uc = x + w - 3;
      lv.urchins.push({ x: uc * TILE_SIZE + 4, y: GROUND_Y - 24, w: 24, h: 24 });
      addPearl(uc * TILE_SIZE - 20, GROUND_Y - 60);
      addPearl(uc * TILE_SIZE + 16, GROUND_Y - 84);
      addPearl(uc * TILE_SIZE + 52, GROUND_Y - 60);
    } else if (w >= 5 && rnd() < cfg.crabChance) {
      const sp = (0.6 + rnd() * 0.5) * cfg.crabSpeed;
      lv.crabs.push({
        x: mid * TILE_SIZE,
        y: GROUND_Y - 26,
        w: 28,
        h: 26,
        vx: rnd() < 0.5 ? sp : -sp,
        minX: x * TILE_SIZE + 4,
        maxX: (x + w) * TILE_SIZE - 4,
        deadSteps: 0,
      });
    }

    if (!hasUrchin && w >= 6 && rnd() < 0.4) {
      const c0 = x + 1;
      const len = ri(2, 3);
      for (let k = 0; k < len; k++) {
        block(c0 + k, 9, 2);
        addPearl((c0 + k) * TILE_SIZE + 16, 9 * TILE_SIZE - 18);
      }
    } else if (!hasUrchin && rnd() < 0.5) {
      for (let k = 0; k < 3; k++) {
        addPearl((x + 1 + k) * TILE_SIZE + 16, GROUND_Y - 34);
      }
    }

    return x + w;
  };

  const gap = (x: number): number => {
    const w = ri(2, 3);
    for (let i = 0; i < w; i++) {
      addPearl(
        (x + i) * TILE_SIZE + 16,
        GROUND_Y - 70 - Math.sin((Math.PI * (i + 0.5)) / w) * 34
      );
    }
    if (rnd() < cfg.jellyChance) {
      lv.jellies.push({
        x: (x + (w >> 1)) * TILE_SIZE + 3,
        y0: GROUND_Y - 120,
        y: GROUND_Y - 120,
        w: 26,
        h: 30,
        amp: 22,
        ph: rnd() * 6,
        spd: 0.05,
      });
    }
    return x + w;
  };

  const stones = (x: number): number => {
    const k = ri(2, 3);
    let c = x + ri(2, 3);
    let row = 10;
    for (let i = 0; i < k; i++) {
      // Wide stones with short gaps: the hero cannot stop, so there must be room to land.
      block(c, row, 2);
      block(c + 1, row, 2);
      block(c + 2, row, 2);
      addPearl(c * TILE_SIZE + 48, row * TILE_SIZE - 22);
      c += 3 + ri(1, 2);
      row = row === 10 ? 9 : 10;
    }
    return c - 1;
  };

  const stairs = (x: number): number => {
    const h = ri(2, 3);
    const hs: number[] = [];
    for (let i = 1; i <= h; i++) hs.push(i);
    hs.push(h);
    for (let i = h - 1; i >= 1; i--) hs.push(i);
    ground(x, x + hs.length * 2);
    hs.forEach((hh, i) => {
      for (let k = 0; k < 2; k++) {
        for (let r = GROUND_ROW - hh; r < GROUND_ROW; r++) {
          block(x + i * 2 + k, r, 2);
        }
      }
    });
    addPearl((x + h * 2) * TILE_SIZE + 32, (GROUND_ROW - h) * TILE_SIZE - 24);
    return x + hs.length * 2;
  };

  const plat = (x: number): number => {
    const w = ri(9, 11);
    ground(x, x + w);
    block(x + 2, 9, 2);
    block(x + 3, 9, 2);
    block(x + 4, 9, 2);
    block(x + 7, 9, 2);
    block(x + 8, 9, 2);
    [2, 3, 4, 7, 8].forEach((k) => addPearl((x + k) * TILE_SIZE + 16, 9 * TILE_SIZE - 18));
    lv.urchins.push({ x: (x + 5) * TILE_SIZE + 4, y: GROUND_Y - 24, w: 24, h: 24 });
    return x + w;
  };

  const water = (x: number): number => {
    const w = ri(16, 22);
    ground(x, x + w);
    lv.water.push({ c0: x, c1: x + w });
    let c = x + 3;
    let up = rnd() < 0.5;
    while (c < x + w - 3) {
      // Low enough to swim over. Nothing hangs from the top: it trapped players who tapped fast.
      const h = ri(2, 3);
      const n = ri(4, 5);
      if (up) {
        for (let k = 0; k < 2; k++) {
          for (let r = GROUND_ROW - h; r < GROUND_ROW; r++) {
            block(c + k, r, 3);
          }
        }
        addPearl(c * TILE_SIZE + 32, (GROUND_ROW - h - 1) * TILE_SIZE + 8);
      } else {
        addPearl(c * TILE_SIZE + 32, (h + 1) * TILE_SIZE + 8);
      }
      for (let i = 2; i < n; i++) {
        addPearl((c + i) * TILE_SIZE + 16, (up ? 6 : 8) * TILE_SIZE + Math.sin(i) * 20);
      }
      if (rnd() < 0.55) {
        lv.jellies.push({
          x: (c + 3) * TILE_SIZE + 3,
          y0: ri(4, 8) * TILE_SIZE,
          y: 0,
          w: 26,
          h: 30,
          amp: 46,
          ph: rnd() * 6,
          spd: 0.035,
        });
      } else if (rnd() < cfg.eelChance) {
        const ex = (c + 3) * TILE_SIZE;
        lv.eels.push({
          x: ex,
          y: ri(4, 8) * TILE_SIZE,
          homeX: ex,
          w: 36,
          h: 16,
          vx: 0,
          dir: -1,
          state: 'idle',
          timer: 0,
        });
      } else if (!up || rnd() < 0.5) {
        lv.urchins.push({ x: (c + 3) * TILE_SIZE + 4, y: GROUND_Y - 24, w: 24, h: 24 });
      }
      c += n;
      up = !up;
    }
    return x + w;
  };

  ground(0, 12);
  let x = 12;
  let cp = 0;
  let wi = 0;
  const cpFractions = [0.34, 0.67];
  const end = cfg.hasBoss ? L - 42 : L - 12;

  while (x < end - 2) {
    const room = end - x;
    if (cp < 2 && x >= cpFractions[cp] * L && room > 10) {
      x = flat(x, 5, true);
      cp++;
      continue;
    }
    if (wi < cfg.waterFractions.length && x >= cfg.waterFractions[wi] * L && room >= 30) {
      wi++;
      x = water(x);
      x = flat(x, ri(3, 4));
      continue;
    }
    if (room < 26) {
      x = flat(x, Math.min(room, 8));
      continue;
    }
    x = flat(x, ri(4, 7));
    const k = cfg.mix[ri(0, cfg.mix.length - 1)];
    x = k === 'gap' ? gap(x) : k === 'stones' ? stones(x) : k === 'stairs' ? stairs(x) : plat(x);
    x = flat(x, ri(3, 4));
  }

  ground(x, L);

  if (cfg.hasBoss) {
    const gateC = L - 26;
    const barC = L - 9;
    lv.boss = {
      gateC,
      barC,
      active: false,
      dead: false,
      hp: 3,
      maxHp: 3,
      x: (L - 16) * TILE_SIZE,
      y: GROUND_Y - 58,
      w: 66,
      h: 58,
      vx: 1.3,
      vy: 0,
      hurtT: 0,
      hopT: 90,
      chargeT: 0,
      intro: 0,
      onGnd: true,
    };
    for (let r = 0; r < GROUND_ROW; r++) {
      block(barC, r, 3);
    }
    lv.checkpoints.push({ x: (L - 38) * TILE_SIZE, y: GROUND_Y, on: false });
    lv.items.push(
      { x: (L - 36) * TILE_SIZE, y: GROUND_Y - 46, type: 'shield', got: false },
      { x: (L - 34) * TILE_SIZE, y: GROUND_Y - 46, type: 'speed', got: false }
    );
    [L - 22, L - 21, L - 13, L - 12].forEach((c) => block(c, 9, 2));
  }

  // Place 3 hidden Glow Shells along elevated/scenic spots
  const shellFractions = [0.24, 0.56, 0.84];
  for (let i = 0; i < shellFractions.length; i++) {
    const col = Math.min(L - 10, Math.max(14, Math.floor(L * shellFractions[i])));
    lv.shells.push({
      x: col * TILE_SIZE + 16,
      y: GROUND_Y - 120 - (i % 2) * 28,
      got: false,
    });
  }

  return lv;
}
