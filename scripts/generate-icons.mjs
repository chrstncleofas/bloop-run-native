import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const OUT = path.resolve('assets/images');
fs.mkdirSync(OUT, { recursive: true });

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function encodePng(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc(h * (1 + w * 4));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 4)] = 0;
    rgba.copy(raw, y * (1 + w * 4) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
}

function createCanvas(w, h) {
  const buf = Buffer.alloc(w * h * 4);
  const setPx = (x, y, r, g, b, a = 255) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= w || iy < 0 || iy >= h) return;
    const idx = (iy * w + ix) * 4;
    const alpha = a / 255;
    buf[idx] = Math.round(r * alpha + buf[idx] * (1 - alpha));
    buf[idx + 1] = Math.round(g * alpha + buf[idx + 1] * (1 - alpha));
    buf[idx + 2] = Math.round(b * alpha + buf[idx + 2] * (1 - alpha));
    buf[idx + 3] = Math.min(255, Math.round(a + buf[idx + 3] * (1 - alpha)));
  };
  const fillBg = (fn) => {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const [r, g, b, a] = fn(x / w, y / h);
        const idx = (y * w + x) * 4;
        buf[idx] = r;
        buf[idx + 1] = g;
        buf[idx + 2] = b;
        buf[idx + 3] = a;
      }
    }
  };
  const fillCircle = (cx, cy, rad, r, g, b, a = 255) => {
    const x0 = Math.floor(cx - rad - 1);
    const x1 = Math.ceil(cx + rad + 1);
    const y0 = Math.floor(cy - rad - 1);
    const y1 = Math.ceil(cy + rad + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (Math.hypot(x - cx, y - cy) <= rad) setPx(x, y, r, g, b, a);
      }
    }
  };
  const fillRoundRect = (rx, ry, rw, rh, rad, r, g, b, a = 255) => {
    for (let y = Math.floor(ry); y <= Math.ceil(ry + rh); y++) {
      for (let x = Math.floor(rx); x <= Math.ceil(rx + rw); x++) {
        const dx = Math.max(rx + rad - x, 0, x - (rx + rw - rad));
        const dy = Math.max(ry + rad - y, 0, y - (ry + rh - rad));
        if (Math.hypot(dx, dy) <= rad) setPx(x, y, r, g, b, a);
      }
    }
  };
  const fillLine = (x0, y0, x1, y1, thickness, r, g, b, a = 255) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      fillCircle(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, thickness / 2, r, g, b, a);
    }
  };
  return { buf, fillBg, fillCircle, fillRoundRect, fillLine };
}

