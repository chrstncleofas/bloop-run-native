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
  | 'win';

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
};

const players: Partial<Record<SoundKey, AudioPlayer>> = {};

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

function mapEventToSound(type: EngineEventType): SoundKey | null {
  switch (type) {
    case 'jump':
      return 'jump';
    case 'swim':
    case 'splash':
      return 'swim';
    case 'coin':
      return 'coin';
    case 'stomp':
    case 'boss_hit':
      return 'stomp';
    case 'hurt':
      return 'hurt';
    case 'die':
      return 'die';
    case 'checkpoint':
      return 'checkpoint';
    case 'powerup':
    case '1up':
      return 'powerup';
    case 'roar':
      return 'roar';
    case 'win':
    case 'boss_defeat':
      return 'win';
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
  hapticsEnabled: boolean
): void {
  if (events.length === 0) return;

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (soundEnabled) {
      const sound = mapEventToSound(ev.type);
      if (sound) playSound(sound);
    }
    if (hapticsEnabled) {
      triggerHaptic(ev.type);
    }
  }
}
