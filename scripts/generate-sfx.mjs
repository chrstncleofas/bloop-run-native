import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('assets/audio');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SAMPLE_RATE = 22050;

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM
  buffer.writeUInt16LE(1, 20); // Linear PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }

  fs.writeFileSync(path.join(OUT_DIR, filename), buffer);
}

function synth(durationSec, fn) {
  const len = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const progress = i / len;
    const { freq, amp, wave } = fn(t, progress);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    let v = 0;
    if (wave === 'sine') v = Math.sin(phase);
    else if (wave === 'square') v = Math.sin(phase) >= 0 ? 1 : -1;
    else if (wave === 'saw') v = 2 * ((phase / (2 * Math.PI)) % 1) - 1;
    else v = (2 / Math.PI) * Math.asin(Math.sin(phase)); // triangle
    out[i] = v * amp;
  }
  return out;
}

writeWav('jump.wav', synth(0.14, (_, p) => ({ freq: 330 + p * 330, amp: 0.35 * (1 - p), wave: 'square' })));
writeWav('swim.wav', synth(0.12, (_, p) => ({ freq: 480 + p * 220, amp: 0.4 * (1 - p), wave: 'sine' })));
writeWav('coin.wav', synth(0.16, (_, p) => ({ freq: p < 0.45 ? 880 : 1320, amp: 0.35 * (1 - p), wave: 'square' })));
writeWav('stomp.wav', synth(0.13, (_, p) => ({ freq: 270 - p * 160, amp: 0.4 * (1 - p), wave: 'saw' })));
writeWav('hurt.wav', synth(0.24, (_, p) => ({ freq: 290 - p * 200, amp: 0.45 * (1 - p), wave: 'saw' })));
writeWav('die.wav', synth(0.42, (_, p) => ({ freq: 400 - Math.floor(p * 4) * 65, amp: 0.4 * (1 - p * 0.8), wave: 'square' })));
writeWav('checkpoint.wav', synth(0.26, (_, p) => ({ freq: p < 0.4 ? 660 : 990, amp: 0.38 * (1 - p), wave: 'triangle' })));
writeWav('powerup.wav', synth(0.32, (_, p) => ({ freq: [659, 784, 988, 1319][Math.min(3, Math.floor(p * 4))], amp: 0.35 * (1 - p * 0.6), wave: 'square' })));
writeWav('roar.wav', synth(0.48, (t, p) => ({ freq: 115 - p * 55 + Math.sin(t * 45) * 8, amp: 0.45 * (1 - p), wave: 'saw' })));
writeWav('win.wav', synth(0.48, (_, p) => ({ freq: [523, 659, 784, 1047][Math.min(3, Math.floor(p * 4))], amp: 0.4 * (1 - p * 0.5), wave: 'square' })));

console.log('Generated 10 original WAV SFX files in assets/audio');
