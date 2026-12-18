import { resolveHeroAnimState } from '@/animation/characterState';
import { createPlayer } from '@/engine/playerStep';

describe('Phase 7: Animation state machine', () => {
  it('selects the correct animation state for running, falling, swimming, hurt, and win', () => {
    const p = createPlayer({ x: 100, y: 300 }, 'none');
    p.onGround = true;

    // Idle & fidget (> 4s = 240 steps)
    expect(resolveHeroAnimState(p, 'play')).toBe('idle');
    p.idleSteps = 245;
    expect(resolveHeroAnimState(p, 'play')).toBe('fidget');
    p.idleSteps = 0;

    // Running
    p.vx = 2.4;
    expect(resolveHeroAnimState(p, 'play')).toBe('run');

    // Skidding
    p.skidding = true;
    expect(resolveHeroAnimState(p, 'play')).toBe('skid');
    p.skidding = false;

    // Falling & rising
    p.onGround = false;
    p.vy = -4;
    expect(resolveHeroAnimState(p, 'play')).toBe('rise');
    p.vy = 3;
    expect(resolveHeroAnimState(p, 'play')).toBe('fall');

    // Gliding (Puffy)
    p.gliding = true;
    expect(resolveHeroAnimState(p, 'play')).toBe('glide');
    p.gliding = false;

    // Swimming
    p.inWater = true;
    p.vy = -2.5;
    expect(resolveHeroAnimState(p, 'play')).toBe('swim_stroke');
    p.vy = 0.5;
    expect(resolveHeroAnimState(p, 'play')).toBe('swim_drift');
    p.inWater = false;

    // Hurt
    p.hurtFlashT = 10;
    expect(resolveHeroAnimState(p, 'play')).toBe('hurt');
    p.hurtFlashT = 0;

    // Win & defeat
    expect(resolveHeroAnimState(p, 'clear')).toBe('win');
    expect(resolveHeroAnimState(p, 'dying')).toBe('defeat');
  });
});
