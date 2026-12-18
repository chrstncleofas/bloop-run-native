/** Backdrop colours per world, shared by the canvas and the letterbox bands around it. */
export interface LevelTheme {
  sky: readonly [string, string, string, string];
  stops: readonly [number, number, number, number];
}

export const LEVEL_THEMES: readonly LevelTheme[] = [
  { sky: ['#28b8e6', '#1073b3', '#1073b3', '#073d6e'], stops: [0, 0.55, 0.55, 1] },
  { sky: ['#137d7e', '#137d7e', '#0c5e66', '#0c5e66'], stops: [0, 0.55, 0.55, 1] },
  { sky: ['#13234d', '#13234d', '#09112b', '#09112b'], stops: [0, 0.55, 0.55, 1] },
];
