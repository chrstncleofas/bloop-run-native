// Single source of truth for hero and friend art. Pure TypeScript: the game
// draws these shapes with Skia and the menus serialize them to SVG.
// Art space is 100x100, centred on x=50 with the feet at y=94.
import type { RigPose } from '@/animation/characterState';
import { PLAYABLE_CHARACTERS } from '@/content/characters';

interface Paint {
  fill?: string;
  stroke?: string;
  sw?: number;
}

export type Shape =
  | (Paint & { t: 'e'; cx: number; cy: number; rx: number; ry: number })
  | (Paint & { t: 'p'; d: string });

export const INK = '#152238';

export const IDLE_POSE: RigPose = {
  scaleX: 1, scaleY: 1, bodyTilt: 0, armL: 0, armR: 0, legL: 0, legR: 0, liftL: 0, liftR: 0,
  accessoryLag: 0, blink: false, eyeScale: 1, pupilX: 0.8, pupilY: 0, browTilt: 0, mouth: 'happy',
};

export const RIG_IDS = ['spongebob', 'patrick', 'sandy', 'squidward', 'krabs', 'mr_krabs_npc', 'gary', 'mrs_puff'] as const;
export type RigId = (typeof RIG_IDS)[number];

export function isRigId(id: string): id is RigId {
  return (RIG_IDS as readonly string[]).includes(id);
}

// Whole numbers keep the Skia path cache small while limbs move.
const n = (v: number) => Math.round(v);

const e = (cx: number, cy: number, rx: number, ry: number, fill?: string, stroke?: string, sw = 2.5): Shape => ({
  t: 'e', cx: n(cx), cy: n(cy), rx, ry, fill, stroke, sw,
});
const c = (cx: number, cy: number, r: number, fill?: string, stroke?: string, sw = 2.5) =>
  e(cx, cy, r, r, fill, stroke, sw);
const p = (d: string, fill?: string, stroke?: string, sw = 2.5): Shape => ({ t: 'p', d, fill, stroke, sw });

/** A hose limb with an outline: a thick ink stroke under a thinner coloured one. */
function limb(x0: number, y0: number, x1: number, y1: number, bend: number, color: string): Shape[] {
  const d = `M${n(x0)} ${n(y0)} Q${n((x0 + x1) / 2 + bend)} ${n((y0 + y1) / 2)} ${n(x1)} ${n(y1)}`;
  return [p(d, undefined, INK, 7), p(d, undefined, color, 3.5)];
}

function legs(pose: RigPose, skin: string, shoe: string, hipY: number): Shape[] {
  const out: Shape[] = [];
  for (const [side, swing, lift] of [[-1, pose.legL, pose.liftL], [1, pose.legR, pose.liftR]]) {
    const hip = 50 + side * 10;
    const fx = hip + swing * 2.2;
    const fy = 89 - lift * 9;
    out.push(...limb(hip, hipY, fx, fy, side * 2, skin));
    out.push(e(fx + 3, fy + 1, 10, 6, shoe, INK));
    out.push(p(`M${n(fx - 5)} ${n(fy + 4)} L${n(fx + 11)} ${n(fy + 4)}`, undefined, '#ffffff', 2));
  }
  return out;
}

function arm(side: -1 | 1, swing: number, sx: number, sy: number, skin: string): Shape[] {
  const hx = sx + side * (13 - Math.min(0, swing) * 2);
  const hy = sy + 12 + swing * 20;
  return [...limb(sx, sy, hx, hy, side * 5, skin), c(hx, hy, 5, skin, INK, 2)];
}

function eye(x: number, y: number, r: number, iris: string, pose: RigPose): Shape[] {
  if (pose.blink) {
    return [p(`M${n(x - r)} ${n(y)} Q${n(x)} ${n(y + r * 0.7)} ${n(x + r)} ${n(y)}`, undefined, INK, 3)];
  }
  const er = Math.round(r * pose.eyeScale);
  const px = x + pose.pupilX * 2.2;
  const py = y + pose.pupilY * 2.2;
  return [
    c(x, y, er, '#ffffff', INK, 2.5),
    c(px, py, Math.round(er * 0.55), iris),
    c(px, py, Math.round(er * 0.32), INK),
    c(px + 2, py - 3, 2, '#ffffff'),
  ];
}

function brows(lx: number, rx: number, y: number, tilt: number): Shape[] {
  const t = tilt * 14;
  return [
    p(`M${lx - 7} ${n(y + t)} Q${lx} ${n(y - 3)} ${lx + 6} ${n(y - t)}`, undefined, INK, 3),
    p(`M${rx - 6} ${n(y - t)} Q${rx} ${n(y - 3)} ${rx + 7} ${n(y + t)}`, undefined, INK, 3),
  ];
}

