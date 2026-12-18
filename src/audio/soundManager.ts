import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import type { EngineEvent, EngineEventType } from '@/engine/types';

type SoundKey =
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
  | 'tap'
  | 'jump_spongebob'
  | 'cheer_spongebob'
  | 'hurt_spongebob'
  | 'jump_patrick'
  | 'cheer_patrick'
  | 'hurt_patrick'
  | 'jump_sandy'
  | 'cheer_sandy'
  | 'hurt_sandy'
  | 'jump_squidward'
  | 'cheer_squidward'
  | 'hurt_squidward'
  | 'jump_krabs'
  | 'cheer_krabs'
  | 'hurt_krabs';

const SOUND_SOURCES: Record<SoundKey, number> = {
  jump: require('../../assets/audio/jump.wav'),
  swim: require('../../assets/audio/swim.wav'),
  coin: require('../../assets/audio/coin.wav'),
  stomp: require('../../assets/audio/stomp.wav'),
  hurt: require('../../assets/audio/hurt.wav'),
  die: require('../../assets/audio/die.wav'),
  checkpoint: require('../../assets/audio/checkpoint.wav'),
  powerup: require('../../assets/audio/powerup.wav'),
  roar: require('../../assets/audio/roar.wav'),
  win: require('../../assets/audio/win.wav'),
  tap: require('../../assets/audio/tap.wav'),
  jump_spongebob: require('../../assets/audio/jump_spongebob.wav'),
  cheer_spongebob: require('../../assets/audio/cheer_spongebob.mp3'),
  hurt_spongebob: require('../../assets/audio/hurt_spongebob.wav'),
  jump_patrick: require('../../assets/audio/jump_patrick.mp3'),
  cheer_patrick: require('../../assets/audio/cheer_patrick.mp3'),
  hurt_patrick: require('../../assets/audio/hurt_patrick.wav'),
  jump_sandy: require('../../assets/audio/jump_sandy.wav'),
  cheer_sandy: require('../../assets/audio/cheer_sandy.wav'),
  hurt_sandy: require('../../assets/audio/hurt_sandy.wav'),
  jump_squidward: require('../../assets/audio/jump_squidward.wav'),
  cheer_squidward: require('../../assets/audio/cheer_squidward.wav'),
  hurt_squidward: require('../../assets/audio/hurt_squidward.wav'),
  jump_krabs: require('../../assets/audio/jump_krabs.wav'),
  cheer_krabs: require('../../assets/audio/cheer_krabs.wav'),
  hurt_krabs: require('../../assets/audio/hurt_krabs.wav'),
};

const BGM_SOURCES = {
  menu: require('../../assets/audio/bgm_game.mp3'),
  game: require('../../assets/audio/bgm_game.mp3'),
} as const;

export type BgmTrack = keyof typeof BGM_SOURCES;

const CHAR_IDS = new Set(['spongebob', 'patrick', 'sandy', 'squidward', 'krabs']);
const players: Partial<Record<SoundKey, AudioPlayer>> = {};
const capTimers: Partial<Record<SoundKey, ReturnType<typeof setTimeout>>> = {};
const bgmPlayers: Partial<Record<BgmTrack, AudioPlayer>> = {};
let activeBgmTrack: BgmTrack = 'menu';
let lastInGameCheerMs = 0;

function getPlayer(key: SoundKey): AudioPlayer | null {
  if (players[key]) return players[key] ?? null;
  try {
    const player = createAudioPlayer(SOUND_SOURCES[key]);
    players[key] = player;
    return player;
  } catch {
    return null;
  }
}

function clearCapTimer(key: SoundKey): void {
  const t = capTimers[key];
  if (t) {
    clearTimeout(t);
    delete capTimers[key];
  }
}

function playSound(key: SoundKey, interrupt = true, maxDurationMs?: number): void {
  const player = getPlayer(key);
  if (!player) return;
  try {
    if (!interrupt && player.playing) return;
    clearCapTimer(key);
    const startAndCap = () => {
      player.play();
      if (maxDurationMs && maxDurationMs > 0) {
        capTimers[key] = setTimeout(() => {
          delete capTimers[key];
          try {
            if (player.playing) player.pause();
            player.seekTo(0).catch(() => {});
          } catch {
            // Ignore cleanup errors
          }
        }, maxDurationMs);
      }
    };
    if (player.currentTime <= 0.01) {
      startAndCap();
    } else {
      player
        .seekTo(0)
        .then(startAndCap)
        .catch(startAndCap);
    }
  } catch {
    // Ignore audio playback errors on unsupported environments
  }
}