function drawSpongeBob(c, size, monochrome = false) {
  const s = size / 1024;
  if (monochrome) {
    c.fillRoundRect(272 * s, 210 * s, 480 * s, 510 * s, 44 * s, 255, 255, 255);
    c.fillLine(272 * s, 500 * s, 170 * s, 570 * s, 36 * s, 255, 255, 255);
    c.fillLine(752 * s, 500 * s, 854 * s, 570 * s, 36 * s, 255, 255, 255);
    c.fillLine(410 * s, 720 * s, 410 * s, 830 * s, 38 * s, 255, 255, 255);
    c.fillLine(614 * s, 720 * s, 614 * s, 830 * s, 38 * s, 255, 255, 255);
    c.fillRoundRect(330 * s, 805 * s, 120 * s, 58 * s, 28 * s, 255, 255, 255);
    c.fillRoundRect(574 * s, 805 * s, 120 * s, 58 * s, 28 * s, 255, 255, 255);
    return;
  }

  // Arms + hands with dark outline
  c.fillLine(280 * s, 495 * s, 180 * s, 565 * s, 42 * s, 17, 24, 39);
  c.fillLine(280 * s, 495 * s, 180 * s, 565 * s, 24 * s, 255, 233, 59);
  c.fillCircle(176 * s, 568 * s, 30 * s, 17, 24, 39);
  c.fillCircle(176 * s, 568 * s, 20 * s, 255, 233, 59);

  c.fillLine(744 * s, 495 * s, 844 * s, 565 * s, 42 * s, 17, 24, 39);
  c.fillLine(744 * s, 495 * s, 844 * s, 565 * s, 24 * s, 255, 233, 59);
  c.fillCircle(848 * s, 568 * s, 30 * s, 17, 24, 39);
  c.fillCircle(848 * s, 568 * s, 20 * s, 255, 233, 59);

  // Legs + socks + shoes
  c.fillLine(410 * s, 705 * s, 410 * s, 820 * s, 44 * s, 17, 24, 39);
  c.fillLine(410 * s, 705 * s, 410 * s, 820 * s, 24 * s, 255, 233, 59);
  c.fillLine(614 * s, 705 * s, 614 * s, 820 * s, 44 * s, 17, 24, 39);
  c.fillLine(614 * s, 705 * s, 614 * s, 820 * s, 24 * s, 255, 233, 59);

  c.fillRoundRect(390 * s, 765 * s, 40 * s, 36 * s, 6 * s, 255, 255, 255);
  c.fillRoundRect(594 * s, 765 * s, 40 * s, 36 * s, 6 * s, 255, 255, 255);

  c.fillRoundRect(320 * s, 796 * s, 130 * s, 64 * s, 30 * s, 17, 24, 39);
  c.fillRoundRect(574 * s, 796 * s, 130 * s, 64 * s, 30 * s, 17, 24, 39);
  c.fillCircle(356 * s, 820 * s, 14 * s, 255, 255, 255);
  c.fillCircle(610 * s, 820 * s, 14 * s, 255, 255, 255);

  // Sponge body outline + wavy yellow sponge
  c.fillRoundRect(256 * s, 200 * s, 512 * s, 526 * s, 46 * s, 17, 24, 39);
  for (const bx of [325, 420, 512, 604, 699]) {
    c.fillCircle(bx * s, 214 * s, 48 * s, 17, 24, 39);
  }
  for (const by of [280, 380, 480]) {
    c.fillCircle(266 * s, by * s, 40 * s, 17, 24, 39);
    c.fillCircle(758 * s, by * s, 40 * s, 17, 24, 39);
  }

  // Yellow body fill
  c.fillRoundRect(274 * s, 218 * s, 476 * s, 490 * s, 36 * s, 255, 233, 59);
  for (const bx of [325, 420, 512, 604, 699]) {
    c.fillCircle(bx * s, 218 * s, 34 * s, 255, 233, 59);
  }
  for (const by of [280, 380, 480]) {
    c.fillCircle(272 * s, by * s, 26 * s, 255, 233, 59);
    c.fillCircle(752 * s, by * s, 26 * s, 255, 233, 59);
  }
  // Right-side cel shade
  c.fillRoundRect(686 * s, 236 * s, 56 * s, 310 * s, 18 * s, 214, 186, 21, 140);

  // Olive sponge pores
  c.fillCircle(335 * s, 285 * s, 24 * s, 181, 184, 24);
  c.fillCircle(685 * s, 315 * s, 20 * s, 181, 184, 24);
  c.fillCircle(328 * s, 495 * s, 18 * s, 181, 184, 24);
  c.fillCircle(676 * s, 485 * s, 22 * s, 181, 184, 24);

  // White shirt + brown square pants + red tie
  c.fillRoundRect(274 * s, 550 * s, 476 * s, 158 * s, 10 * s, 17, 24, 39);
  c.fillRoundRect(274 * s, 560 * s, 476 * s, 64 * s, 4 * s, 255, 255, 255);
  c.fillRoundRect(274 * s, 628 * s, 476 * s, 80 * s, 10 * s, 124, 74, 29);
  // Red tie
  c.fillLine(512 * s, 564 * s, 512 * s, 658 * s, 46 * s, 17, 24, 39);
  c.fillLine(512 * s, 568 * s, 512 * s, 654 * s, 30 * s, 229, 57, 43);
  c.fillCircle(512 * s, 652 * s, 22 * s, 229, 57, 43);

  // Eyelashes
  for (const ex of [375, 422, 468, 556, 602, 649]) {
    c.fillLine(ex * s, 295 * s, ex * s, 245 * s, 18 * s, 17, 24, 39);
  }

  // Big eyes
  for (const ex of [422, 602]) {
    c.fillCircle(ex * s, 370 * s, 90 * s, 17, 24, 39);
    c.fillCircle(ex * s, 370 * s, 74 * s, 255, 255, 255);
    c.fillCircle((ex + 10) * s, 372 * s, 38 * s, 33, 150, 243);
    c.fillCircle((ex + 10) * s, 372 * s, 18 * s, 17, 24, 39);
    c.fillCircle((ex + 22) * s, 354 * s, 13 * s, 255, 255, 255);
  }

  // Rosy cheeks
  c.fillCircle(320 * s, 448 * s, 28 * s, 255, 122, 162, 170);
  c.fillCircle(704 * s, 448 * s, 28 * s, 255, 122, 162, 170);

  // Smile + buck teeth
  c.fillRoundRect(410 * s, 480 * s, 204 * s, 36 * s, 18 * s, 17, 24, 39);
  c.fillRoundRect(458 * s, 496 * s, 46 * s, 46 * s, 8 * s, 17, 24, 39);
  c.fillRoundRect(520 * s, 496 * s, 46 * s, 46 * s, 8 * s, 17, 24, 39);
  c.fillRoundRect(465 * s, 500 * s, 32 * s, 36 * s, 4 * s, 255, 255, 255);
  c.fillRoundRect(527 * s, 500 * s, 32 * s, 36 * s, 4 * s, 255, 255, 255);
}

