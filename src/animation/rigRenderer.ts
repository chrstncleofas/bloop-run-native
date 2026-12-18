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

  // Accessory behind body (antenna / shell / bolt)
  if (ch.feat === 'antenna') {
    stroke.setColor(Skia.Color(ch.dark));
    stroke.setStrokeWidth(2);
    builder.reset();
    builder.moveTo(1, 4);
    builder.quadTo(3, -4, 6 + pose.accessoryLag * 0.3, -6);
    canvas.drawPath(builder.build(), stroke);

    fill.setColor(Skia.Color('rgba(255,242,122,0.38)'));
    canvas.drawCircle(6 + pose.accessoryLag * 0.3, -6, 6 + Math.sin(tick * 0.15), fill);
    fill.setColor(Skia.Color('#fff27a'));
    canvas.drawCircle(6 + pose.accessoryLag * 0.3, -6, 3, fill);
  } else if (ch.feat === 'shell') {
    fill.setColor(Skia.Color('#8a5a2b'));
    canvas.drawOval(Skia.XYWHRect(-17, 4, 18, 22), fill);
    stroke.setColor(Skia.Color('#5c3a18'));
    stroke.setStrokeWidth(1.5);
    canvas.drawOval(Skia.XYWHRect(-17, 4, 18, 22), stroke);
  } else if (ch.feat === 'bolt') {
    stroke.setColor(Skia.Color(ch.dark));
    stroke.setStrokeWidth(1.6);
    canvas.drawLine(-3, 3, -6, -6, stroke);
    canvas.drawLine(4, 3, 7, -6, stroke);
    fill.setColor(Skia.Color(ch.accent));
    canvas.drawCircle(-6, -7, 2.2, fill);
    canvas.drawCircle(7, -7, 2.2, fill);
  }

  // Boots / feet
  fill.setColor(Skia.Color('#ff9a3c'));
  canvas.drawOval(Skia.XYWHRect(-9 + pose.legL, 24.5, 10, 6), fill);
  canvas.drawOval(Skia.XYWHRect(1 + pose.legR, 24.5, 10, 6), fill);

  // Flowing scarf tail (follow-through)
  const fl = Math.sin(tick * 0.3) * 2 + Math.abs(pose.accessoryLag) * 0.6;
  fill.setColor(Skia.Color(ch.accent));
  builder.reset();
  builder.moveTo(-9, 13);
  builder.lineTo(-18 - fl, 13 + fl * 0.4);
  builder.lineTo(-16 - fl, 18 + fl * 0.4);
  builder.lineTo(-9, 16.5);
  builder.close();
  canvas.drawPath(builder.build(), fill);

  // Arms
  stroke.setColor(Skia.Color(ch.body));
  stroke.setStrokeWidth(3);
  canvas.drawLine(-10, 15, -15, 20 + pose.armL * 6, stroke);
  canvas.drawLine(10, 15, 15, 20 + pose.armR * 6, stroke);

  // Main body + belly + scarf band
  fill.setColor(Skia.Color(ch.body));
  canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-11, 2, 22, 25), 10, 10), fill);
  fill.setColor(Skia.Color(ch.belly));
  canvas.drawOval(Skia.XYWHRect(-5.5, 16.5, 13, 9), fill);
  fill.setColor(Skia.Color(ch.accent));
  canvas.drawRect(Skia.XYWHRect(-10.5, 13, 21, 3.5), fill);

  // Front character features
  if (ch.feat === 'spikes') {
    fill.setColor(Skia.Color(ch.dark));
    for (const k of [-6, 0, 6]) {
      builder.reset();
      builder.moveTo(k - 3, 3);
      builder.lineTo(k + 1, -5);
      builder.lineTo(k + 4, 3);
      builder.close();
      canvas.drawPath(builder.build(), fill);
    }
  } else if (ch.feat === 'crest') {
    fill.setColor(Skia.Color(ch.accent));
    canvas.drawCircle(-5, 2, 4, fill);
    canvas.drawCircle(0, 1, 5, fill);
    canvas.drawCircle(5, 2, 4, fill);
  }

  // Eyes & Pupils
  for (const ex of [-3.5, 5]) {
    if (pose.blink) {
      stroke.setColor(Skia.Color('#1f3d33'));
      stroke.setStrokeWidth(1.5);
      canvas.drawLine(ex - 2.5, 7.5, ex + 4.5, 7.5, stroke);
      continue;
    }
    const er = 4.1 * pose.eyeScale;
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(ex + 1, 7, er, fill);
    stroke.setColor(Skia.Color('#1f3d33'));
    stroke.setStrokeWidth(0.8);
    canvas.drawCircle(ex + 1, 7, er, stroke);

    fill.setColor(Skia.Color('#14304a'));
    canvas.drawCircle(ex + 1 + pose.pupilX, 7.2 + pose.pupilY, 2.0, fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(ex + 1.6 + pose.pupilX, 6.2 + pose.pupilY, 0.8, fill);
  }

  // Mouth
  if (pose.mouth === 'open' || pose.mouth === 'o') {
    fill.setColor(Skia.Color('#5a1f1f'));
    canvas.drawOval(Skia.XYWHRect(0.5, 10, 4.5, pose.mouth === 'open' ? 5 : 3.5), fill);
  } else if (pose.mouth === 'happy') {
    fill.setColor(Skia.Color('#5a1f1f'));
    canvas.drawOval(Skia.XYWHRect(0, 9.5, 6, 4), fill);
  } else {
    stroke.setColor(Skia.Color('#1f5a46'));
    stroke.setStrokeWidth(1.2);
    canvas.drawLine(0.5, 11, 5.5, 11, stroke);
  }

  canvas.restore();
}

