import { Skia } from '@shopify/react-native-skia';
import type { SkCanvas, SkPaint, SkPathBuilder } from '@shopify/react-native-skia';
import type { PlayableCharacter } from '@/content/characters';
import type { RigPose } from '@/animation/characterState';

export function drawHeroRig(
  canvas: SkCanvas,
  fill: SkPaint,
  stroke: SkPaint,
  builder: SkPathBuilder,
  ch: PlayableCharacter,
  pose: RigPose,
  tick: number,
  x: number,
  y: number,
  face: -1 | 1,
  height = 30
): void {
  canvas.save();
  canvas.translate(Math.round(x), Math.round(y));
  if (face < 0) canvas.scale(-1, 1);
  canvas.translate(0, height);
  canvas.scale(pose.scaleX, pose.scaleY);
  canvas.rotate((pose.bodyTilt * 180) / Math.PI, 0, 0);
  canvas.translate(0, -height);

  // Shoes / feet
  fill.setColor(Skia.Color('#1f2937'));
  canvas.drawOval(Skia.XYWHRect(-9 + pose.legL, 25, 9, 5), fill);
  canvas.drawOval(Skia.XYWHRect(1 + pose.legR, 25, 9, 5), fill);

  // Arms
  stroke.setColor(Skia.Color(ch.body));
  stroke.setStrokeWidth(2.8);
  canvas.drawLine(-10, 15, -15, 20 + pose.armL * 6, stroke);
  canvas.drawLine(10, 15, 15, 20 + pose.armR * 6, stroke);

  if (ch.feat === 'sponge') {
    // SpongeBob: Square yellow sponge + pores + white shirt + brown pants + red tie
    fill.setColor(Skia.Color(ch.body));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-11, 0, 22, 19), 3, 3), fill);
    fill.setColor(Skia.Color(ch.dark));
    canvas.drawCircle(-7, 4, 1.5, fill);
    canvas.drawCircle(7, 13, 1.6, fill);
    canvas.drawCircle(-6, 14, 1.2, fill);

    // White shirt + brown square pants
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawRect(Skia.XYWHRect(-11, 18, 22, 4), fill);
    fill.setColor(Skia.Color('#7c4a1d'));
    canvas.drawRect(Skia.XYWHRect(-11, 22, 22, 5), fill);
    // Red tie
    fill.setColor(Skia.Color(ch.accent));
    builder.reset();
    builder.moveTo(0, 18);
    builder.lineTo(-2.5, 23);
    builder.lineTo(0, 26);
    builder.lineTo(2.5, 23);
    builder.close();
    canvas.drawPath(builder.build(), fill);
  } else if (ch.feat === 'star') {
    // Patrick: Starfish cone head + green/purple shorts
    fill.setColor(Skia.Color(ch.body));
    builder.reset();
    builder.moveTo(0, -4);
    builder.lineTo(11, 17);
    builder.lineTo(-11, 17);
    builder.close();
    canvas.drawPath(builder.build(), fill);
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-11, 12, 22, 9), 5, 5), fill);
    // Green & purple shorts
    fill.setColor(Skia.Color('#a5d64a'));
    canvas.drawRect(Skia.XYWHRect(-11, 19, 22, 7), fill);
    fill.setColor(Skia.Color('#8e44ad'));
    canvas.drawCircle(-5, 22, 2, fill);
    canvas.drawCircle(5, 23, 2, fill);
  } else if (ch.feat === 'helmet') {
    // Sandy: White diving suit + glass air helmet + pink flower
    fill.setColor(Skia.Color('#f4f7fb'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-10, 14, 20, 13), 5, 5), fill);
    fill.setColor(Skia.Color(ch.body));
    canvas.drawCircle(0, 8, 9, fill);
    // Glass helmet
    fill.setColor(Skia.Color('rgba(180,235,255,0.3)'));
    canvas.drawCircle(0, 8, 12, fill);
    stroke.setColor(Skia.Color('#bfefff'));
    stroke.setStrokeWidth(1.8);
    canvas.drawCircle(0, 8, 12, stroke);
    // Pink flower
    fill.setColor(Skia.Color('#ff7ab8'));
    canvas.drawCircle(-7, -2, 3.5, fill);
  } else if (ch.feat === 'octopus') {
    // Squidward: Turquoise dome head + big nose + brown shirt
    fill.setColor(Skia.Color('#9e6b43'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-9, 15, 18, 12), 4, 4), fill);
    fill.setColor(Skia.Color(ch.body));
    canvas.drawOval(Skia.XYWHRect(-11, -1, 22, 16), fill);
    // Big drooping nose
    fill.setColor(Skia.Color(ch.dark));
    canvas.drawOval(Skia.XYWHRect(1, 8, 6, 8), fill);
  } else {
    // Mr. Krabs: Red shell + blue shirt + tall eye stalks + claws
    fill.setColor(Skia.Color('#8ecae6'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-10, 14, 20, 12), 4, 4), fill);
    fill.setColor(Skia.Color(ch.body));
    canvas.drawOval(Skia.XYWHRect(-11, 3, 22, 14), fill);
    // Big claws
    canvas.drawCircle(-14, 15, 4.5, fill);
    canvas.drawCircle(14, 15, 4.5, fill);
  }

  // Eyes & Pupils
  for (const ex of [-3.5, 4.5]) {
    if (pose.blink) {
      stroke.setColor(Skia.Color('#1f3d33'));
      stroke.setStrokeWidth(1.5);
      canvas.drawLine(ex - 2.5, 7.5, ex + 4.5, 7.5, stroke);
      continue;
    }
    const er = 3.8 * pose.eyeScale;
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(ex + 1, 7, er, fill);
    stroke.setColor(Skia.Color('#1f3d33'));
    stroke.setStrokeWidth(0.8);
    canvas.drawCircle(ex + 1, 7, er, stroke);

    fill.setColor(Skia.Color(ch.feat === 'sponge' ? '#2196f3' : '#14304a'));
    canvas.drawCircle(ex + 1 + pose.pupilX, 7.2 + pose.pupilY, 1.9, fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(ex + 1.5 + pose.pupilX, 6.2 + pose.pupilY, 0.7, fill);
  }

  // Mouth
  if (pose.mouth === 'open' || pose.mouth === 'o') {
    fill.setColor(Skia.Color('#5a1f1f'));
    canvas.drawOval(Skia.XYWHRect(0, 11, 4.5, pose.mouth === 'open' ? 4.5 : 3.2), fill);
  } else if (pose.mouth === 'happy') {
    fill.setColor(Skia.Color('#5a1f1f'));
    canvas.drawOval(Skia.XYWHRect(-0.5, 10.5, 6, 3.8), fill);
    if (ch.feat === 'sponge') {
      fill.setColor(Skia.Color('#ffffff'));
      canvas.drawRect(Skia.XYWHRect(0.5, 10.5, 1.8, 1.8), fill);
      canvas.drawRect(Skia.XYWHRect(3, 10.5, 1.8, 1.8), fill);
    }
  } else {
    stroke.setColor(Skia.Color('#5a1f1f'));
    stroke.setStrokeWidth(1.2);
    canvas.drawLine(0, 12, 5, 12, stroke);
  }

  // Subtle idle wave / follow-through indicator on tick
  if (pose.accessoryLag !== 0 && tick % 2 === 0 && ch.feat === 'sponge') {
    // No-op; keeps tick usage clean
  }

  canvas.restore();
}

