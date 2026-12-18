import { getCharacterById, PLAYABLE_CHARACTERS } from '@/content/characters';

export const SAVE_STORAGE_KEY = 'bloopRun.save.v1';
export const CURRENT_SCHEMA_VERSION = 2;

export interface GameSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  reduceMotion: boolean;
}

export interface SaveData {
  schemaVersion: number;
  pearls: number;
  ownedIds: string[];
  selectedId: string;
  bestLevelCleared: number;
  metIds: string[];
  settings: GameSettings;
}

export function createDefaultSave(): SaveData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    pearls: 0,
    ownedIds: ['bloop'],
    selectedId: 'bloop',
    bestLevelCleared: 0,
    metIds: ['bloop', 'marlo', 'coralina'],
    settings: {
      soundEnabled: true,
      hapticsEnabled: true,
      reduceMotion: false,
    },
  };
}

export function parseAndMigrateSave(raw: string | null): SaveData {
  const defaults = createDefaultSave();
  if (!raw) return defaults;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return defaults;
    }

    const obj = parsed as Record<string, unknown>;
    const validIds = new Set(PLAYABLE_CHARACTERS.map((c) => c.id));

    const rawOwned = Array.isArray(obj.ownedIds)
      ? obj.ownedIds
      : Array.isArray(obj.owned)
        ? obj.owned
        : defaults.ownedIds;

    const ownedSet = new Set<string>(['bloop']);
    for (const id of rawOwned) {
      if (typeof id === 'string' && validIds.has(id)) {
        ownedSet.add(id);
      }
    }
    const ownedIds = Array.from(ownedSet);

    const rawSel =
      typeof obj.selectedId === 'string'
        ? obj.selectedId
        : typeof obj.sel === 'string'
          ? obj.sel
          : 'bloop';
    const selectedId = ownedSet.has(rawSel) ? getCharacterById(rawSel).id : 'bloop';

    const rawPearls = typeof obj.pearls === 'number' && Number.isFinite(obj.pearls) ? obj.pearls : 0;
    const pearls = Math.max(0, Math.floor(rawPearls));

    const rawBest =
      typeof obj.bestLevelCleared === 'number' && Number.isFinite(obj.bestLevelCleared)
        ? obj.bestLevelCleared
        : typeof obj.best === 'number' && Number.isFinite(obj.best)
          ? obj.best
          : 0;
    const bestLevelCleared = Math.max(0, Math.min(3, Math.floor(rawBest)));

    const metSet = new Set<string>(defaults.metIds);
    if (Array.isArray(obj.metIds)) {
      for (const id of obj.metIds) {
        if (typeof id === 'string' && id.length > 0) metSet.add(id);
      }
    }

    const rawSettings =
      obj.settings && typeof obj.settings === 'object' && !Array.isArray(obj.settings)
        ? (obj.settings as Record<string, unknown>)
        : {};

    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      pearls,
      ownedIds,
      selectedId,
      bestLevelCleared,
      metIds: Array.from(metSet),
      settings: {
        soundEnabled:
          typeof rawSettings.soundEnabled === 'boolean'
            ? rawSettings.soundEnabled
            : defaults.settings.soundEnabled,
        hapticsEnabled:
          typeof rawSettings.hapticsEnabled === 'boolean'
            ? rawSettings.hapticsEnabled
            : defaults.settings.hapticsEnabled,
        reduceMotion:
          typeof rawSettings.reduceMotion === 'boolean'
            ? rawSettings.reduceMotion
            : defaults.settings.reduceMotion,
      },
    };
  } catch {
    return defaults;
  }
}