export function drawFriendNPC(
  canvas: SkCanvas,
  fill: SkPaint,
  stroke: SkPaint,
  kind: 'coralina' | 'pip' | 'marlo',
  x: number,
  y: number,
  tick: number,
  cheering: boolean
): void {
  const bob = Math.sin(tick * 0.1 + x) * (cheering ? 3.5 : 1.5);
  canvas.save();
  canvas.translate(x, y + bob);

  if (kind === 'coralina') {
    // Seahorse explorer
    fill.setColor(Skia.Color('#ffd06b'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-8, -26, 16, 24), 8, 8), fill);
    fill.setColor(Skia.Color('#ff7ab8'));
    canvas.drawCircle(-9, -16, 4, fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(3, -20, 3, fill);
    fill.setColor(Skia.Color('#14304a'));
    canvas.drawCircle(4, -20, 1.4, fill);
  } else if (kind === 'pip') {
    // Tiny nervous shrimp
    fill.setColor(Skia.Color('#ff9b7a'));
    canvas.drawOval(Skia.XYWHRect(-9, -16, 18, 12), fill);
    stroke.setColor(Skia.Color('#7dffe8'));
    stroke.setStrokeWidth(1.5);
    canvas.drawLine(6, -14, 12, -20 + Math.sin(tick * 0.3) * 2, stroke);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(4, -12, 2.5, fill);
    fill.setColor(Skia.Color('#000000'));
    canvas.drawCircle(4.8, -12, 1.2, fill);
  } else {
    // Marlo the old octopus
    fill.setColor(Skia.Color('#d4745a'));
    canvas.drawCircle(0, -18, 12, fill);
    fill.setColor(Skia.Color('#ffd24a'));
    canvas.drawRect(Skia.XYWHRect(-10, -28, 20, 4), fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(-4, -18, 3, fill);
    canvas.drawCircle(4, -18, 3, fill);
    fill.setColor(Skia.Color('#14304a'));
    canvas.drawCircle(-3.5, -18, 1.4, fill);
    canvas.drawCircle(4.5, -18, 1.4, fill);
  }

  canvas.restore();
}