export function drawFriendNPC(
  canvas: SkCanvas,
  fill: SkPaint,
  stroke: SkPaint,
  kind: 'mrs_puff' | 'gary' | 'mr_krabs_npc',
  x: number,
  y: number,
  tick: number,
  cheering: boolean
): void {
  const bob = Math.sin(tick * 0.1 + x) * (cheering ? 3.5 : 1.5);
  canvas.save();
  canvas.translate(x, y + bob);

  if (kind === 'mrs_puff') {
    // Mrs. Puff: round pufferfish with sailor hat
    fill.setColor(Skia.Color('#f7d060'));
    canvas.drawCircle(0, -14, 12, fill);
    fill.setColor(Skia.Color('#2563eb'));
    canvas.drawRect(Skia.XYWHRect(-7, -28, 14, 5), fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(-4, -15, 3, fill);
    canvas.drawCircle(4, -15, 3, fill);
    fill.setColor(Skia.Color('#14304a'));
    canvas.drawCircle(-3.5, -15, 1.4, fill);
    canvas.drawCircle(4.5, -15, 1.4, fill);
  } else if (kind === 'gary') {
    // Gary the Snail: pink shell with purple swirl + blue body + eye stalks
    fill.setColor(Skia.Color('#7dd3fc'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-10, -8, 20, 8), 4, 4), fill);
    fill.setColor(Skia.Color('#f472b6'));
    canvas.drawCircle(-2, -14, 8, fill);
    stroke.setColor(Skia.Color('#9d174d'));
    stroke.setStrokeWidth(1.5);
    canvas.drawCircle(-2, -14, 4, stroke);
    stroke.setColor(Skia.Color('#7dd3fc'));
    canvas.drawLine(5, -8, 6, -18, stroke);
    canvas.drawLine(9, -8, 10, -18, stroke);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(6, -18, 2.5, fill);
    canvas.drawCircle(10, -18, 2.5, fill);
    fill.setColor(Skia.Color('#000000'));
    canvas.drawCircle(6.5, -18, 1.2, fill);
    canvas.drawCircle(10.5, -18, 1.2, fill);
  } else {
    // Mr. Krabs NPC
    fill.setColor(Skia.Color('#e5392b'));
    canvas.drawCircle(0, -18, 11, fill);
    fill.setColor(Skia.Color('#8ecae6'));
    canvas.drawRect(Skia.XYWHRect(-9, -10, 18, 10), fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(-4, -22, 3, fill);
    canvas.drawCircle(4, -22, 3, fill);
    fill.setColor(Skia.Color('#000000'));
    canvas.drawCircle(-3.5, -22, 1.4, fill);
    canvas.drawCircle(4.5, -22, 1.4, fill);
  }

  canvas.restore();
}
