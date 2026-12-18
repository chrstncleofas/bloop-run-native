import { ROWS, TILE_SIZE } from '@/content/tuning';
import type { WaterZone } from '@/engine/types';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MovingBox extends Box {
  vx: number;
  vy: number;
  onGround: boolean;
}

export function isSolidTile(grid: Uint8Array[], levelLength: number, col: number, row: number): boolean {
  if (col < 0 || col >= levelLength) return true;
  if (row < 0 || row >= ROWS) return false;
  return grid[row][col] > 0;
}

/**
 * Moves an entity horizontally with sub-stepping so high velocities never tunnel through walls.
 */
export function moveEntityX(e: MovingBox, grid: Uint8Array[], levelLength: number): void {
  const maxStep = TILE_SIZE * 0.5;
  const steps = Math.max(1, Math.ceil(Math.abs(e.vx) / maxStep));
  const stepVx = e.vx / steps;

  for (let s = 0; s < steps; s++) {
    e.x += stepVx;
    const c0 = Math.floor(e.x / TILE_SIZE);
    const c1 = Math.floor((e.x + e.w - 0.01) / TILE_SIZE);
    const r0 = Math.floor(e.y / TILE_SIZE);
    const r1 = Math.floor((e.y + e.h - 0.01) / TILE_SIZE);

    let hit = false;
    for (let r = r0; r <= r1; r++) {
      if (stepVx > 0 && isSolidTile(grid, levelLength, c1, r)) {
        e.x = c1 * TILE_SIZE - e.w;
        e.vx = 0;
        hit = true;
        break;
      }
      if (stepVx < 0 && isSolidTile(grid, levelLength, c0, r)) {
        e.x = (c0 + 1) * TILE_SIZE;
        e.vx = 0;
        hit = true;
        break;
      }
    }
    if (hit) break;
  }
}

/**
 * Moves an entity vertically with sub-stepping so high fall speeds never tunnel through floors.
 */
export function moveEntityY(e: MovingBox, grid: Uint8Array[], levelLength: number): void {
  const maxStep = TILE_SIZE * 0.5;
  const steps = Math.max(1, Math.ceil(Math.abs(e.vy) / maxStep));
  const stepVy = e.vy / steps;
  e.onGround = false;

  for (let s = 0; s < steps; s++) {
    e.y += stepVy;
    const c0 = Math.floor(e.x / TILE_SIZE);
    const c1 = Math.floor((e.x + e.w - 0.01) / TILE_SIZE);
    const r0 = Math.floor(e.y / TILE_SIZE);
    const r1 = Math.floor((e.y + e.h - 0.01) / TILE_SIZE);

    let hit = false;
    for (let c = c0; c <= c1; c++) {
      if (stepVy > 0 && isSolidTile(grid, levelLength, c, r1)) {
        e.y = r1 * TILE_SIZE - e.h;
        e.vy = 0;
        e.onGround = true;
        hit = true;
        break;
      }
      if (stepVy < 0 && isSolidTile(grid, levelLength, c, r0)) {
        e.y = (r0 + 1) * TILE_SIZE;
        e.vy = 0;
        hit = true;
        break;
      }
    }
    if (hit) break;
  }
}

export function rectsOverlap(a: Box, b: Box, pad = 0): boolean {
  return (
    a.x + pad < b.x + b.w &&
    a.x + a.w - pad > b.x &&
    a.y + pad < b.y + b.h &&
    a.y + a.h - pad > b.y
  );
}

export function isInWaterX(waterZones: WaterZone[], x: number): boolean {
  for (let i = 0; i < waterZones.length; i++) {
    const z = waterZones[i];
    if (x >= z.c0 * TILE_SIZE && x < z.c1 * TILE_SIZE) {
      return true;
    }
  }
  return false;
}
