export type CharacterPerk = 'none' | 'glide' | 'shield' | 'speed' | 'jump';
export type CharacterFeature = 'antenna' | 'spikes' | 'shell' | 'bolt' | 'crest';

export interface PlayableCharacter {
  id: string;
  name: string;
  cost: number;
  reqLevel: number;
  perk: CharacterPerk;
  feat: CharacterFeature;
  description: string;
  perkLabel: string;
  body: string;
  dark: string;
  belly: string;
  accent: string;
  says: {
    jump: string[];
    stomp: string[];
    hurt: string[];
    win: string[];
    idle: string[];
    scared: string[];
    pearl: string[];
  };
}

export const PLAYABLE_CHARACTERS: PlayableCharacter[] = [
  {
    id: 'bloop',
    name: 'Bloop',
    cost: 0,
    reqLevel: 0,
    perk: 'none',
    feat: 'antenna',
    description: 'A glowing sea blob with a bright bobbing antenna from Tidewick.',
    perkLabel: 'Classic hero - Balanced stats',
    body: '#6fe3b0',
    dark: '#3fb98a',
    belly: '#c9f7e3',
    accent: '#e8434f',
    says: {
      jump: ['Bloop!', 'Wheee!'],
      stomp: ['Gotcha!', 'Bonk!'],
      hurt: ['Ouchie!', 'Oof!'],
      win: ['Bloop-tastic!'],
      idle: ['Hmm...', 'Nice current!', '*hums*'],
      scared: ['Uh-oh!!', 'Swim faster!'],
      pearl: ['Shiny!', 'Ooh!'],
    },
  },
  {
    id: 'puffy',
    name: 'Puffy',
    cost: 30,
    reqLevel: 1,
    perk: 'glide',
    feat: 'spikes',
    description: 'A round spiky pufferfish who floats gently on ocean currents.',
    perkLabel: 'Glide: hold JUMP while falling',
    body: '#ffa24a',
    dark: '#d9701a',
    belly: '#ffe2b8',
    accent: '#4aa3ff',
    says: {
      jump: ['Boing!', 'Puff-up!'],
      stomp: ['Pop!', 'Take that!'],
      hurt: ['Ow-ow!', 'Yikes!'],
      win: ['Puff-tacular!'],
      idle: ['*puff puff*', 'Snack time?'],
      scared: ['Eek!!', 'Go away!'],
      pearl: ['Ooh, shiny!', 'Mine!'],
    },
  },
  {
    id: 'shelby',
    name: 'Shelby',
    cost: 60,
    reqLevel: 2,
    perk: 'shield',
    feat: 'shell',
    description: 'A calm young sea turtle with a sturdy protective shell.',
    perkLabel: 'Starts every life with a bubble shield',
    body: '#7bd36a',
    dark: '#4fa844',
    belly: '#dff7c8',
    accent: '#ffd24a',
    says: {
      jump: ['Hup!', 'Steady!'],
      stomp: ['Shell yeah!', 'Clunk!'],
      hurt: ['Shell-shocked!', 'Ouch!'],
      win: ['Shell-ebrate!'],
      idle: ['Zzz...', 'Taking my time'],
      scared: ['Hiding... no!', 'Too fast!'],
      pearl: ['Lovely!', 'Collecting!'],
    },
  },
  {
    id: 'zippy',
    name: 'Zippy',
    cost: 90,
    reqLevel: 2,
    perk: 'speed',
    feat: 'bolt',
    description: 'A hyper electric reef creature crackling with static energy.',
    perkLabel: '+20% run and swim speed',
    body: '#b48cff',
    dark: '#7f56d9',
    belly: '#e6d8ff',
    accent: '#ffe033',
    says: {
      jump: ['Zoom!', 'Zap!'],
      stomp: ['Zapped ya!', 'Zing!'],
      hurt: ['Bzzt!', 'Shocking!'],
      win: ['Electrifying!'],
      idle: ['*crackle*', 'Need speed!'],
      scared: ['Zzzap! Run!', 'Short circuit!'],
      pearl: ['Charged!', 'Zip!'],
    },
  },
  {
    id: 'gilda',
    name: 'Gilda',
    cost: 130,
    reqLevel: 3,
    perk: 'jump',
    feat: 'crest',
    description: 'A dramatic show-off reef fish with a dazzling fin crest.',
    perkLabel: 'Super jump (+15% jump height)',
    body: '#ff8fc0',
    dark: '#d9619c',
    belly: '#ffd9ea',
    accent: '#7de3ff',
    says: {
      jump: ['Sky high!', 'Wheee!'],
      stomp: ['Sparkle smash!', 'Ta-da!'],
      hurt: ['My crest!', 'Ouch!'],
      win: ['Fabulous!'],
      idle: ['Look at me!', 'La la la~'],
      scared: ['Not my fins!', 'Help!'],
      pearl: ['Sparkly!', 'So pretty!'],
    },
  },
];

export interface GalleryEntry {
  id: string;
  name: string;
  role: 'playable' | 'friend' | 'enemy' | 'boss';
  description: string;
  body: string;
  accent: string;
}

export const FRIEND_CHARACTERS: GalleryEntry[] = [
  {
    id: 'marlo',
    name: 'Marlo',
    role: 'friend',
    description: 'An old octopus merchant in Tidewick who runs the Hero Shop.',
    body: '#d4745a',
    accent: '#ffd24a',
  },
  {
    id: 'pip',
    name: 'Pip',
    role: 'friend',
    description: 'A tiny nervous shrimp who cheers heroes on from checkpoints.',
    body: '#ff9b7a',
    accent: '#7dffe8',
  },
  {
    id: 'coralina',
    name: 'Coralina',
    role: 'friend',
    description: 'A seahorse explorer who scouts ahead and greets travelers at the goal.',
    body: '#ffd06b',
    accent: '#ff7ab8',
  },
];

export const ENEMY_GALLERY: GalleryEntry[] = [
  {
    id: 'crab',
    name: 'Snapper Crab',
    role: 'enemy',
    description: 'A grumpy reef crab. Stomp its shell from above to clear the path.',
    body: '#e5392b',
    accent: '#a82418',
  },
  {
    id: 'urchin',
    name: 'Spiky Urchin',
    role: 'enemy',
    description: 'Covered in sharp purple spines. Cannot be stomped—jump over it!',
    body: '#8f3fd1',
    accent: '#4a1d7a',
  },
  {
    id: 'jelly',
    name: 'Drift Jelly',
    role: 'enemy',
    description: 'A glowing jellyfish bobbing in currents. Watch its stinging tentacles.',
    body: '#ff7ab8',
    accent: '#c0307a',
  },
  {
    id: 'eel',
    name: 'Darting Eel',
    role: 'enemy',
    description: 'Coils and flashes a warning before lunging forward at high speed.',
    body: '#48b89f',
    accent: '#ffe033',
  },
  {
    id: 'king_claw',
    name: 'King Claw',
    role: 'boss',
    description: 'The crowned crustacean ruler of Deep Rock. Stomp his crown 3 times!',
    body: '#b3261e',
    accent: '#ffd24a',
  },
  {
    id: 'gloom_maw',
    name: 'Gloom Maw',
    role: 'boss',
    description: 'A light-swallowing shadow monster that chases from the left.',
    body: '#3d1470',
    accent: '#ffe94a',
  },
];

export function getCharacterById(id: string): PlayableCharacter {
  return PLAYABLE_CHARACTERS.find((c) => c.id === id) ?? PLAYABLE_CHARACTERS[0];
}
