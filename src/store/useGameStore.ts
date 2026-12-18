import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { PLAYABLE_CHARACTERS } from '@/content/characters';
import {
  createDefaultSave,
  parseAndMigrateSave,
  SAVE_STORAGE_KEY,
  type SaveData,
} from '@/store/saveSchema';

export interface PurchaseResult {
  ok: boolean;
  reason: 'selected' | 'purchased' | 'locked' | 'insufficient_pearls' | 'not_found';
}

interface GameStoreState extends SaveData {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  addPearls: (amount: number) => void;
  markLevelCleared: (levelNumber: number) => void;
  recordLevelResult: (
    levelIndex: number,
    shellsCollected: number,
    clearSeconds: number,
    tookDamage: boolean
  ) => void;
  markMet: (ids: string[]) => void;
  buyOrSelectCharacter: (charId: string) => PurchaseResult;
  setSoundEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setReduceMotion: (enabled: boolean) => void;
  resetProgress: () => void;
}

function persistSave(state: SaveData): void {
  const payload: SaveData = {
    schemaVersion: state.schemaVersion,
    pearls: state.pearls,
    ownedIds: state.ownedIds,
    selectedId: state.selectedId,
    bestLevelCleared: state.bestLevelCleared,
    levelStats: state.levelStats,
    metIds: state.metIds,
    settings: state.settings,
  };
  AsyncStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload)).catch(() => {});
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  ...createDefaultSave(),
  hydrated: false,

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(SAVE_STORAGE_KEY);
      const data = parseAndMigrateSave(raw);
      set({ ...data, hydrated: true });
    } catch {
      set({ ...createDefaultSave(), hydrated: true });
    }
  },

  addPearls: (amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    set((state) => {
      const next: SaveData = {
        ...state,
        pearls: state.pearls + Math.floor(amount),
      };
      persistSave(next);
      return { pearls: next.pearls };
    });
  },

  markLevelCleared: (levelNumber) => {
    set((state) => {
      const nextBest = Math.max(state.bestLevelCleared, Math.min(3, Math.floor(levelNumber)));
      if (nextBest === state.bestLevelCleared) return state;
      const next: SaveData = { ...state, bestLevelCleared: nextBest };
      persistSave(next);
      return { bestLevelCleared: nextBest };
    });
  },

  recordLevelResult: (levelIndex, shellsCollected, clearSeconds, tookDamage) => {
    const timeLimits = [65, 95, 135];
    const targetSec = timeLimits[levelIndex] ?? 90;
    const earnedTime = clearSeconds <= targetSec;
    const earnedNoDmg = !tookDamage;

    set((state) => {
      const nextBest = Math.max(state.bestLevelCleared, Math.min(3, levelIndex + 1));
      const prev = state.levelStats[levelIndex] ?? {
        shells: 0,
        timeMedal: false,
        noDamageMedal: false,
      };
      const updated = {
        shells: Math.max(prev.shells, Math.min(3, shellsCollected)),
        timeMedal: prev.timeMedal || earnedTime,
        noDamageMedal: prev.noDamageMedal || earnedNoDmg,
      };
      const levelStats = { ...state.levelStats, [levelIndex]: updated };
      const next: SaveData = { ...state, bestLevelCleared: nextBest, levelStats };
      persistSave(next);
      return { bestLevelCleared: nextBest, levelStats };
    });
  },

  markMet: (ids) => {
    if (ids.length === 0) return;
    set((state) => {
      const merged = new Set(state.metIds);
      let changed = false;
      for (const id of ids) {
        if (!merged.has(id)) {
          merged.add(id);
          changed = true;
        }
      }
      if (!changed) return state;
      const metIds = Array.from(merged);
      const next: SaveData = { ...state, metIds };
      persistSave(next);
      return { metIds };
    });
  },

  buyOrSelectCharacter: (charId) => {
    const ch = PLAYABLE_CHARACTERS.find((c) => c.id === charId);
    if (!ch) return { ok: false, reason: 'not_found' };

    const state = get();
    if (state.ownedIds.includes(charId)) {
      if (state.selectedId !== charId) {
        set((s) => {
          const next: SaveData = { ...s, selectedId: charId };
          persistSave(next);
          return { selectedId: charId };
        });
      }
      return { ok: true, reason: 'selected' };
    }

    if (state.bestLevelCleared < ch.reqLevel) {
      return { ok: false, reason: 'locked' };
    }

    if (state.pearls < ch.cost) {
      return { ok: false, reason: 'insufficient_pearls' };
    }

    let result: PurchaseResult = { ok: false, reason: 'insufficient_pearls' };
    set((s) => {
      // Re-verify inside atomic state transition so double taps never charge twice
      if (s.ownedIds.includes(charId)) {
        result = { ok: true, reason: 'selected' };
        const next: SaveData = { ...s, selectedId: charId };
        persistSave(next);
        return { selectedId: charId };
      }
      if (s.bestLevelCleared < ch.reqLevel) {
        result = { ok: false, reason: 'locked' };
        return s;
      }
      if (s.pearls < ch.cost) {
        result = { ok: false, reason: 'insufficient_pearls' };
        return s;
      }

      const ownedIds = [...s.ownedIds, charId];
      const pearls = s.pearls - ch.cost;
      const metIds = s.metIds.includes(charId) ? s.metIds : [...s.metIds, charId];
      const next: SaveData = {
        ...s,
        pearls,
        ownedIds,
        selectedId: charId,
        metIds,
      };
      persistSave(next);
      result = { ok: true, reason: 'purchased' };
      return { pearls, ownedIds, selectedId: charId, metIds };
    });

    return result;
  },

  setSoundEnabled: (enabled) => {
    set((s) => {
      const settings = { ...s.settings, soundEnabled: enabled };
      persistSave({ ...s, settings });
      return { settings };
    });
  },

  setHapticsEnabled: (enabled) => {
    set((s) => {
      const settings = { ...s.settings, hapticsEnabled: enabled };
      persistSave({ ...s, settings });
      return { settings };
    });
  },

  setReduceMotion: (enabled) => {
    set((s) => {
      const settings = { ...s.settings, reduceMotion: enabled };
      persistSave({ ...s, settings });
      return { settings };
    });
  },

  resetProgress: () => {
    set((s) => {
      const defaults = createDefaultSave();
      const next: SaveData = {
        ...defaults,
        settings: s.settings,
      };
      persistSave(next);
      return next;
    });
  },
}));
