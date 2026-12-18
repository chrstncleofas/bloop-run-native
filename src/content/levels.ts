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
    chaseSpeed: 0.7,
    chaseDelay: 260,
    crabChance: 0.45,
    urchinChance: 0.15,
    crabSpeed: 0.8,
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
    chaseSpeed: 0.9,
    chaseDelay: 230,
    crabChance: 0.5,
    urchinChance: 0.22,
    crabSpeed: 1.0,
    jellyChance: 0.1,
    eelChance: 0.12,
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
    chaseSpeed: 1.1,
    chaseDelay: 210,
    crabChance: 0.55,
    urchinChance: 0.3,
    crabSpeed: 1.15,
    jellyChance: 0.25,
    eelChance: 0.2,
    powerChance: 0.22,
    waterFractions: [0.2, 0.45, 0.75],
    mix: ['gap', 'gap', 'gap', 'stones', 'stones', 'stairs', 'plat'],
    hasBoss: true,
  },
];
