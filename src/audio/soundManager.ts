import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { getCharacterById } from '@/content/characters';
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
  cheer_spongebob: require('../../assets/audio/cheer_spongebob.wav'),
  hurt_spongebob: require('../../assets/audio/hurt_spongebob.wav'),
  jump_patrick: require('../../assets/audio/jump_patrick.wav'),
  cheer_patrick: require('../../assets/audio/cheer_patrick.wav'),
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

const BGM_SOURCE = require('../../assets/audio/bgm_bikini.wav');

const CHAR_IDS = new Set(['spongebob', 'patrick', 'sandy', 'squidward', 'krabs']);
const VOICE_PROFILES: Record<string, { pitch: number; rate: number }> = {
  spongebob: { pitch: 1.48, rate: 1.12 },
  patrick: { pitch: 0.68, rate: 0.86 },
  sandy: { pitch: 1.24, rate: 1.08 },
  squidward: { pitch: 0.82, rate: 0.84 },
  krabs: { pitch: 0.78, rate: 1.06 },
};
const players: Partial<Record<SoundKey, AudioPlayer>> = {};
let bgmPlayer: AudioPlayer | null = null;
let lastSpokenMs = 0;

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

function playSound(key: SoundKey): void {
  const player = getPlayer(key);
  if (!player) return;
  try {
    player.seekTo(0).catch(() => {});
    player.play();
  } catch {
    // Ignore audio playback errors on unsupported environments
  }
}

export function syncBackgroundMusic(enabled: boolean): void {
  try {
    if (!bgmPlayer) {
      bgmPlayer = createAudioPlayer(BGM_SOURCE);
      bgmPlayer.loop = true;
      bgmPlayer.volume = 0.24;
    }
    if (enabled) {
      if (!bgmPlayer.playing) bgmPlayer.play();
    } else if (bgmPlayer.playing) {
      bgmPlayer.pause();
    }
  } catch {
    // Ignore BGM playback errors (e.g., browser autoplay policy before gesture)
  }
}

export function playButtonTap(soundEnabled: boolean): void {
  if (!soundEnabled) return;
  playSound('tap');
}

export function speakCharacterLine(
  characterId: string,
  line: string,
  soundEnabled: boolean,
  force = false
): void {
  if (!soundEnabled || !line) return;
  const now = Date.now();
  if (!force && now - lastSpokenMs < 2400) return;
  lastSpokenMs = now;
  const profile = VOICE_PROFILES[characterId] ?? VOICE_PROFILES.spongebob;
  try {
    Speech.stop().catch(() => {});
    Speech.speak(line, {
      language: 'en-US',
      pitch: profile.pitch,
      rate: profile.rate,
    });
  } catch {
    // Ignore speech errors on unsupported environments
  }
}

export function playCharacterVoice(
  characterId: string,
  kind: 'jump' | 'cheer' | 'hurt',
  soundEnabled: boolean,
  line?: string
): void {
  if (!soundEnabled) return;
  const id = CHAR_IDS.has(characterId) ? characterId : 'spongebob';
  playSound(`${kind}_${id}` as SoundKey);
  if (line) {
    speakCharacterLine(id, line, soundEnabled, true);
  }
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
      const sound = mapEventToSound(ev.type, characterId);
      if (sound) playSound(sound);
      const ch = getCharacterById(characterId);
      if (ev.type === 'win' || ev.type === 'boss_defeat') {
        speakCharacterLine(ch.id, ch.says.win[0] ?? "I'm ready!", true, true);
      } else if (ev.type === 'hurt') {
        speakCharacterLine(ch.id, ch.says.hurt[0] ?? 'Barnacles!', true);
      } else if (ev.type === 'jump') {
        speakCharacterLine(ch.id, ch.says.jump[0] ?? 'Whee!', true);
      } else if (ev.type === 'stomp' || ev.type === 'boss_hit') {
        speakCharacterLine(ch.id, ch.says.stomp[0] ?? 'Gotcha!', true);
      }
    }
    if (hapticsEnabled) {
      triggerHaptic(ev.type);
    }
  }
}
