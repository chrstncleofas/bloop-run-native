import { Skia } from '@shopify/react-native-skia';
import type { SkCanvas, SkPicture } from '@shopify/react-native-skia';
import { getCharacterById } from '@/content/characters';
import { GROUND_ROW, GROUND_Y, ROWS, TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH } from '@/content/tuning';
import type { GameState } from '@/engine/types';
import { getSkiaPalette } from '@/render/skiaPalette';

function hashTile(a: number, b: number): number {
  return ((a * 73856093) ^ (b * 19349663)) >>> 0;
}

export function renderGamePicture(
  state: GameState,
  characterId: string,
  reduceMotion: boolean
): SkPicture {
  const recorder = Skia.PictureRecorder();
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT));
  drawFrame(canvas, state, characterId, reduceMotion);
  return recorder.finishRecordingAsPicture();
}

function drawFrame(
  canvas: SkCanvas,
  state: GameState,
  characterId: string,
  reduceMotion: boolean
): void {
  const { fill, stroke, builder } = getSkiaPalette();
  const cx = Math.round(state.camX);
  const tick = state.tick;

  canvas.save();
  if (!reduceMotion && state.shake > 0.5) {
    const sx = (Math.random() - 0.5) * state.shake;
    const sy = (Math.random() - 0.5) * state.shake;
    canvas.translate(sx, sy);
  }

  // Ocean backdrop
  fill.setColor(Skia.Color('#0c5488'));
  canvas.drawRect(Skia.XYWHRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT), fill);

  fill.setColor(Skia.Color('#1a85ba'));
  canvas.drawRect(Skia.XYWHRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT * 0.45), fill);

  // Far parallax hills
  fill.setColor(Skia.Color('#094570'));
  builder.reset();
  builder.moveTo(0, VIEW_HEIGHT);
  for (let x = 0; x <= VIEW_WIDTH; x += 40) {
    const hy = 296 + Math.sin((x + cx * 0.35) * 0.014) * 26;
    builder.lineTo(x, hy);
  }
  builder.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
  builder.close();
  canvas.drawPath(builder.build(), fill);

  // Visible tiles only
  const c0 = Math.max(0, Math.floor(cx / TILE_SIZE));
  const c1 = Math.min(state.level.length - 1, Math.floor((cx + VIEW_WIDTH) / TILE_SIZE) + 1);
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
        stroke.setColor(Skia.Color('#c4553a'));
        stroke.setStrokeWidth(2);
        canvas.drawRect(Skia.XYWHRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2), stroke);
        if (openTop) {
          fill.setColor(Skia.Color('#ffb199'));
          canvas.drawRect(Skia.XYWHRect(x + 2, y + 2, TILE_SIZE - 4, 4), fill);
        }
      } else {
        fill.setColor(Skia.Color('#6d7a8c'));
        canvas.drawRect(Skia.XYWHRect(x, y, TILE_SIZE + 1, TILE_SIZE + 1), fill);
        fill.setColor(Skia.Color('#4f5b6c'));
        canvas.drawRect(Skia.XYWHRect(x, y + TILE_SIZE - 5, TILE_SIZE + 1, 5), fill);
      }
    }
  }

  // Water zones
  for (let i = 0; i < state.level.water.length; i++) {
    const z = state.level.water[i];
    const x = z.c0 * TILE_SIZE - cx;
    const w = (z.c1 - z.c0) * TILE_SIZE;
    if (x > VIEW_WIDTH || x + w < 0) continue;
    fill.setColor(Skia.Color('rgba(30,120,235,0.28)'));
    canvas.drawRect(Skia.XYWHRect(x, 0, w, GROUND_Y), fill);
  }

  // Pearls
  for (let i = 0; i < state.level.pearls.length; i++) {
    const pearl = state.level.pearls[i];
    if (pearl.got) continue;
    const px = pearl.x - cx;
    if (px < -20 || px > VIEW_WIDTH + 20) continue;
    const bob = Math.sin(tick * 0.08 + pearl.ph) * 3;
    fill.setColor(Skia.Color('rgba(255,255,255,0.22)'));
    canvas.drawCircle(px, pearl.y + bob, 13, fill);
    fill.setColor(Skia.Color('#f7e7ff'));
    canvas.drawCircle(px, pearl.y + bob, 8, fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(px - 2.5, pearl.y + bob - 2.5, 2.2, fill);
  }

  // Goal beacon
  const gx = state.level.goalX - cx;
  if (gx > -60 && gx < VIEW_WIDTH + 60) {
    fill.setColor(Skia.Color('#7a8697'));
    canvas.drawRect(Skia.XYWHRect(gx, GROUND_Y - 22, 44, 22), fill);
    fill.setColor(Skia.Color('#ffd24a'));
    canvas.drawCircle(gx + 22, GROUND_Y - 56 + Math.sin(tick * 0.06) * 4, 22, fill);
  }

  // Player (basic Phase 3 shape, upgraded to full rig in Phase 7)
  const p = state.player;
  const ch = getCharacterById(characterId);
  if (!(p.inv > 0 && ((p.inv >> 2) & 1) === 0)) {
    const px = Math.round(p.x - cx + p.w / 2);
    const py = Math.round(p.y);
    canvas.save();
    canvas.translate(px, py);
    if (p.face < 0) canvas.scale(-1, 1);
    canvas.translate(0, p.h);
    canvas.scale(1 + p.sq, 1 - p.sq);
    canvas.translate(0, -p.h);

    fill.setColor(Skia.Color(ch.body));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-11, 2, 22, 25), 10, 10), fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(-2.5, 9, 4, fill);
    canvas.drawCircle(6, 9, 4, fill);
    fill.setColor(Skia.Color('#14304a'));
    canvas.drawCircle(-1.5, 9.2, 2, fill);
    canvas.drawCircle(7, 9.2, 2, fill);
    canvas.restore();
  }

  // Particles
  for (let i = 0; i < state.parts.length; i++) {
    const q = state.parts[i];
    const qx = q.x - cx;
    if (qx < -20 || qx > VIEW_WIDTH + 20) continue;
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
