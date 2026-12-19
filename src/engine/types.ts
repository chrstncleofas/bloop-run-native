import type { CharacterPerk } from '@/content/characters';
import type { LevelConfig } from '@/content/levels';

export type TileType = 0 | 1 | 2 | 3;

export type PlayMode = 'play' | 'dying' | 'clear' | 'gameover' | 'win';

export type DeathReason =
  | 'pit'
  | 'chaser'
  | 'crab'
  | 'urchin'
  | 'jelly'
  | 'eel'
  | 'boss'
  | null;

export type EngineEventType =
  | 'jump'
  | 'swim'
  | 'coin'
  | 'stomp'
  | 'hurt'
  | 'die'
  | 'checkpoint'
  | 'powerup'
  | 'roar'
  | 'win'
  | 'boss_hit'
  | 'boss_defeat'
  | 'splash'
  | 'land'
  | '1up';

export interface EngineEvent {
  type: EngineEventType;
  x: number;
  y: number;
}

export interface GameInput {
  left: boolean;
  right: boolean;
  jump: boolean;
  jumpJustPressed: boolean;
}

export interface WaterZone {
  c0: number;
  c1: number;
}

export interface PearlEntity {
  x: number;
  y: number;
  got: boolean;
  ph: number;
}

export interface ShellEntity {
  x: number;
  y: number;
  got: boolean;
}

export interface CrabEntity {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  minX: number;
  maxX: number;
  deadSteps: number;
}

export interface UrchinEntity {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface JellyEntity {
  x: number;
  y0: number;
  y: number;
  w: number;
  h: number;
  amp: number;
  ph: number;
  spd: number;
}

export interface EelEntity {
  x: number;
  y: number;
  homeX: number;
  w: number;
  h: number;
  vx: number;
  dir: -1 | 1;
  state: 'idle' | 'warn' | 'lunge' | 'recover';
  timer: number;
}

export interface ItemEntity {
  x: number;
  y: number;
  type: 'shield' | 'speed';
  got: boolean;
}

export interface CheckpointEntity {
  x: number;
  y: number;
  on: boolean;
}

export interface BossState {
  gateC: number;
  barC: number;
  active: boolean;
  dead: boolean;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hurtT: number;
  hopT: number;
  chargeT: number;
  intro: number;
  onGnd: boolean;
}

export interface LevelData {
  cfg: LevelConfig;
  length: number;
  grid: Uint8Array[];
  crabs: CrabEntity[];
  urchins: UrchinEntity[];
  jellies: JellyEntity[];
  eels: EelEntity[];
  pearls: PearlEntity[];
  shells: ShellEntity[];
  water: WaterZone[];
  checkpoints: CheckpointEntity[];
  items: ItemEntity[];
  boss: BossState | null;
  spawn: { x: number; y: number };
  goalX: number;
}

export interface BurstBubble {
  x: number;
  y: number;
  r: number;
  life: number;
}

export interface PlayerState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  onGround: boolean;
  face: -1 | 1;
  anim: number;
  inv: number;
  stun: number;
  coyote: number;
  jumpBuf: number;
  jumping: boolean;
  canBurst: boolean;
  inWater: boolean;
  wasInWater: boolean;
  shield: boolean;
  speedT: number;
  glideT: number;
  skidding: boolean;
  gliding: boolean;
  landSquashT: number;
  jumpAnticipationT: number;
  stompBounceT: number;
  idleSteps: number;
  blinkSteps: number;
  hurtFlashT: number;
  scared: boolean;
  sq: number;
}

export interface ChaserState {
  x: number;
  v: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  col: string;
  kind: 'bubble' | 'spark' | 'puff';
  r: number;
}

export interface PopupText {
  x: number;
  y: number;
  txt: string;
  t: number;
  col: string;
}

export interface GameState {
  levelIndex: number;
  perk: CharacterPerk;
  level: LevelData;
  player: PlayerState;
  chaser: ChaserState;
  /** Last solid footing, where a pit fall puts the player back. */
  safeSpot: { x: number; y: number };
  combo: number;
  lastPearlTick: number;
  /** The first jump press starts the walk and the clock. */
  started: boolean;
  /** Steps left to stand still after a respawn. */
  holdSteps: number;
  /** Which way the hero walks on its own. Only the boss arena turns it around. */
  walkDir: 1 | -1;
  checkpoint: { x: number; y: number };
  mode: PlayMode;
  modeSteps: number;
  tick: number;
  lvTime: number;
  lives: number;
  hearts: number;
  deathReason: DeathReason;
  hasCheckpoint: boolean;
  pearlsLevel: number;
  pearlsTotal: number;
  shellsCollected: number;
  tookDamage: boolean;
  /** Steps played this attempt. Unlike lvTime it survives a checkpoint retry. */
  runTime: number;
  camX: number;
  camTargetX: number;
  shake: number;
  hitStopSteps: number;
  accumulatorMs: number;
  parts: Particle[];
  pops: PopupText[];
  burstBubbles: BurstBubble[];
  discoveredCharacters: string[];
}
