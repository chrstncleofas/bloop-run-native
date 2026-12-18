export type SegmentKind = 'gap' | 'stones' | 'stairs' | 'plat';

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  length: number;
  seed: number;
  chaseSpeed: number;
  chaseDelay: number;
  crabChance: number;
  urchinChance: number;
  crabSpeed: number;
  jellyChance: number;
  eelChance: number;
  powerChance: number;
  waterFractions: number[];
  mix: SegmentKind[];
  hasBoss: boolean;
}

export const LEVELS: LevelConfig[] = [
  {
    id: 0,
    name: 'Jellyfish Fields',
    subtitle: 'Sunny Bikini Bottom sandbanks and flower clouds',
    length: 130,
    seed: 7,
    chaseSpeed: 0.8,
    chaseDelay: 170,
    crabChance: 0.45,
    urchinChance: 0.25,
    crabSpeed: 1.0,
    jellyChance: 0,
    eelChance: 0,
    powerChance: 0.24,
    waterFractions: [0.55],
    mix: ['gap', 'gap', 'stones', 'stairs', 'plat', 'plat'],
    hasBoss: false,
  },
  {
    id: 1,
    name: 'Kelp Forest Rush',
    subtitle: 'Thick swaying kelp and buzzing jellyfish swarms',
    length: 190,
    seed: 21,
    chaseSpeed: 1.1,
    chaseDelay: 140,
    crabChance: 0.5,
    urchinChance: 0.35,
    crabSpeed: 1.2,
    jellyChance: 0.15,
    eelChance: 0.18,
    powerChance: 0.22,
    waterFractions: [0.3, 0.7],
    mix: ['gap', 'gap', 'stones', 'stones', 'stairs', 'plat'],
    hasBoss: false,
  },
  {
    id: 2,
    name: 'Rock Bottom Run',
    subtitle: 'Deep abyssal trench ending at Robo-Plankton',
    length: 250,
    seed: 99,
    chaseSpeed: 1.4,
    chaseDelay: 120,
    crabChance: 0.55,
    urchinChance: 0.45,
    crabSpeed: 1.4,
    jellyChance: 0.4,
    eelChance: 0.3,
    powerChance: 0.22,
    waterFractions: [0.2, 0.45, 0.75],
    mix: ['gap', 'gap', 'gap', 'stones', 'stones', 'stairs', 'plat'],
    hasBoss: true,
  },
];