function mouth(x: number, y: number, pose: RigPose): Shape[] {
  switch (pose.mouth) {
    case 'open':
      return [e(x, y + 3, 8, 9, '#7a1f34', INK, 2), e(x, y + 8, 5, 3, '#ff7b8a')];
    case 'o':
      return [e(x, y + 2, 4, 5, '#7a1f34', INK, 2)];
    case 'happy':
      return [
        p(`M${x - 12} ${y - 2} Q${x} ${y + 2} ${x + 12} ${y - 2} Q${x + 9} ${y + 13} ${x} ${y + 13} Q${x - 9} ${y + 13} ${x - 12} ${y - 2} Z`, '#7a1f34', INK, 2),
        e(x, y + 9, 6, 3, '#ff7b8a'),
      ];
    case 'grit':
      return [
        p(`M${x - 9} ${y} L${x + 9} ${y} L${x + 8} ${y + 7} L${x - 8} ${y + 7} Z`, '#ffffff', INK, 2),
        p(`M${x - 3} ${y} L${x - 3} ${y + 7} M${x + 3} ${y} L${x + 3} ${y + 7}`, undefined, INK, 1.5),
      ];
    default:
      return [p(`M${x - 10} ${y} Q${x} ${y + 9} ${x + 10} ${y}`, undefined, INK, 3)];
  }
}

const cheeks = (lx: number, rx: number, y: number): Shape[] => [
  e(lx, y, 5, 3, 'rgba(255,92,122,0.55)'),
  e(rx, y, 5, 3, 'rgba(255,92,122,0.55)'),
];

interface Look {
  body: string;
  dark: string;
  belly: string;
  accent: string;
}

