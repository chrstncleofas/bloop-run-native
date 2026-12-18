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

  // Arms behind/sides
  stroke.setColor(Skia.Color(ch.body));
  stroke.setStrokeWidth(2.8);
  canvas.drawLine(-10, 15, -15, 20 + pose.armL * 6, stroke);
  canvas.drawLine(10, 15, 15, 20 + pose.armR * 6, stroke);

  if (ch.feat === 'sponge') {
    // Legs + striped socks + glossy black shoes
    stroke.setColor(Skia.Color('#ffe93b'));
    stroke.setStrokeWidth(2);
    canvas.drawLine(-5 + pose.legL * 0.5, 25, -5 + pose.legL, 28, stroke);
    canvas.drawLine(5 + pose.legR * 0.5, 25, 5 + pose.legR, 28, stroke);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawRect(Skia.XYWHRect(-7 + pose.legL, 25, 4, 3), fill);
    canvas.drawRect(Skia.XYWHRect(3 + pose.legR, 25, 4, 3), fill);
    fill.setColor(Skia.Color('#111827'));
    canvas.drawOval(Skia.XYWHRect(-9 + pose.legL, 26.5, 8.5, 4.5), fill);
    canvas.drawOval(Skia.XYWHRect(1 + pose.legR, 26.5, 8.5, 4.5), fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(-6.5 + pose.legL, 28, 1, fill);
    canvas.drawCircle(3.5 + pose.legR, 28, 1, fill);

    // Wavy scalloped sponge body
    fill.setColor(Skia.Color('#ffe93b'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-11, 0, 22, 19), 3, 3), fill);
    // Scallop bumps on edges
    for (const bx of [-8, 0, 8]) {
      canvas.drawCircle(bx, 0.5, 2.8, fill);
    }
    for (const by of [4, 10, 15]) {
      canvas.drawCircle(-11, by, 2.2, fill);
      canvas.drawCircle(11, by, 2.2, fill);
    }
    stroke.setColor(Skia.Color('#c7a70c'));
    stroke.setStrokeWidth(1);
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-11, 0, 22, 19), 3, 3), stroke);

    // Olive sponge pores
    fill.setColor(Skia.Color('#b5b818'));
    canvas.drawCircle(-7.5, 3.5, 1.5, fill);
    canvas.drawCircle(7.5, 13.5, 1.6, fill);
    canvas.drawCircle(-6.5, 14, 1.2, fill);
    canvas.drawCircle(8, 3, 1.1, fill);

    // White shirt + collar flaps + brown square pants + belt loops
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawRect(Skia.XYWHRect(-11, 18, 22, 4), fill);
    fill.setColor(Skia.Color('#7c4a1d'));
    canvas.drawRect(Skia.XYWHRect(-11, 22, 22, 5), fill);
    fill.setColor(Skia.Color('#1f2937'));
    canvas.drawRect(Skia.XYWHRect(-9, 22.5, 3, 1.6), fill);
    canvas.drawRect(Skia.XYWHRect(-2, 22.5, 4, 1.6), fill);
    canvas.drawRect(Skia.XYWHRect(6, 22.5, 3, 1.6), fill);

    // Red tie
    fill.setColor(Skia.Color('#e5392b'));
    builder.reset();
    builder.moveTo(0, 18);
    builder.lineTo(-2.6, 23);
    builder.lineTo(0, 26);
    builder.lineTo(2.6, 23);
    builder.close();
    canvas.drawPath(builder.build(), fill);

    // Eyelashes
    stroke.setColor(Skia.Color('#111827'));
    stroke.setStrokeWidth(1);
    for (const ex of [-3.5, 4.5]) {
      canvas.drawLine(ex - 1, 3, ex - 2, 1, stroke);
      canvas.drawLine(ex + 1, 2.8, ex + 1, 0.5, stroke);
      canvas.drawLine(ex + 3, 3, ex + 4, 1, stroke);
    }
  } else if (ch.feat === 'star') {
    // Patrick feet
    fill.setColor(Skia.Color('#ff8da1'));
    canvas.drawOval(Skia.XYWHRect(-9 + pose.legL, 25, 8, 5), fill);
    canvas.drawOval(Skia.XYWHRect(1 + pose.legR, 25, 8, 5), fill);

    // Starfish cone head + chubby belly
    fill.setColor(Skia.Color('#ff8da1'));
    builder.reset();
    builder.moveTo(0, -5);
    builder.lineTo(11, 16);
    builder.lineTo(-11, 16);
    builder.close();
    canvas.drawPath(builder.build(), fill);
    canvas.drawOval(Skia.XYWHRect(-12, 10, 24, 13), fill);

    // Green shorts with purple flowers
    fill.setColor(Skia.Color('#a5d64a'));
    canvas.drawRect(Skia.XYWHRect(-11, 19, 22, 7.5), fill);
    fill.setColor(Skia.Color('#8e44ad'));
    canvas.drawCircle(-5.5, 22.5, 2.3, fill);
    canvas.drawCircle(5.5, 23.5, 2.3, fill);

    // Thick eyebrows
    stroke.setColor(Skia.Color('#1f2937'));
    stroke.setStrokeWidth(1.6);
    canvas.drawLine(-6, 3.2, -1, 2.5, stroke);
    canvas.drawLine(2, 2.5, 7, 3.2, stroke);
  } else if (ch.feat === 'helmet') {
    // Bushy squirrel tail behind
    fill.setColor(Skia.Color('#a0683c'));
    canvas.drawOval(Skia.XYWHRect(-19, 8 + Math.sin(tick * 0.15) * 1.5, 11, 16), fill);

    // White diving suit + boots
    fill.setColor(Skia.Color('#cbd5e1'));
    canvas.drawOval(Skia.XYWHRect(-9 + pose.legL, 25.5, 8, 4.5), fill);
    canvas.drawOval(Skia.XYWHRect(1 + pose.legR, 25.5, 8, 4.5), fill);
    fill.setColor(Skia.Color('#f4f7fb'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-10, 14, 20, 13), 5, 5), fill);
    // Acorn chest patch
    fill.setColor(Skia.Color('#d97706'));
    canvas.drawCircle(0, 20, 2.6, fill);

    // Squirrel ears + head
    fill.setColor(Skia.Color('#c68b59'));
    canvas.drawOval(Skia.XYWHRect(-8, -3, 4.5, 6), fill);
    canvas.drawOval(Skia.XYWHRect(3.5, -3, 4.5, 6), fill);
    canvas.drawCircle(0, 8, 8.8, fill);
    fill.setColor(Skia.Color('#f3d5b5'));
    canvas.drawOval(Skia.XYWHRect(-5, 8, 10, 7), fill);

    // Glass air-dome helmet + metallic neck ring
    fill.setColor(Skia.Color('rgba(180,235,255,0.28)'));
    canvas.drawCircle(0, 7.5, 12.2, fill);
    stroke.setColor(Skia.Color('#bfefff'));
    stroke.setStrokeWidth(1.8);
    canvas.drawCircle(0, 7.5, 12.2, stroke);
    fill.setColor(Skia.Color('#94a3b8'));
    canvas.drawRect(Skia.XYWHRect(-9, 14.5, 18, 2.5), fill);

    // Pink Texas flower
    fill.setColor(Skia.Color('#ff7ab8'));
    canvas.drawCircle(-7.5, -2.5, 3.6, fill);
    fill.setColor(Skia.Color('#ffe033'));
    canvas.drawCircle(-7.5, -2.5, 1.4, fill);
  } else if (ch.feat === 'octopus') {
    // Squidward tentacle legs
    fill.setColor(Skia.Color('#7fd1c5'));
    for (const lx of [-7, -2, 3, 7]) {
      canvas.drawRRect(
        Skia.RRectXY(Skia.XYWHRect(lx + (lx < 0 ? pose.legL : pose.legR) * 0.5, 24, 3, 6), 1.5, 1.5),
        fill
      );
    }
    // Brown collared shirt
    fill.setColor(Skia.Color('#9e6b43'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-9, 15, 18, 10), 4, 4), fill);
    // Bulbous turquoise head
    fill.setColor(Skia.Color('#7fd1c5'));
    canvas.drawOval(Skia.XYWHRect(-11, -2, 22, 16), fill);
    // Signature drooping nose
    fill.setColor(Skia.Color('#5eb5a8'));
    canvas.drawOval(Skia.XYWHRect(1, 8, 6.5, 8.5), fill);
  } else {
    // Mr. Krabs: Dark blue pants + belt + gold buckle
    fill.setColor(Skia.Color('#1e3a8a'));
    canvas.drawRect(Skia.XYWHRect(-9, 21, 18, 6), fill);
    fill.setColor(Skia.Color('#111827'));
    canvas.drawRect(Skia.XYWHRect(-9, 21, 18, 2), fill);
    fill.setColor(Skia.Color('#ffd24a'));
    canvas.drawRect(Skia.XYWHRect(-2, 20.5, 4, 3), fill);
    // Light blue shirt
    fill.setColor(Skia.Color('#8ecae6'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-10, 14, 20, 8), 3, 3), fill);
    // Red shell + eye stalks + big claws
    fill.setColor(Skia.Color('#e5392b'));
    canvas.drawOval(Skia.XYWHRect(-11, 4, 22, 12), fill);
    canvas.drawRect(Skia.XYWHRect(-5, 0, 3, 6), fill);
    canvas.drawRect(Skia.XYWHRect(3, 0, 3, 6), fill);
    canvas.drawCircle(-15, 16, 5, fill);
    canvas.drawCircle(15, 16, 5, fill);
  }

  // Eyes & Pupils
  const eyeY = ch.feat === 'krabs' ? 2 : 7;
  for (const ex of [-3.5, 4.5]) {
    if (pose.blink) {
      stroke.setColor(Skia.Color('#1f3d33'));
      stroke.setStrokeWidth(1.5);
      canvas.drawLine(ex - 2.5, eyeY, ex + 4.5, eyeY, stroke);
      continue;
    }
    const er = (ch.feat === 'sponge' ? 4.1 : 3.7) * pose.eyeScale;
    fill.setColor(Skia.Color(ch.feat === 'octopus' ? '#fef9c3' : '#ffffff'));
    canvas.drawCircle(ex + 1, eyeY, er, fill);
    stroke.setColor(Skia.Color('#1f3d33'));
    stroke.setStrokeWidth(0.8);
    canvas.drawCircle(ex + 1, eyeY, er, stroke);

    // Half-lidded bored eyelid for Squidward
    if (ch.feat === 'octopus') {
      fill.setColor(Skia.Color('#5eb5a8'));
      canvas.drawRect(Skia.XYWHRect(ex - 3, eyeY - er, er * 2 + 2, er * 0.9), fill);
    }

    const pupilCol =
      ch.feat === 'sponge' ? '#2196f3' : ch.feat === 'octopus' ? '#991b1b' : '#14304a';
    fill.setColor(Skia.Color(pupilCol));
    canvas.drawCircle(ex + 1 + pose.pupilX, eyeY + 0.2 + pose.pupilY, 1.9, fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(ex + 1.5 + pose.pupilX, eyeY - 0.8 + pose.pupilY, 0.7, fill);
  }

  // SpongeBob rosy cheeks
  if (ch.feat === 'sponge') {
    fill.setColor(Skia.Color('rgba(255,105,135,0.65)'));
    canvas.drawCircle(-7, 11.5, 1.8, fill);
    canvas.drawCircle(8, 11.5, 1.8, fill);
  }

  // Mouth + buck teeth
  if (pose.mouth === 'open' || pose.mouth === 'o') {
    fill.setColor(Skia.Color('#5a1f1f'));
    canvas.drawOval(Skia.XYWHRect(0, 11.5, 4.5, pose.mouth === 'open' ? 4.5 : 3.2), fill);
  } else if (pose.mouth === 'happy' || ch.feat === 'sponge') {
    fill.setColor(Skia.Color('#5a1f1f'));
    canvas.drawOval(Skia.XYWHRect(-1, 11, 7, 3.6), fill);
    if (ch.feat === 'sponge') {
      fill.setColor(Skia.Color('#ffffff'));
      canvas.drawRect(Skia.XYWHRect(0.5, 11, 2, 2.2), fill);
      canvas.drawRect(Skia.XYWHRect(3.2, 11, 2, 2.2), fill);
    }
  } else {
    stroke.setColor(Skia.Color('#5a1f1f'));
    stroke.setStrokeWidth(1.2);
    canvas.drawLine(0, 12.5, 5, 12.5, stroke);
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
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawOval(Skia.XYWHRect(-8, -10, 16, 8), fill);
    fill.setColor(Skia.Color('#2563eb'));
    canvas.drawRect(Skia.XYWHRect(-7, -28, 14, 5), fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawRect(Skia.XYWHRect(-7, -25, 14, 1.5), fill);
    fill.setColor(Skia.Color('#ffffff'));
    canvas.drawCircle(-4, -15, 3, fill);
    canvas.drawCircle(4, -15, 3, fill);
    fill.setColor(Skia.Color('#14304a'));
    canvas.drawCircle(-3.5, -15, 1.4, fill);
    canvas.drawCircle(4.5, -15, 1.4, fill);
  } else if (kind === 'gary') {
    // Gary the Snail: pink shell with purple swirl & spots + blue body + eye stalks
    fill.setColor(Skia.Color('#7dd3fc'));
    canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(-10, -8, 20, 8), 4, 4), fill);
    fill.setColor(Skia.Color('#f472b6'));
    canvas.drawCircle(-2, -14, 8, fill);
    stroke.setColor(Skia.Color('#9d174d'));
    stroke.setStrokeWidth(1.5);
    canvas.drawCircle(-2, -14, 4, stroke);
    fill.setColor(Skia.Color('#7e22ce'));
    canvas.drawCircle(-6, -18, 1.5, fill);
    canvas.drawCircle(2, -17, 1.5, fill);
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