export function stopAllVoices(): void {
  for (const key of Object.keys(players) as SoundKey[]) {
    if (
      key.startsWith('cheer_') ||
      key.startsWith('jump_') ||
      key.startsWith('hurt_') ||
      key === 'roar' ||
      key === 'die' ||
      key === 'win'
    ) {
      clearCapTimer(key);
      const p = players[key];
      if (!p) continue;
      try {
        if (p.playing) p.pause();
        p.seekTo(0).catch(() => {});
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

export function preloadAudio(characterId = 'spongebob'): void {
  const id = CHAR_IDS.has(characterId) ? characterId : 'spongebob';
  const keys: SoundKey[] = [
    'coin',
    'stomp',
    'swim',
    'powerup',
    'roar',
    'die',
    `jump_${id}` as SoundKey,
    `cheer_${id}` as SoundKey,
    `hurt_${id}` as SoundKey,
  ];
  for (const k of keys) {
    getPlayer(k);
  }
}

function getBgmPlayer(track: BgmTrack): AudioPlayer | null {
  if (bgmPlayers[track]) return bgmPlayers[track] ?? null;
  try {
    const p = createAudioPlayer(BGM_SOURCES[track]);
    p.loop = true;
    p.volume = track === 'menu' ? 0.28 : 0.24;
    bgmPlayers[track] = p;
    return p;
  } catch {
    return null;
  }
}

export function syncBackgroundMusic(enabled: boolean, track?: BgmTrack): void {
  if (track) activeBgmTrack = track;
  try {
    for (const k of ['menu', 'game'] as BgmTrack[]) {
      const p = bgmPlayers[k];
      if (k !== activeBgmTrack && p?.playing) {
        p.pause();
      }
    }
    const target = getBgmPlayer(activeBgmTrack);
    if (!target) return;
    if (enabled) {
      if (!target.playing) target.play();
    } else if (target.playing) {
      target.pause();
    }
  } catch {
    // Ignore BGM playback errors (e.g., browser autoplay policy before gesture)
  }
}

export function playButtonTap(soundEnabled: boolean): void {
  if (!soundEnabled) return;
  playSound('tap');
}

export function playCharacterVoice(
  characterId: string,
  kind: 'jump' | 'cheer' | 'hurt',
  soundEnabled: boolean,
  maxDurationMs = 1500
): void {
  if (!soundEnabled) return;
  const id = CHAR_IDS.has(characterId) ? characterId : 'spongebob';
  stopAllVoices();
  playSound(`${kind}_${id}` as SoundKey, true, kind === 'cheer' ? maxDurationMs : undefined);
}

function mapEventToSound(type: EngineEventType, characterId: string): SoundKey | null {
  const id = CHAR_IDS.has(characterId) ? characterId : 'spongebob';
  switch (type) {
    case 'jump':
      return `jump_${id}` as SoundKey;
    case 'swim':
    case 'splash':
      return 'swim';
    case 'coin':
      return 'coin';
    case 'stomp':
    case 'boss_hit':
      return 'stomp';
    case 'hurt':
      return `hurt_${id}` as SoundKey;
    case 'die':
      return 'die';
    case 'checkpoint':
      return `cheer_${id}` as SoundKey;
    case 'powerup':
    case '1up':
      return 'powerup';
    case 'roar':
      return 'roar';
    case 'win':
    case 'boss_defeat':
      return `cheer_${id}` as SoundKey;
    default:
      return null;
  }
}

function triggerHaptic(type: EngineEventType): void {
  try {
    if (type === 'hurt' || type === 'die' || type === 'roar') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    } else if (type === 'win' || type === 'boss_defeat' || type === 'checkpoint') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (type === 'stomp' || type === 'boss_hit' || type === 'powerup') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } else if (type === 'jump') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  } catch {
    // Ignore haptics errors on devices without vibrator
  }
}

export function playEngineEvents(
  events: EngineEvent[],
  soundEnabled: boolean,
  hapticsEnabled: boolean,
  characterId = 'spongebob'
): void {
  if (events.length === 0) return;

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (soundEnabled) {
      if (ev.type === 'hurt' || ev.type === 'die') {
        stopAllVoices();
      }
      const sound = mapEventToSound(ev.type, characterId);
      if (sound) {
        if (sound.startsWith('cheer_')) {
          const isVictory = ev.type === 'win' || ev.type === 'boss_defeat';
          const now = Date.now();
          if (isVictory || now - lastInGameCheerMs >= 4500) {
            lastInGameCheerMs = now;
            playSound(sound, isVictory, isVictory ? 2400 : 1200);
          }
        } else {
          playSound(sound, true);
        }
      }
      if (ev.type === 'powerup' || ev.type === 'boss_hit') {
        const now = Date.now();
        if (now - lastInGameCheerMs >= 4500) {
          lastInGameCheerMs = now;
          const id = CHAR_IDS.has(characterId) ? characterId : 'spongebob';
          playSound(`cheer_${id}` as SoundKey, false, 1200);
        }
      }
    }
    if (hapticsEnabled) {
      triggerHaptic(ev.type);
    }
  }
}
