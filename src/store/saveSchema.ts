import { getCharacterById, PLAYABLE_CHARACTERS } from '@/content/characters';

export const SAVE_STORAGE_KEY = 'bloopRun.save.v1';
export const CURRENT_SCHEMA_VERSION = 5;

export interface GameSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  reduceMotion: boolean;
}

export interface LevelProgressStats {
  shells: number;
  timeMedal: boolean;
  noDamageMedal: boolean;
}

export interface SaveData {
  schemaVersion: number;
  pearls: number;
  ownedIds: string[];
  selectedId: string;
  bestLevelCleared: number;
  levelStats: Record<number, LevelProgressStats>;
  metIds: string[];
  settings: GameSettings;
}

const LEGACY_ID_MAP: Record<string, string> = {
  bloop: 'spongebob',
  puffy: 'patrick',
  shelby: 'sandy',
  zippy: 'squidward',
  gilda: 'krabs',
  marlo: 'mr_krabs_npc',
  pip: 'gary',
  coralina: 'mrs_puff',
};

function mapCharacterId(id: string): string {
  return LEGACY_ID_MAP[id] ?? id;
}

export function createDefaultSave(): SaveData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    pearls: 0,
    ownedIds: ['spongebob'],
    selectedId: 'spongebob',
    bestLevelCleared: 0,
    levelStats: {},
    metIds: ['spongebob', 'mr_krabs_npc', 'mrs_puff'],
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

    const ownedSet = new Set<string>(['spongebob']);
    for (const id of rawOwned) {
      if (typeof id === 'string') {
        const mapped = mapCharacterId(id);
        if (validIds.has(mapped)) {
          ownedSet.add(mapped);
        }
      }
    }
    const ownedIds = Array.from(ownedSet);

    const rawSel =
      typeof obj.selectedId === 'string'
        ? mapCharacterId(obj.selectedId)
        : typeof obj.sel === 'string'
          ? mapCharacterId(obj.sel)
          : 'spongebob';
    const selectedId = ownedSet.has(rawSel) ? getCharacterById(rawSel).id : 'spongebob';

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
        if (typeof id === 'string' && id.length > 0) metSet.add(mapCharacterId(id));
      }
    }

    const rawSettings =
      obj.settings && typeof obj.settings === 'object' && !Array.isArray(obj.settings)
        ? (obj.settings as Record<string, unknown>)
        : {};

    const levelStats: Record<number, LevelProgressStats> = {};
    if (obj.levelStats && typeof obj.levelStats === 'object' && !Array.isArray(obj.levelStats)) {
      for (const [k, v] of Object.entries(obj.levelStats as Record<string, unknown>)) {
        const idx = Number(k);
        if (!Number.isInteger(idx) || idx < 0 || idx > 2 || !v || typeof v !== 'object') continue;
        const st = v as Record<string, unknown>;
        levelStats[idx] = {
          shells: typeof st.shells === 'number' ? Math.max(0, Math.min(3, Math.floor(st.shells))) : 0,
          timeMedal: Boolean(st.timeMedal),
          noDamageMedal: Boolean(st.noDamageMedal),
        };
      }
    }

    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      pearls,
      ownedIds,
      selectedId,
      bestLevelCleared,
      levelStats,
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
