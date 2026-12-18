export type CharacterPerk = 'none' | 'glide' | 'shield' | 'speed' | 'jump';
export type CharacterFeature = 'sponge' | 'star' | 'helmet' | 'octopus' | 'krabs';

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
    id: 'spongebob',
    name: 'SpongeBob',
    cost: 0,
    reqLevel: 0,
    perk: 'none',
    feat: 'sponge',
    description: 'The cheerful fry cook of Bikini Bottom in his iconic square pants.',
    perkLabel: "I'm Ready! - Balanced stats",
    body: '#ffe93b',
    dark: '#d6ba15',
    belly: '#ffffff',
    accent: '#e5392b',
    says: {
      jump: ["I'm ready!", 'Wheee!'],
      stomp: ['Order up!', 'Karate chop!'],
      hurt: ['Tartar sauce!', 'Barnacles!'],
      win: ['Best day ever!'],
      idle: ['*laughs*', 'Jellyfishing!', 'La la la~'],
      scared: ['Gary!!', 'Run away!!'],
      pearl: ['Krabby Patty!', 'Yum!'],
    },
  },
  {
    id: 'patrick',
    name: 'Patrick',
    cost: 30,
    reqLevel: 1,
    perk: 'glide',
    feat: 'star',
    description: 'A lovable pink sea star from under a rock who floats on currents.',
    perkLabel: 'Star Glide: hold JUMP while falling',
    body: '#ff8da1',
    dark: '#d95f76',
    belly: '#a5d64a',
    accent: '#8e44ad',
    says: {
      jump: ['Wumbo!', 'Wee!'],
      stomp: ['Belly flop!', 'Take that!'],
      hurt: ['Ow my head!', 'Fishpaste!'],
      win: ['Is mayonnaise an instrument?'],
      idle: ['*drools*', 'Got any snacks?'],
      scared: ['AAAAH!!', 'Mommy!'],
      pearl: ['Ooh, food!', 'Patty!'],
    },
  },
  {
    id: 'sandy',
    name: 'Sandy',
    cost: 60,
    reqLevel: 2,
    perk: 'shield',
    feat: 'helmet',
    description: 'A Texan karate-master squirrel in a pressurized air-dome suit.',
    perkLabel: 'Starts every life with an Air-Dome Shield',
    body: '#c68b59',
    dark: '#8d5b34',
    belly: '#f4f7fb',
    accent: '#ff7ab8',
    says: {
      jump: ['Yee-haw!', 'Hiyah!'],
      stomp: ['Karate slam!', 'Gotcha!'],
      hurt: ['Dagnabbit!', 'Ouch!'],
      win: ['Texas style!'],
      idle: ['Ready for sparring!', 'Howdy!'],
      scared: ['Hold your horses!', 'Whoa!'],
      pearl: ['Nice catch!', 'Sweet!'],
    },
  },
  {
    id: 'squidward',
    name: 'Squidward',
    cost: 90,
    reqLevel: 2,
    perk: 'speed',
    feat: 'octopus',
    description: 'A grumpy clarinet-playing octopus who sprints away from chaos.',
    perkLabel: '+20% run and swim speed',
    body: '#7fd1c5',
    dark: '#4fa397',
    belly: '#9e6b43',
    accent: '#6b4226',
    says: {
      jump: ['Hmph!', 'Move it!'],
      stomp: ['Out of my way!', 'Ugh!'],
      hurt: ['My clarinet!', 'Ow!'],
      win: ['Finally, peace and quiet.'],
      idle: ['*sighs*', 'I hate mornings.'],
      scared: ['Not again!!', 'Leave me alone!'],
      pearl: ['Whatever.', 'Fine.'],
    },
  },
  {
    id: 'krabs',
    name: 'Mr. Krabs',
    cost: 130,
    reqLevel: 3,
    perk: 'jump',
    feat: 'krabs',
    description: 'The money-loving owner of the Krusty Krab with spring-loaded claws.',
    perkLabel: 'Super Jump (+15% jump height)',
    body: '#e5392b',
    dark: '#a82418',
    belly: '#8ecae6',
    accent: '#4a5568',
    says: {
      jump: ['Money!', 'Hop to it!'],
      stomp: ['Claw smash!', 'Me patties!'],
      hurt: ['Me wallet!', 'Arggh!'],
      win: ['Ahoy, profits!'],
      idle: ['*sniffs for coins*', 'Argh argh argh!'],
      scared: ['Save the register!', 'Yikes!'],
      pearl: ['Cha-ching!', 'Profit!'],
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
    id: 'mr_krabs_npc',
    name: 'Mr. Krabs',
    role: 'friend',
    description: 'Runs the Krusty Krab Hero Shop and counts every Krabby Patty.',
    body: '#e5392b',
    accent: '#ffd24a',
  },
  {
    id: 'gary',
    name: 'Gary',
    role: 'friend',
    description: "SpongeBob's loyal pet snail who cheers from every checkpoint flag.",
    body: '#7dd3fc',
    accent: '#f472b6',
  },
  {
    id: 'mrs_puff',
    name: 'Mrs. Puff',
    role: 'friend',
    description: 'Boating school teacher who briefs swimmers at the start and goal.',
    body: '#f7d060',
    accent: '#ff7ab8',
  },
];

export const ENEMY_GALLERY: GalleryEntry[] = [
  {
    id: 'crab',
    name: 'Chum-Bot Crab',
    role: 'enemy',
    description: 'A wind-up Chum Bucket crab. Stomp its shell from above!',
    body: '#e5392b',
    accent: '#a82418',
  },
  {
    id: 'urchin',
    name: 'Bikini Urchin',
    role: 'enemy',
    description: 'Covered in sharp purple spines. Cannot be stomped—jump over!',
    body: '#8f3fd1',
    accent: '#4a1d7a',
  },
  {
    id: 'jelly',
    name: 'King Jellyfish',
    role: 'enemy',
    description: 'A buzzing pink jellyfish from Jellyfish Fields. Watch its sting!',
    body: '#ff7ab8',
    accent: '#c0307a',
  },
  {
    id: 'eel',
    name: 'Rock Bottom Eel',
    role: 'enemy',
    description: 'Flashes a yellow warning before lunging out of the trench.',
    body: '#48b89f',
    accent: '#ffe033',
  },
  {
    id: 'king_claw',
    name: 'Robo-Plankton',
    role: 'boss',
    description: "Plankton's giant crowned crab-mech in Rock Bottom. Stomp it 3 times!",
    body: '#2a7b4f',
    accent: '#ffd24a',
  },
  {
    id: 'gloom_maw',
    name: 'Alaskan Bull Worm',
    role: 'boss',
    description: 'A giant, pink, terrifying worm chasing everything in its path!',
    body: '#a83279',
    accent: '#ffe94a',
  },
];

export function getCharacterById(id: string): PlayableCharacter {
  return PLAYABLE_CHARACTERS.find((c) => c.id === id) ?? PLAYABLE_CHARACTERS[0];
}
