import { parseAndMigrateSave } from '@/store/saveSchema';
import { useGameStore } from '@/store/useGameStore';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));

describe('Phase 6: Store purchase rules and corrupt save recovery', () => {
  beforeEach(() => {
    useGameStore.getState().resetProgress();
  });

  it('recovers cleanly from corrupt, missing, and legacy saves while preserving progress', () => {
    const fromNull = parseAndMigrateSave(null);
    expect(fromNull.selectedId).toBe('bloop');
    expect(fromNull.ownedIds).toEqual(['bloop']);
    expect(fromNull.pearls).toBe(0);

    const fromCorrupt = parseAndMigrateSave('{not valid json!!!');
    expect(fromCorrupt.selectedId).toBe('bloop');
    expect(fromCorrupt.ownedIds).toEqual(['bloop']);

    const fromArray = parseAndMigrateSave('[1, 2, 3]');
    expect(fromArray.selectedId).toBe('bloop');

    const fromLegacyV1 = parseAndMigrateSave(
      JSON.stringify({ pearls: 42, owned: ['bloop', 'puffy'], sel: 'puffy', best: 2 })
    );
    expect(fromLegacyV1.pearls).toBe(42);
    expect(fromLegacyV1.ownedIds).toEqual(['bloop', 'puffy']);
    expect(fromLegacyV1.selectedId).toBe('puffy');
    expect(fromLegacyV1.bestLevelCleared).toBe(2);
    expect(fromLegacyV1.schemaVersion).toBe(4);

    const fromLegacyV3 = parseAndMigrateSave(
      JSON.stringify({
        schemaVersion: 3,
        pearls: 75,
        ownedIds: ['spongebob', 'patrick'],
        selectedId: 'patrick',
        bestLevelCleared: 2,
      })
    );
    expect(fromLegacyV3.pearls).toBe(75);
    expect(fromLegacyV3.ownedIds).toEqual(['bloop', 'puffy']);
    expect(fromLegacyV3.selectedId).toBe('puffy');
    expect(fromLegacyV3.bestLevelCleared).toBe(2);
  });

  it('enforces unlock level, pearl cost, and prevents double-charge on double tap', () => {
    const store = useGameStore.getState();

    // Puffy requires level 1 and 30 pearls
    let res = store.buyOrSelectCharacter('puffy');
    expect(res).toEqual({ ok: false, reason: 'locked' });

    store.markLevelCleared(1);
    res = useGameStore.getState().buyOrSelectCharacter('puffy');
    expect(res).toEqual({ ok: false, reason: 'insufficient_pearls' });

    store.addPearls(50);
    // Double tap simulation
    const first = useGameStore.getState().buyOrSelectCharacter('puffy');
    const second = useGameStore.getState().buyOrSelectCharacter('puffy');

    expect(first).toEqual({ ok: true, reason: 'purchased' });
    expect(second).toEqual({ ok: true, reason: 'selected' });
    expect(useGameStore.getState().pearls).toBe(20);
    expect(useGameStore.getState().ownedIds).toContain('puffy');
    expect(useGameStore.getState().selectedId).toBe('puffy');
  });
});
