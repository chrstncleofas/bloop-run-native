import { TIME_TARGET_SECONDS } from '@/content/tuning';
import { rateRun, tutorialHint } from '@/engine/goals';

describe('rateRun', () => {
  it('gives all three stars to a fast, clean run with every shell', () => {
    expect(rateRun(0, 3, TIME_TARGET_SECONDS[0], false)).toEqual({
      allShells: true,
      fast: true,
      noDamage: true,
    });
  });

  it('withholds each star on its own', () => {
    expect(rateRun(1, 2, TIME_TARGET_SECONDS[1] + 1, true)).toEqual({
      allShells: false,
      fast: false,
      noDamage: false,
    });
  });
});

describe('tutorialHint', () => {
  it('teaches jump, then bubble jump, and then stays quiet', () => {
    expect(tutorialHint(0, 0)).toContain('HOLD');
    expect(tutorialHint(0, 200)).toContain('JUMP');
    expect(tutorialHint(0, 600)).toContain('BUBBLE');
    expect(tutorialHint(0, 900)).toBeNull();
  });

  it('explains swimming while in water', () => {
    expect(tutorialHint(0, 900, true)).toContain('SINK');
  });

  it('only coaches the first stage', () => {
    expect(tutorialHint(1, 0)).toBeNull();
  });
});
