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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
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
        const d = Math.hypot(x - cx, y - cy);
        if (d <= rad) setPx(x, y, r, g, b, a);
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
  return { buf, fillBg, fillCircle, fillRoundRect };
}

function drawBloop(c, size, monochrome = false) {
  const s = size / 1024;
  // Antenna glow & bulb
  c.fillCircle(560 * s, 210 * s, 56 * s, monochrome ? 255 : 255, monochrome ? 255 : 242, monochrome ? 255 : 122, monochrome ? 255 : 110);
  c.fillCircle(560 * s, 210 * s, 28 * s, monochrome ? 255 : 255, monochrome ? 255 : 242, monochrome ? 255 : 122, 255);
  // Antenna stalk
  c.fillRoundRect(500 * s, 225 * s, 22 * s, 110 * s, 10 * s, monochrome ? 255 : 63, monochrome ? 255 : 185, monochrome ? 255 : 138);
  // Body
  c.fillRoundRect(292 * s, 310 * s, 440 * s, 460 * s, 180 * s, monochrome ? 255 : 111, monochrome ? 255 : 227, monochrome ? 255 : 176);
  if (!monochrome) {
    // Belly
    c.fillRoundRect(370 * s, 560 * s, 284 * s, 150 * s, 75 * s, 201, 247, 227);
    // Scarf
    c.fillRoundRect(302 * s, 520 * s, 420 * s, 56 * s, 18 * s, 232, 67, 79);
    // Eyes
    c.fillCircle(440 * s, 440 * s, 58 * s, 255, 255, 255);
    c.fillCircle(595 * s, 440 * s, 58 * s, 255, 255, 255);
    c.fillCircle(456 * s, 442 * s, 28 * s, 20, 48, 74);
    c.fillCircle(611 * s, 442 * s, 28 * s, 20, 48, 74);
    c.fillCircle(466 * s, 428 * s, 10 * s, 255, 255, 255);
    c.fillCircle(621 * s, 428 * s, 10 * s, 255, 255, 255);
  }
}

// 1. icon.png (1024x1024)
{
  const c = createCanvas(1024, 1024);
  c.fillBg((_, y) => [
    Math.round(47 * (1 - y) + 6 * y),
    Math.round(184 * (1 - y) + 40 * y),
    Math.round(230 * (1 - y) + 74 * y),
    255,
  ]);
  drawBloop(c, 1024);
  fs.writeFileSync(path.join(OUT, 'icon.png'), encodePng(1024, 1024, c.buf));
}

// 2. android-icon-background.png (1024x1024)
{
  const c = createCanvas(1024, 1024);
  c.fillBg((_, y) => [
    Math.round(35 * (1 - y) + 6 * y),
    Math.round(150 * (1 - y) + 40 * y),
    Math.round(210 * (1 - y) + 74 * y),
    255,
  ]);
  fs.writeFileSync(path.join(OUT, 'android-icon-background.png'), encodePng(1024, 1024, c.buf));
}

// 3. android-icon-foreground.png (1024x1024 transparent)
{
  const c = createCanvas(1024, 1024);
  c.fillBg(() => [0, 0, 0, 0]);
  drawBloop(c, 1024);
  fs.writeFileSync(path.join(OUT, 'android-icon-foreground.png'), encodePng(1024, 1024, c.buf));
}

// 4. android-icon-monochrome.png (1024x1024 white silhouette)
{
  const c = createCanvas(1024, 1024);
  c.fillBg(() => [0, 0, 0, 0]);
  drawBloop(c, 1024, true);
  fs.writeFileSync(path.join(OUT, 'android-icon-monochrome.png'), encodePng(1024, 1024, c.buf));
}

// 5. splash-icon.png (512x512)
{
  const c = createCanvas(512, 512);
  c.fillBg(() => [0, 0, 0, 0]);
  drawBloop(c, 512);
  fs.writeFileSync(path.join(OUT, 'splash-icon.png'), encodePng(512, 512, c.buf));
}

// 6. favicon.png (64x64)
{
  const c = createCanvas(64, 64);
  c.fillBg(() => [6, 40, 74, 255]);
  drawBloop(c, 64);
  fs.writeFileSync(path.join(OUT, 'favicon.png'), encodePng(64, 64, c.buf));
}

console.log('Generated all Bloop Run icon and splash PNG assets');
