import { Skia } from '@shopify/react-native-skia';
import type { SkCanvas, SkPicture } from '@shopify/react-native-skia';
import { computeHeroPose, resolveHeroAnimState } from '@/animation/characterState';
import { drawFriendNPC, drawHeroRig } from '@/animation/rigRenderer';
import { getCharacterById } from '@/content/characters';
import { GROUND_ROW, GROUND_Y, ROWS, TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH } from '@/content/tuning';
import type { GameState } from '@/engine/types';
import { getSkiaPalette } from '@/render/skiaPalette';
import { viewLeft } from '@/render/viewport';

function hashTile(a: number, b: number): number {
  return ((a * 73856093) ^ (b * 19349663)) >>> 0;
}

const AMBIENT_BUBBLES = Array.from({ length: 24 }, (_, i) => ({
  x: (i * 97) % VIEW_WIDTH,
  y: (i * 53) % VIEW_HEIGHT,
  r: 1.5 + (i % 4),
  s: 0.25 + (i % 5) * 0.1,
  f: 0.3 + (i % 4) * 0.12,
}));

export function renderGamePicture(
  state: GameState,
  characterId: string,
  reduceMotion: boolean,
  viewWidth: number
): SkPicture {
  const recorder = Skia.PictureRecorder();
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, viewWidth, VIEW_HEIGHT));
  drawFrame(canvas, state, characterId, reduceMotion, viewWidth);
  return recorder.finishRecordingAsPicture();
}