// 1. icon.png (1024x1024)
{
  const c = createCanvas(1024, 1024);
  c.fillBg((_, y) => [
    Math.round(40 * (1 - y) + 6 * y),
    Math.round(184 * (1 - y) + 52 * y),
    Math.round(230 * (1 - y) + 105 * y),
    255,
  ]);
  drawSpongeBob(c, 1024);
  fs.writeFileSync(path.join(OUT, 'icon.png'), encodePng(1024, 1024, c.buf));
}

// 2. android-icon-background.png (1024x1024)
{
  const c = createCanvas(1024, 1024);
  c.fillBg((_, y) => [
    Math.round(40 * (1 - y) + 6 * y),
    Math.round(184 * (1 - y) + 52 * y),
    Math.round(230 * (1 - y) + 105 * y),
    255,
  ]);
  fs.writeFileSync(path.join(OUT, 'android-icon-background.png'), encodePng(1024, 1024, c.buf));
}

// 3. android-icon-foreground.png (1024x1024 transparent)
{
  const c = createCanvas(1024, 1024);
  c.fillBg(() => [0, 0, 0, 0]);
  drawSpongeBob(c, 1024);
  fs.writeFileSync(path.join(OUT, 'android-icon-foreground.png'), encodePng(1024, 1024, c.buf));
}

// 4. android-icon-monochrome.png (1024x1024 white silhouette)
{
  const c = createCanvas(1024, 1024);
  c.fillBg(() => [0, 0, 0, 0]);
  drawSpongeBob(c, 1024, true);
  fs.writeFileSync(path.join(OUT, 'android-icon-monochrome.png'), encodePng(1024, 1024, c.buf));
}

// 5. splash-icon.png (512x512)
{
  const c = createCanvas(512, 512);
  c.fillBg(() => [0, 0, 0, 0]);
  drawSpongeBob(c, 512);
  fs.writeFileSync(path.join(OUT, 'splash-icon.png'), encodePng(512, 512, c.buf));
}

// 6. favicon.png (64x64)
{
  const c = createCanvas(64, 64);
  c.fillBg(() => [16, 115, 179, 255]);
  drawSpongeBob(c, 64);
  fs.writeFileSync(path.join(OUT, 'favicon.png'), encodePng(64, 64, c.buf));
}

console.log('Generated all SpongeBob Run icon and splash PNG assets');
