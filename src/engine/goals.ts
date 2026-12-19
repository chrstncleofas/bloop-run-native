import { TIME_TARGET_SECONDS } from '@/content/tuning';

export interface RunGoals {
  allShells: boolean;
  fast: boolean;
  noDamage: boolean;
}

/** The three stars of a cleared stage. The save and the clear screen both read this. */
export function rateRun(
  levelIndex: number,
  shells: number,
  clearSeconds: number,
  tookDamage: boolean
): RunGoals {
  return {
    allShells: shells >= 3,
    fast: clearSeconds <= (TIME_TARGET_SECONDS[levelIndex] ?? 90),
    noDamage: !tookDamage,
  };
}

// Distance walked from spawn, in px, where each Stage 1 lesson gives way to the next.
const JUMP_UNTIL = 420;
const BUBBLE_UNTIL = 800;

/** First-stage coaching, chosen by position so it needs no saved flag. */
export function tutorialHint(levelIndex: number, walked: number, inWater = false): string | null {
  if (levelIndex !== 0) return null;
  if (inWater) return 'HOLD JUMP TO SWIM UP • LET GO TO SINK';
  if (walked < JUMP_UNTIL) return 'PRESS JUMP • HOLD TO GO HIGHER';
  if (walked < BUBBLE_UNTIL) return 'PRESS AGAIN IN MID-AIR FOR A BUBBLE JUMP';
  return null;
}