function drawFrame(
  canvas: SkCanvas,
  state: GameState,
  characterId: string,
  reduceMotion: boolean,
  viewWidth: number
): void {
  const { fill, stroke, oceanPaint, builder } = getSkiaPalette();
  const cx = viewLeft(state.camX, state.level.length * TILE_SIZE, viewWidth);
  const tick = state.tick;

  canvas.save();
  canvas.clipRect(Skia.XYWHRect(0, 0, viewWidth, VIEW_HEIGHT), 1, true);
  if (!reduceMotion && state.shake > 0.5) {
    const sx = (Math.random() - 0.5) * state.shake;
    const sy = (Math.random() - 0.5) * state.shake;
    canvas.translate(sx, sy);
  }

  // Per-world ocean backdrop
  if (state.levelIndex === 0) {
    canvas.drawRect(Skia.XYWHRect(0, 0, viewWidth, VIEW_HEIGHT), oceanPaint);
  } else if (state.levelIndex === 1) {
    fill.setColor(Skia.Color('#0c5e66'));
    canvas.drawRect(Skia.XYWHRect(0, 0, viewWidth, VIEW_HEIGHT), fill);
    fill.setColor(Skia.Color('rgba(27,163,156,0.45)'));
    canvas.drawRect(Skia.XYWHRect(0, 0, viewWidth, VIEW_HEIGHT * 0.55), fill);
  } else {
    fill.setColor(Skia.Color('#09112b'));
    canvas.drawRect(Skia.XYWHRect(0, 0, viewWidth, VIEW_HEIGHT), fill);
    fill.setColor(Skia.Color('rgba(32,58,118,0.45)'));
    canvas.drawRect(Skia.XYWHRect(0, 0, viewWidth, VIEW_HEIGHT * 0.55), fill);
  }

  // Underwater light rays
  fill.setColor(Skia.Color('rgba(255,255,255,0.06)'));
  for (let i = 0; i < 5; i++) {
    const rx = (((i * 230 - cx * 0.15 + tick * 0.15) % (viewWidth + 300)) + (viewWidth + 300)) % (viewWidth + 300) - 150;
    builder.reset();
    builder.moveTo(rx, 0);
    builder.lineTo(rx + 60, 0);
    builder.lineTo(rx - 70, VIEW_HEIGHT);
    builder.lineTo(rx - 150, VIEW_HEIGHT);
    builder.close();
    canvas.drawPath(builder.build(), fill);
  }

  // Soft underwater clouds
  fill.setColor(Skia.Color('rgba(255,255,255,0.2)'));
  for (let i = 0; i < 5; i++) {
    const clx = (((i * 210 - cx * 0.12) % (viewWidth + 160)) + (viewWidth + 160)) % (viewWidth + 160) - 80;
    const cly = 42 + (i % 3) * 30;
    canvas.drawCircle(clx - 14, cly + 4, 10, fill);
    canvas.drawCircle(clx, cly - 2, 14, fill);
    canvas.drawCircle(clx + 14, cly + 4, 10, fill);
  }

  // Far parallax hills
  fill.setColor(Skia.Color('#094570'));
  builder.reset();
  builder.moveTo(0, VIEW_HEIGHT);
  for (let x = 0; x <= viewWidth; x += 40) {
    const hy = 296 + Math.sin((x + cx * 0.35) * 0.014) * 26;
    builder.lineTo(x, hy);
  }
  builder.lineTo(viewWidth, VIEW_HEIGHT);
  builder.close();
  canvas.drawPath(builder.build(), fill);

  // Ambient rising bubbles
  stroke.setColor(Skia.Color('rgba(255,255,255,0.35)'));
  stroke.setStrokeWidth(1);
  for (let i = 0; i < AMBIENT_BUBBLES.length; i++) {
    const b = AMBIENT_BUBBLES[i];
    const bx = (((b.x - cx * b.f) % viewWidth) + viewWidth) % viewWidth;
    const by = (((b.y - tick * b.s) % VIEW_HEIGHT) + VIEW_HEIGHT) % VIEW_HEIGHT;
    canvas.drawCircle(bx, by, b.r, stroke);
  }

  // Visible tiles only
  const c0 = Math.max(0, Math.floor(cx / TILE_SIZE));
  const c1 = Math.min(state.level.length - 1, Math.floor((cx + viewWidth) / TILE_SIZE) + 1);
  const grid = state.level.grid;

  for (let r = 0; r < ROWS; r++) {
    for (let c = c0; c <= c1; c++) {
      const t = grid[r][c];
      if (t === 0) continue;
      const x = c * TILE_SIZE - cx;
      const y = r * TILE_SIZE;
      const openTop = r === 0 || grid[r - 1][c] === 0;
      const h = hashTile(c, r);

      if (t === 1) {
        fill.setColor(Skia.Color(r > GROUND_ROW ? '#d6b068' : '#e9c77d'));
        canvas.drawRect(Skia.XYWHRect(x, y, TILE_SIZE + 1, TILE_SIZE + 1), fill);
        fill.setColor(Skia.Color('rgba(150,100,40,0.35)'));
        canvas.drawRect(Skia.XYWHRect(x + (h % 20), y + 12 + ((h >> 4) % 12), 4, 3), fill);
        if (openTop) {
          fill.setColor(Skia.Color('#3e9a59'));
          canvas.drawRect(Skia.XYWHRect(x, y, TILE_SIZE + 1, 8), fill);
          fill.setColor(Skia.Color('#5cc478'));
          canvas.drawRect(Skia.XYWHRect(x, y, TILE_SIZE + 1, 3), fill);
        }
      } else if (t === 2) {
        fill.setColor(Skia.Color('#ff8a65'));
        canvas.drawRect(Skia.XYWHRect(x, y, TILE_SIZE + 1, TILE_SIZE + 1), fill);
        fill.setColor(Skia.Color('#c4553a'));
        canvas.drawRect(Skia.XYWHRect(x, y + TILE_SIZE - 4, TILE_SIZE + 1, 4), fill);
        stroke.setColor(Skia.Color('#9a3b24'));
        stroke.setStrokeWidth(1.5);
        canvas.drawRect(Skia.XYWHRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2), stroke);
        if (openTop) {
          fill.setColor(Skia.Color('#ffc4b0'));
          canvas.drawRect(Skia.XYWHRect(x + 2, y + 1, TILE_SIZE - 4, 4), fill);
        }
      } else {
        fill.setColor(Skia.Color('#6d7a8c'));
        canvas.drawRect(Skia.XYWHRect(x, y, TILE_SIZE + 1, TILE_SIZE + 1), fill);
        fill.setColor(Skia.Color('#4f5b6c'));
        canvas.drawRect(Skia.XYWHRect(x, y + TILE_SIZE - 5, TILE_SIZE + 1, 5), fill);
      }
    }
  }

  // Swaying seaweed and reef flowers on exposed ground
  for (let c = c0; c <= c1; c++) {
    if (grid[GROUND_ROW][c] !== 1 || grid[GROUND_ROW - 1][c] !== 0) continue;
    const h = hashTile(c, 99);
    const sx = c * TILE_SIZE - cx + 16;
    if (h % 5 === 0) {
      stroke.setColor(Skia.Color('#2d9e5a'));
      stroke.setStrokeWidth(3);
      for (let k = -1; k <= 1; k++) {
        const sway = Math.sin(tick * 0.06 + c + k) * 5;
        canvas.drawLine(sx + k * 5, GROUND_Y, sx + k * 5 + sway, GROUND_Y - 30, stroke);
      }
    } else if (h % 7 === 0) {
      stroke.setColor(Skia.Color('#2d9e5a'));
      stroke.setStrokeWidth(2);
      canvas.drawLine(sx, GROUND_Y, sx, GROUND_Y - 14, stroke);
      fill.setColor(Skia.Color(h % 2 === 0 ? '#ff7ab8' : '#ffffff'));
      canvas.drawCircle(sx, GROUND_Y - 16, 4.5, fill);
      fill.setColor(Skia.Color('#ffd24a'));
      canvas.drawCircle(sx, GROUND_Y - 16, 2, fill);
    }
  }

  // Water zones with bright surface crest & side borders
  for (let i = 0; i < state.level.water.length; i++) {
    const z = state.level.water[i];
    const x = z.c0 * TILE_SIZE - cx;
    const w = (z.c1 - z.c0) * TILE_SIZE;
    if (x > viewWidth || x + w < 0) continue;
    fill.setColor(Skia.Color('rgba(24,155,245,0.32)'));
    canvas.drawRect(Skia.XYWHRect(x, 16, w, GROUND_Y - 16), fill);
    stroke.setColor(Skia.Color('rgba(140,235,255,0.65)'));
    stroke.setStrokeWidth(2.5);
    canvas.drawLine(x, 16, x, GROUND_Y, stroke);
    canvas.drawLine(x + w, 16, x + w, GROUND_Y, stroke);
    stroke.setColor(Skia.Color('#9ef0ff'));
    stroke.setStrokeWidth(3);
    builder.reset();
    for (let k = 0; k <= w; k += 24) {
      const wy = 16 + Math.sin(k * 0.05 + tick * 0.07) * 4;
      if (k === 0) builder.moveTo(x + k, wy);
      else builder.lineTo(x + k, wy);
    }
    canvas.drawPath(builder.build(), stroke);
  }

  // SpongeBob's Pineapple House near spawn
  const houseX = 2.2 * TILE_SIZE - cx;
  if (houseX > -120 && houseX < viewWidth + 40) {
    fill.setColor(Skia.Color('#2e9e49'));
    for (const dx of [-18, 0, 18]) {
      builder.reset();
      builder.moveTo(houseX + 36, GROUND_Y - 96);
      builder.lineTo(houseX + 36 + dx, GROUND_Y - 134);
      builder.lineTo(houseX + 44, GROUND_Y - 96);
      builder.close();
      canvas.drawPath(builder.build(), fill);
    }
    fill.setColor(Skia.Color('#f59e0b'));
    canvas.drawOval(Skia.XYWHRect(houseX + 8, GROUND_Y - 102, 58, 102), fill);
    stroke.setColor(Skia.Color('#b45309'));
    stroke.setStrokeWidth(1.4);
    for (let d = -20; d <= 20; d += 14) {
      canvas.drawLine(houseX + 18, GROUND_Y - 78 + d, houseX + 56, GROUND_Y - 50 + d, stroke);
      canvas.drawLine(houseX + 56, GROUND_Y - 78 + d, houseX + 18, GROUND_Y - 50 + d, stroke);
    }
    fill.setColor(Skia.Color('#64748b'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(houseX + 26, GROUND_Y - 38, 22, 38), 11, 11), fill);
    fill.setColor(Skia.Color('#7dd3fc'));
    canvas.drawCircle(houseX + 46, GROUND_Y - 62, 7, fill);
  }

  // Checkpoints + Gary cheering NPC
  for (let i = 0; i < state.level.checkpoints.length; i++) {
    const cp = state.level.checkpoints[i];
    const x = cp.x - cx;
    if (x < -40 || x > viewWidth + 40) continue;
    fill.setColor(Skia.Color('#c9d6e3'));
    canvas.drawRect(Skia.XYWHRect(x - 2, cp.y - 72, 4, 72), fill);
    fill.setColor(Skia.Color(cp.on ? '#4cd964' : '#ff5a3c'));
    builder.reset();
    builder.moveTo(x + 2, cp.y - 72);
    builder.lineTo(x + 34 + Math.sin(tick * 0.12) * 3, cp.y - 62);
    builder.lineTo(x + 2, cp.y - 50);
    builder.close();
    canvas.drawPath(builder.build(), fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(x, cp.y - 74, 4, fill);
    drawFriendNPC(canvas, fill, stroke, 'gary', x - 18, cp.y, tick, cp.on);
  }

  // Mrs. Puff at start and goal
  const startCoralX = 3 * TILE_SIZE - cx;
  if (startCoralX > -40 && startCoralX < viewWidth + 40) {
    drawFriendNPC(canvas, fill, stroke, 'mrs_puff', startCoralX, GROUND_Y, tick, false);
  }

  // Goal: Golden Krabby Patty Shrine
  const gx = state.level.goalX - cx;
  if (gx > -80 && gx < viewWidth + 80) {
    fill.setColor(Skia.Color('#5a687a'));
    canvas.drawRect(Skia.XYWHRect(gx - 4, GROUND_Y - 22, 52, 22), fill);
    fill.setColor(Skia.Color('#8294a8'));
    canvas.drawRect(Skia.XYWHRect(gx + 2, GROUND_Y - 88, 8, 66), fill);
    canvas.drawRect(Skia.XYWHRect(gx + 34, GROUND_Y - 88, 8, 66), fill);
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(gx - 4, GROUND_Y - 98, 52, 14), 6, 6), fill);

    const orbY = GROUND_Y - 56 + Math.sin(tick * 0.06) * 4;
    fill.setColor(Skia.Color('rgba(255,224,100,0.3)'));
    canvas.drawCircle(gx + 22, orbY, 24, fill);
    fill.setColor(Skia.Color('#ffd24a'));
    canvas.drawCircle(gx + 22, orbY, 14, fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(gx + 17, orbY - 5, 4, fill);
    drawFriendNPC(canvas, fill, stroke, 'mrs_puff', gx + 58, GROUND_Y, tick, state.mode === 'clear');
  }

  // Krabby Patties (collectibles)
  for (let i = 0; i < state.level.pearls.length; i++) {
    const pearl = state.level.pearls[i];
    if (pearl.got) continue;
    const px = pearl.x - cx;
    if (px < -20 || px > viewWidth + 20) continue;
    const bob = Math.sin(tick * 0.08 + pearl.ph) * 3;
    const py = pearl.y + bob;
    fill.setColor(Skia.Color('rgba(255,224,100,0.22)'));
    canvas.drawCircle(px, py, 13, fill);
    fill.setColor(Skia.Color('#e6a84c'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(px - 8, py - 7, 16, 6), 4, 4), fill);
    fill.setColor(Skia.Color('#4ade80'));
    canvas.drawRect(Skia.XYWHRect(px - 9, py - 2, 18, 2.5), fill);
    fill.setColor(Skia.Color('#7c3f1d'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(px - 8, py + 0.5, 16, 3.5), 2, 2), fill);
    fill.setColor(Skia.Color('#d99338'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(px - 8, py + 4, 16, 3.5), 2, 2), fill);
  }

  // Hidden Glow Shells
  for (let i = 0; i < state.level.shells.length; i++) {
    const sh = state.level.shells[i];
    if (sh.got) continue;
    const sx = sh.x - cx;
    if (sx < -24 || sx > viewWidth + 24) continue;
    const sy = sh.y + Math.sin(tick * 0.09 + i) * 3.5;
    fill.setColor(Skia.Color('rgba(125,255,232,0.28)'));
    canvas.drawCircle(sx, sy, 16, fill);
    fill.setColor(Skia.Color('#7dffe8'));
    canvas.drawOval(Skia.XYWHRect(sx - 10, sy - 7, 20, 14), fill);
    stroke.setColor(Skia.Color('#0f766e'));
    stroke.setStrokeWidth(1.5);
    canvas.drawOval(Skia.XYWHRect(sx - 10, sy - 7, 20, 14), stroke);
    fill.setColor(Skia.Color('#ffd24a'));
    canvas.drawCircle(sx, sy, 3.5, fill);
  }

  // Power-up items
  for (let i = 0; i < state.level.items.length; i++) {
    const it = state.level.items[i];
    if (it.got) continue;
    const ix = it.x - cx;
    if (ix < -40 || ix > viewWidth + 40) continue;
    const iy = it.y + Math.sin(tick * 0.08 + it.x) * 3;
    fill.setColor(Skia.Color('rgba(255,255,255,0.18)'));
    canvas.drawCircle(ix, iy, 19, fill);
    if (it.type === 'shield') {
      fill.setColor(Skia.Color('rgba(120,220,255,0.48)'));
      canvas.drawCircle(ix, iy, 13, fill);
      stroke.setColor(Skia.Color('#bfefff'));
      stroke.setStrokeWidth(2.5);
      canvas.drawCircle(ix, iy, 13, stroke);
    } else {
      fill.setColor(Skia.Color('#ffb21e'));
      canvas.drawCircle(ix, iy, 13, fill);
      fill.setColor(Skia.Color('#ffffff'));
      builder.reset();
      builder.moveTo(ix + 2, iy - 9);
      builder.lineTo(ix - 6, iy + 2);
      builder.lineTo(ix - 1, iy + 2);
      builder.lineTo(ix - 3, iy + 10);
      builder.lineTo(ix + 6, iy - 2);
      builder.lineTo(ix + 1, iy - 2);
      builder.close();
      canvas.drawPath(builder.build(), fill);
    }
  }

  // Crabs
  for (let i = 0; i < state.level.crabs.length; i++) {
    const c = state.level.crabs[i];
    if (c.deadSteps >= 40) continue;
    const x = c.x - cx;
    if (x < -60 || x > viewWidth + 60) continue;
    canvas.save();
    canvas.translate(x, c.y);
    if (c.deadSteps > 0) {
      canvas.translate(0, 18);
      canvas.scale(1, 0.3);
    }
    const w = Math.sin(tick * 0.3 + c.x) * 2;
    fill.setColor(Skia.Color('#e5392b'));
    canvas.drawOval(Skia.XYWHRect(0, 8, 28, 18), fill);
    canvas.drawCircle(-1, 9 - w, 5, fill);
    canvas.drawCircle(29, 9 + w, 5, fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(9, 4, 3.5, fill);
    canvas.drawCircle(19, 4, 3.5, fill);
    fill.setColor(Skia.Color('#000000'));
    canvas.drawCircle(c.vx > 0 ? 10 : 8, 4, 1.6, fill);
    canvas.drawCircle(c.vx > 0 ? 20 : 18, 4, 1.6, fill);
    canvas.restore();
  }

  // Urchins
  for (let i = 0; i < state.level.urchins.length; i++) {
    const u = state.level.urchins[i];
    const ux = u.x - cx + 12;
    if (ux < -30 || ux > viewWidth + 30) continue;
    const uy = u.y + 12;
    stroke.setColor(Skia.Color('#4a1d7a'));
    stroke.setStrokeWidth(2.5);
    for (let k = 0; k < 12; k++) {
      const a = k * 0.5236;
      canvas.drawLine(ux + Math.cos(a) * 7, uy + Math.sin(a) * 7, ux + Math.cos(a) * 13, uy + Math.sin(a) * 13, stroke);
    }
    fill.setColor(Skia.Color('#8f3fd1'));
    canvas.drawCircle(ux, uy, 9, fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(ux - 3, uy - 2, 2.2, fill);
    canvas.drawCircle(ux + 3, uy - 2, 2.2, fill);
  }

  // Jellyfish
  for (let i = 0; i < state.level.jellies.length; i++) {
    const j = state.level.jellies[i];
    const jx = j.x - cx + 13;
    if (jx < -30 || jx > viewWidth + 30) continue;
    stroke.setColor(Skia.Color('rgba(255,150,210,0.9)'));
    stroke.setStrokeWidth(2.2);
    for (let k = -2; k <= 2; k++) {
      const sway = Math.sin(tick * 0.15 + k) * 3;
      canvas.drawLine(jx + k * 5, j.y + 14, jx + k * 5 + sway, j.y + 30, stroke);
    }
    fill.setColor(Skia.Color('#ff7ab8'));
    canvas.drawOval(Skia.XYWHRect(jx - 14, j.y, 28, 16), fill);
    fill.setColor(Skia.Color('#c0307a'));
    canvas.drawRect(Skia.XYWHRect(jx - 14, j.y + 12, 28, 3), fill);
  }

  // Boss: King Claw
  const b = state.level.boss;
  if (b && !b.dead && (b.active || b.x - cx < viewWidth + 80)) {
    const bx = b.x - cx;
    const flash = b.hurtT > 0 && ((b.hurtT >> 2) & 1) === 0;
    const rage = b.hp === 1;
    const bodyCol = flash ? '#ffffff' : rage ? '#d92218' : '#b3261e';
    const darkCol = flash ? '#dddddd' : '#6e140f';
    const w = Math.sin(tick * 0.3) * 2;
    const face = b.vx > 0 ? 1 : -1;

    canvas.save();
    canvas.translate(bx, b.y);
    canvas.scale(2.36, 2.2);

    fill.setColor(Skia.Color(bodyCol));
    canvas.drawOval(Skia.XYWHRect(0, 8, 28, 18), fill);
    canvas.drawCircle(-1, 7 - w, 6, fill);
    canvas.drawCircle(29, 7 + w, 6, fill);

    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(9, 4, 3.5, fill);
    canvas.drawCircle(19, 4, 3.5, fill);
    fill.setColor(Skia.Color('#000000'));
    canvas.drawCircle(9 + face, 4, 1.8, fill);
    canvas.drawCircle(19 + face, 4, 1.8, fill);

    // Gold crown
    fill.setColor(Skia.Color(darkCol));
    canvas.drawRect(Skia.XYWHRect(6, -1, 16, 2), fill);
    fill.setColor(Skia.Color('#ffd24a'));
    builder.reset();
    builder.moveTo(6, 0);
    builder.lineTo(7, -6);
    builder.lineTo(11, -2);
    builder.lineTo(14, -8);
    builder.lineTo(17, -2);
    builder.lineTo(21, -6);
    builder.lineTo(22, 0);
    builder.close();
    canvas.drawPath(builder.build(), fill);

    canvas.restore();
  }
  for (let i = 0; i < state.level.eels.length; i++) {
    const e = state.level.eels[i];
    const ex = e.x - cx;
    if (ex < -50 || ex > viewWidth + 50) continue;
    const warnFlash = e.state === 'warn' && ((tick >> 2) & 1) === 0;
    fill.setColor(Skia.Color(warnFlash ? '#ffe033' : '#48b89f'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(ex, e.y, e.w, e.h), 8, 8), fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(e.dir > 0 ? ex + e.w - 8 : ex + 8, e.y + 6, 3, fill);
    fill.setColor(Skia.Color('#14304a'));
    canvas.drawCircle(e.dir > 0 ? ex + e.w - 7 : ex + 7, e.y + 6, 1.5, fill);
  }

  // Bubble Burst bouncy bubbles
  for (let i = 0; i < state.burstBubbles.length; i++) {
    const bb = state.burstBubbles[i];
    const bx = bb.x - cx;
    if (bx < -30 || bx > viewWidth + 30) continue;
    const pulse = bb.r + Math.sin(tick * 0.25) * 1.5;
    fill.setColor(Skia.Color('rgba(150,240,255,0.38)'));
    canvas.drawCircle(bx, bb.y, pulse, fill);
    stroke.setColor(Skia.Color('#e0f7ff'));
    stroke.setStrokeWidth(2);
    canvas.drawCircle(bx, bb.y, pulse, stroke);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(bx - 5, bb.y - 5, 3, fill);
  }

  // Deep Rock lantern glow from player's antenna
  if (state.levelIndex === 2) {
    const lx = state.player.x - cx + state.player.w / 2;
    const ly = state.player.y + 4;
    fill.setColor(Skia.Color('rgba(255,240,140,0.14)'));
    canvas.drawCircle(lx, ly, 95, fill);
    fill.setColor(Skia.Color('rgba(255,245,180,0.16)'));
    canvas.drawCircle(lx, ly, 48, fill);
  }

  // Player (Part-based animation rig)
  const p = state.player;
  const ch = getCharacterById(characterId);
  const flickerSkip = !reduceMotion && p.inv > 0 && ((p.inv >> 2) & 1) === 0;
  if (!flickerSkip) {
    const animState = resolveHeroAnimState(p, state.mode);
    const pose = computeHeroPose(animState, p, tick);
    drawHeroRig(
      canvas,
      fill,
      stroke,
      builder,
      ch,
      pose,
      tick,
      p.x - cx + p.w / 2,
      p.y,
      p.face,
      p.h
    );
  }

  // Shield bubble around player
  if (p.shield) {
    const r = 22 + Math.sin(tick * 0.15) * 1.5;
    fill.setColor(Skia.Color('rgba(120,220,255,0.22)'));
    canvas.drawCircle(p.x - cx + p.w / 2, p.y + p.h / 2, r, fill);
    stroke.setColor(Skia.Color('rgba(200,245,255,0.9)'));
    stroke.setStrokeWidth(2);
    canvas.drawCircle(p.x - cx + p.w / 2, p.y + p.h / 2, r, stroke);
  }

  // Alaskan Bull Worm chaser
  const fx = state.chaser.x - cx;
  if (fx >= -60) {
    fill.setColor(Skia.Color('#9d2a6b'));
    builder.reset();
    builder.moveTo(fx - 360, -20);
    for (let y = -20; y <= VIEW_HEIGHT + 20; y += 28) {
      builder.lineTo(fx - 14 + Math.sin(y * 0.08 + tick * 0.1) * 8, y);
    }
    builder.lineTo(fx - 360, VIEW_HEIGHT + 20);
    builder.close();
    canvas.drawPath(builder.build(), fill);

    fill.setColor(Skia.Color('#f4f0e0'));
    for (let y = 0; y < VIEW_HEIGHT; y += 28) {
      builder.reset();
      builder.moveTo(fx - 14, y);
      builder.lineTo(fx + 20 + (y % 56 === 0 ? 8 : 0), y + 14);
      builder.lineTo(fx - 14, y + 28);
      builder.close();
      canvas.drawPath(builder.build(), fill);
    }

    const eyeYs = [90, 190, 300];
    for (let i = 0; i < eyeYs.length; i++) {
      const ey = eyeYs[i];
      const ex = fx - 70 - (i === 1 ? 20 : 0);
      fill.setColor(Skia.Color('#ffe94a'));
      canvas.drawOval(Skia.XYWHRect(ex - 22, ey - 17, 44, 34), fill);
      fill.setColor(Skia.Color('#c00018'));
      canvas.drawCircle(ex + 8, ey + 1, 8, fill);
      fill.setColor(Skia.Color('#000000'));
      canvas.drawCircle(ex + 10, ey + 1, 3.5, fill);
    }
  } else if (state.lvTime > state.level.cfg.chaseDelay) {
    const dist = state.player.x - state.chaser.x;
    if (dist < 360) {
      const ratio = Math.max(0, Math.min(1, (360 - dist) / 360));
      const darkAlpha = (0.18 + ratio * 0.36).toFixed(2);
      const redAlpha = (0.12 + ratio * 0.35 * (0.7 + 0.3 * Math.sin(tick * 0.25))).toFixed(2);
      fill.setColor(Skia.Color(`rgba(12,4,28,${darkAlpha})`));
      canvas.drawRect(Skia.XYWHRect(0, 0, 72, VIEW_HEIGHT), fill);
      canvas.drawRect(Skia.XYWHRect(0, 0, viewWidth, 18), fill);
      canvas.drawRect(Skia.XYWHRect(0, VIEW_HEIGHT - 18, viewWidth, 18), fill);
      fill.setColor(Skia.Color(`rgba(220,20,60,${redAlpha})`));
      canvas.drawRect(Skia.XYWHRect(0, 0, 32, VIEW_HEIGHT), fill);
    }
  }

  // Particles
  for (let i = 0; i < state.parts.length; i++) {
    const q = state.parts[i];
    const qx = q.x - cx;
    if (qx < -20 || qx > viewWidth + 20) continue;
    if (q.kind === 'bubble') {
      stroke.setColor(Skia.Color('#ffffff'));
      stroke.setStrokeWidth(1.2);
      canvas.drawCircle(qx, q.y, q.r, stroke);
    } else {
      fill.setColor(Skia.Color(q.col));
      canvas.drawCircle(qx, q.y, q.r, fill);
    }
  }

  canvas.restore();
}