function hero(id: string, look: Look, pose: RigPose, tick: number): Shape[] {
  const { body, dark, belly, accent } = look;
  const lag = pose.accessoryLag;
  const wag = Math.sin(tick * 0.22) * 4;
  const out: Shape[] = [];

  if (id === 'spongebob') {
    // Cheeky octopus: backwards cap, freckles, tongue out, sneakers on two tentacles.
    // Back tentacles curl and wave on their own; the front two walk.
    for (const side of [-1, 1]) {
      const sway = Math.sin(tick * 0.18 + side) * 4;
      const tipX = 50 + side * 33 + sway;
      out.push(...limb(50 + side * 18, 66, tipX, 82, side * 9, dark), c(tipX, 80, 4, dark, INK, 2));
    }
    out.push(...legs(pose, body, accent, 68), ...arm(-1, pose.armL, 25, 55, body));
    out.push(p('M50 14 C73 14 82 31 80 47 C79 56 82 66 74 72 C67 77 62 70 57 74 C52 78 48 78 43 74 C38 70 33 77 26 72 C18 66 21 56 20 47 C18 31 27 14 50 14 Z', body, INK, 3));
    out.push(c(30, 62, 3, belly), c(36, 68, 2, belly), c(70, 68, 2, belly));
    // Cap worn backwards, with the strap showing and a glowing button on top.
    out.push(p('M25 31 C24 6 76 6 75 31 Q50 22 25 31 Z', accent, INK, 3));
    out.push(p(`M28 27 Q10 ${n(24 - lag)} 8 ${n(34 - lag)} Q18 37 30 32 Z`, accent, INK, 2.5));
    out.push(p('M43 25 Q50 17 57 25 Z', body, INK, 2));
    out.push(c(50, 11, 7, 'rgba(255,242,122,0.45)'), c(50, 11, 4, '#fff27a', INK, 2));
    out.push(...eye(40, 41, 11, '#ff9f1c', pose), ...eye(62, 41, 11, '#ff9f1c', pose));
    // One brow up: always planning something.
    out.push(...brows(40, 62, 28, pose.browTilt - 0.15));
    out.push(...cheeks(27, 74, 54), c(27, 50, 1, dark), c(31, 49, 1, dark), c(70, 49, 1, dark), c(74, 50, 1, dark));
    out.push(...mouth(51, 56, pose));
    if (pose.mouth === 'happy' || pose.mouth === 'smile') {
      out.push(p('M55 63 Q58 75 64 71 Q68 66 61 61 Z', '#ff7b8a', INK, 2), p('M59 65 L61 70', undefined, '#d4516a', 1.5));
    }
    out.push(...arm(1, pose.armR, 75, 55, body));
    return out;
  }

  if (id === 'patrick') {
    let spikes = '';
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      const at = (r: number, da: number) => `${n(50 + Math.cos(a + da) * r)} ${n(52 + Math.sin(a + da) * r)}`;
      spikes += `M${at(27, -0.17)} L${at(38, 0)} L${at(27, 0.17)} Z `;
    }
    out.push(...legs(pose, dark, accent, 74), p(spikes, dark, INK, 2), ...arm(-1, pose.armL, 23, 58, body));
    out.push(c(50, 52, 30, body, INK, 3), e(50, 70, 20, 10, belly));
    out.push(p(`M44 24 Q${n(42 - lag)} 8 ${n(54 - lag)} 10 Q50 16 56 23`, dark, INK, 2));
    out.push(...eye(40, 43, 10, '#ff8a1f', pose), ...eye(62, 43, 10, '#ff8a1f', pose));
    out.push(...brows(40, 62, 29, pose.browTilt), ...cheeks(28, 74, 56), ...mouth(51, 59, pose));
    out.push(...arm(1, pose.armR, 77, 58, body));
    return out;
  }

  if (id === 'sandy') {
    out.push(e(33, 57, 23, 27, '#a9713c', INK, 3));
    out.push(p('M20 44 L33 40 L42 52 L36 66 L22 66 L15 55 Z', '#c28a4e', '#6b431d', 2));
    out.push(...legs(pose, dark, '#8a5a2b', 74), ...arm(-1, pose.armL, 34, 62, body));
    out.push(e(54, 68, 19, 17, body, INK, 3), e(56, 70, 11, 12, belly));
    out.push(e(54, 38, 25, 23, body, INK, 3));
    out.push(p(`M30 30 Q54 12 78 30 L77 23 Q54 5 31 23 Z`, accent, INK, 2), p(`M31 26 L${n(18 - lag)} ${n(20 + wag)} L${n(22 - lag)} 32 Z`, accent, INK, 2));
    out.push(...eye(46, 39, 9, '#3f9a3a', pose), ...eye(66, 39, 9, '#3f9a3a', pose));
    out.push(c(46, 39, 12, undefined, '#6b431d', 2), c(66, 39, 12, undefined, '#6b431d', 2), p('M55 39 L57 39', undefined, '#6b431d', 2));
    out.push(...brows(46, 66, 25, pose.browTilt), ...cheeks(36, 74, 50), ...mouth(57, 51, pose));
    out.push(...arm(1, pose.armR, 70, 62, body));
    return out;
  }

  if (id === 'squidward') {
    for (const [x0, dir] of [[42, -1], [60, 1]]) {
      const tip = x0 + dir * 10 - lag;
      out.push(p(`M${x0} 22 L${n(x0 + dir * 7)} 14 L${x0 + dir * 2} 12 L${n(tip)} 5`, undefined, INK, 6));
      out.push(p(`M${x0} 22 L${n(x0 + dir * 7)} 14 L${x0 + dir * 2} 12 L${n(tip)} 5`, undefined, accent, 3));
      out.push(c(tip, 5, 4, accent, INK, 2));
    }
    out.push(...legs(pose, dark, accent, 76), ...arm(-1, pose.armL, 32, 56, body));
    out.push(p('M51 18 C68 18 73 34 72 50 C71 70 66 84 50 84 C34 84 29 70 29 50 C29 34 34 18 51 18 Z', body, INK, 3));
    out.push(p('M54 64 L42 76 L50 76 L45 86 L62 71 L53 71 Z', accent, INK, 2));
    out.push(...eye(43, 38, 9, '#7a3cff', pose), ...eye(61, 37, 11, '#7a3cff', pose));
    out.push(...brows(43, 61, 23, pose.browTilt), ...cheeks(36, 68, 50), ...mouth(52, 52, pose));
    out.push(...arm(1, pose.armR, 70, 56, body));
    return out;
  }

  // krabs: Mr. Krabs with tall eyestalks and claws.
  out.push(p(`M28 56 Q8 ${n(38 + wag)} 10 56 Q8 ${n(76 - wag)} 28 66 Z`, accent, INK));
  out.push(p(`M32 30 Q22 ${n(10 - lag)} 38 16 Q42 ${n(-2 - lag)} 52 14 Q62 ${n(-2 - lag)} 68 16 Q84 ${n(10 - lag)} 70 32 Z`, accent, INK));
  out.push(...legs(pose, dark, '#ff4f93', 76), ...arm(-1, pose.armL, 28, 58, body));
  out.push(e(50, 52, 26, 31, body, INK, 3), e(52, 72, 15, 8, belly));
  out.push(...eye(42, 42, 10, '#d4338a', pose), ...eye(62, 42, 10, '#d4338a', pose));
  if (!pose.blink) {
    out.push(p('M33 35 L27 30 M37 32 L34 26 M67 32 L70 26 M71 35 L77 30', undefined, INK, 2.5));
  }
  out.push(...brows(42, 62, 27, pose.browTilt), ...cheeks(32, 72, 55), ...mouth(52, 59, pose));
  out.push(p('M70 22 L84 14 L84 30 Z M70 22 L56 16 L58 30 Z', '#ff4f93', INK, 2), c(70, 22, 4, '#ff4f93', INK, 2));
  out.push(...arm(1, pose.armR, 73, 60, body));
  return out;
}

