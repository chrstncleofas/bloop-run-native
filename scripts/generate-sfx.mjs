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
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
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
    else v = (2 / Math.PI) * Math.asin(Math.sin(phase));
    out[i] = v * amp;
  }
  return out;
}

// Core SFX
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
writeWav('tap.wav', synth(0.06, (_, p) => ({ freq: 520 + p * 340, amp: 0.25 * (1 - p), wave: 'sine' })));

// Character-specific voices: dramatically distinct timbres, rhythms & lengths
// SpongeBob: rapid 1.05s high bubbly staccato laugh ("ba-ha-ha-ha-ha-ha!")
writeWav('jump_spongebob.wav', synth(0.22, (t, p) => ({ freq: 620 + p * 520 + Math.sin(t * 90) * 80, amp: 0.42 * (1 - p * 0.8), wave: 'sine' })));
writeWav('cheer_spongebob.wav', synth(1.05, (t, p) => {
  const burst = Math.pow(Math.max(0, Math.sin(t * Math.PI * 18)), 1.5);
  const pitch = 780 + Math.sin(t * Math.PI * 9) * 260 + p * 180;
  return { freq: pitch, amp: 0.45 * burst * (1 - p * 0.25), wave: 'triangle' };
}));
writeWav('hurt_spongebob.wav', synth(0.32, (t, p) => ({ freq: 520 - p * 280 + Math.sin(t * 60) * 45, amp: 0.42 * (1 - p * 0.8), wave: 'triangle' })));

// Patrick: deep 0.85s goofy low bass chuckle ("duhhh-huh-huh!")
writeWav('jump_patrick.wav', synth(0.24, (t, p) => ({ freq: 145 + p * 185 + Math.sin(t * 28) * 18, amp: 0.5 * (1 - p * 0.8), wave: 'triangle' })));
writeWav('cheer_patrick.wav', synth(0.85, (t, p) => {
  const step = Math.floor(p * 4);
  const notes = [140, 175, 155, 210];
  const pulse = Math.max(0.25, Math.sin(t * Math.PI * 9));
  return { freq: notes[Math.min(3, step)] + Math.sin(t * 18) * 16, amp: 0.48 * pulse * (1 - p * 0.3), wave: 'triangle' };
}));
writeWav('hurt_patrick.wav', synth(0.34, (_, p) => ({ freq: 150 - p * 85, amp: 0.5 * (1 - p * 0.8), wave: 'saw' })));

// Sandy: bright 0.75s country "Yee-haw!" upward slide + whistle
writeWav('jump_sandy.wav', synth(0.20, (_, p) => ({ freq: 480 + p * 640, amp: 0.4 * (1 - p * 0.8), wave: 'triangle' })));
writeWav('cheer_sandy.wav', synth(0.75, (_, p) => {
  const freq = p < 0.35 ? 440 + p * 900 : p < 0.6 ? 784 : 880 + (p - 0.6) * 1200;
  return { freq, amp: 0.42 * (1 - p * 0.35), wave: 'triangle' };
}));
writeWav('hurt_sandy.wav', synth(0.28, (_, p) => ({ freq: 420 - p * 240, amp: 0.42 * (1 - p * 0.8), wave: 'saw' })));

// Squidward: grumpy 0.85s nasal clarinet honk ("meh-meh-mehh")
writeWav('jump_squidward.wav', synth(0.22, (_, p) => ({ freq: 240 + Math.sin(p * Math.PI) * 85, amp: 0.38 * (1 - p * 0.7), wave: 'saw' })));
writeWav('cheer_squidward.wav', synth(0.85, (t, p) => {
  const notes = [330, 294, 262, 247];
  const f = notes[Math.min(3, Math.floor(p * 4))] + Math.sin(t * 28) * 14;
  return { freq: f, amp: 0.36 * (1 - p * 0.3), wave: 'saw' };
}));
writeWav('hurt_squidward.wav', synth(0.32, (_, p) => ({ freq: 195 - p * 95, amp: 0.4 * (1 - p * 0.8), wave: 'saw' })));

// Mr. Krabs: snappy 0.72s claw-clacks + cash-register "cha-ching!" bell
writeWav('jump_krabs.wav', synth(0.18, (_, p) => ({ freq: p < 0.3 ? 210 : 1175, amp: 0.4 * (1 - p * 0.8), wave: 'square' })));
writeWav('cheer_krabs.wav', synth(0.72, (_, p) => {
  const seq = [1046, 1318, 1568, 2093, 2637];
  const f = seq[Math.min(4, Math.floor(p * 5))];
  return { freq: f, amp: 0.38 * (1 - p * 0.35), wave: p > 0.4 ? 'sine' : 'square' };
}));
writeWav('hurt_krabs.wav', synth(0.28, (_, p) => ({ freq: 280 - p * 170, amp: 0.42 * (1 - p * 0.8), wave: 'square' })));

// Upbeat tropical island BGM loop (8 seconds seamless)
function generateBgm() {
  const bpm = 120;
  const stepSec = 60 / bpm / 2; // eighth note = 0.25s
  const steps = 32; // 8.0s seamless loop
  const totalSamples = Math.floor(SAMPLE_RATE * steps * stepSec);
  const out = new Float32Array(totalSamples);

  const melody = [
    523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
    523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25,
    698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 523.25,
    587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 523.25,
  ];
  const bass = [
    130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
    174.61, 0, 220.0, 0, 130.81, 0, 196.0, 0,
    174.61, 0, 220.0, 0, 130.81, 0, 196.0, 0,
    146.83, 0, 196.0, 0, 130.81, 0, 196.0, 0,
  ];

  const stepSamples = Math.floor(SAMPLE_RATE * stepSec);
  for (let s = 0; s < steps; s++) {
    const melF = melody[s];
    const basF = bass[s];
    for (let i = 0; i < stepSamples; i++) {
      const idx = s * stepSamples + i;
      if (idx >= totalSamples) break;
      const localT = i / SAMPLE_RATE;
      const p = i / stepSamples;
      // Plucked ukulele/marimba envelope
      const melEnv = Math.exp(-p * 5.5) * 0.18;
      const melSample =
        (Math.sin(2 * Math.PI * melF * localT) * 0.75 +
          Math.sin(2 * Math.PI * melF * 2 * localT) * 0.25) *
        melEnv;
      const basEnv = basF > 0 ? Math.exp(-p * 3.5) * 0.16 : 0;
      const basSample = basF > 0 ? Math.sin(2 * Math.PI * basF * localT) * basEnv : 0;
      out[idx] = melSample + basSample;
    }
  }
  writeWav('bgm_bikini.wav', out);
}

generateBgm();
console.log('Generated core SFX, 15 character voices, tap.wav, and bgm_bikini.wav in assets/audio');