function friend(id: 'mr_krabs_npc' | 'gary' | 'mrs_puff', pose: RigPose, tick: number): Shape[] {
  const out: Shape[] = [];
  if (id === 'mr_krabs_npc') {
    for (let k = 0; k < 4; k++) {
      const x = 30 + k * 13;
      const sway = Math.sin(tick * 0.14 + k * 1.6) * 5;
      out.push(...limb(x, 60, x + (k - 1.5) * 7 + sway, 88, -sway, '#e07a5c'));
    }
    out.push(e(50, 46, 29, 27, '#e07a5c', INK, 3));
    out.push(...eye(40, 42, 9, '#8a4a2a', pose), ...eye(60, 42, 9, '#8a4a2a', pose));
    out.push(...mouth(50, 62, pose));
    out.push(p('M50 56 Q38 50 30 60 Q42 62 50 58 Q58 62 70 60 Q62 50 50 56 Z', '#f1f5f9', INK, 2));
    out.push(e(50, 23, 22, 7, '#23395d', INK, 2.5), p('M34 22 Q50 2 66 22 Z', '#23395d', INK, 2.5), c(50, 15, 4, '#ffd24a', INK, 1.5));
    return out;
  }

  if (id === 'gary') {
    const twitch = Math.sin(tick * 0.3) * 4;
    out.push(p(`M56 40 Q70 ${n(8 + twitch)} 92 ${n(16 + twitch)} M50 40 Q56 ${n(4 - twitch)} 74 ${n(6 - twitch)}`, undefined, '#d4513a', 2.5));
    out.push(p('M22 84 L10 94 L28 94 Z', '#ff8a65', INK, 2));
    out.push(e(30, 80, 13, 11, '#ff8a65', INK), e(38, 70, 15, 13, '#ff9b7a', INK), e(52, 56, 24, 21, '#ff9b7a', INK, 3));
    out.push(...eye(48, 50, 9, '#1f8a86', pose), ...eye(68, 50, 9, '#1f8a86', pose));
    out.push(...brows(48, 68, 36, -0.3), ...cheeks(38, 74, 62), ...mouth(60, 64, pose));
    out.push(...limb(44, 72, 40, 90, -4, '#ff8a65'), ...limb(56, 75, 60, 90, 4, '#ff8a65'));
    return out;
  }

  // mrs_puff: round pufferfish teacher with a sailor hat.
  out.push(p('M50 70 C50 92 74 96 74 82 C74 72 60 74 64 83', undefined, INK, 12));
  out.push(p('M50 70 C50 92 74 96 74 82 C74 72 60 74 64 83', undefined, '#ffc94d', 7));
  out.push(p(`M36 46 Q18 ${n(46 + Math.sin(tick * 0.25) * 5)} 22 58 Q28 68 38 62 Z`, '#ff7ab8', INK, 2));
  out.push(e(48, 58, 17, 21, '#ffc94d', INK, 3), e(52, 62, 9, 13, '#ffe9ad'));
  out.push(p('M62 36 L86 40 Q90 46 84 49 L60 48 Z', '#ffc94d', INK, 2.5));
  out.push(c(50, 34, 20, '#ffc94d', INK, 3));
  out.push(...eye(55, 32, 9, '#c2410c', pose), ...cheeks(48, 66, 45));
  out.push(e(48, 18, 25, 6, '#c8a45c', INK, 2.5), p('M32 17 Q34 0 48 1 Q62 0 64 17 Z', '#d9b874', INK, 2.5), p('M33 13 L63 13', undefined, '#7a5a2a', 3));
  return out;
}

export function buildCharacter(id: RigId, pose: RigPose = IDLE_POSE, tick = 0): Shape[] {
  if (id === 'mr_krabs_npc' || id === 'gary' || id === 'mrs_puff') return friend(id, pose, tick);
  const look = PLAYABLE_CHARACTERS.find((ch) => ch.id === id) ?? PLAYABLE_CHARACTERS[0];
  return hero(look.id, look, pose, tick);
}

export function shapesToSvg(shapes: Shape[]): string {
  const body = shapes
    .map((s) => {
      const paint =
        `fill="${s.fill ?? 'none'}"` +
        (s.stroke ? ` stroke="${s.stroke}" stroke-width="${s.sw}" stroke-linecap="round" stroke-linejoin="round"` : '');
      return s.t === 'e'
        ? `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" ${paint}/>`
        : `<path d="${s.d}" ${paint}/>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>`;
}
