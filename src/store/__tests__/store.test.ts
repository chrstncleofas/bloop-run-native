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

  it('recovers cleanly from corrupt, missing, or legacy v1 saves', () => {
    const fromNull = parseAndMigrateSave(null);
    expect(fromNull.selectedId).toBe('spongebob');
    expect(fromNull.ownedIds).toEqual(['spongebob']);
    expect(fromNull.pearls).toBe(0);

    const fromCorrupt = parseAndMigrateSave('{not valid json!!!');
    expect(fromCorrupt.selectedId).toBe('spongebob');
    expect(fromCorrupt.ownedIds).toEqual(['spongebob']);

    const fromArray = parseAndMigrateSave('[1, 2, 3]');
    expect(fromArray.selectedId).toBe('spongebob');

    const fromLegacyV1 = parseAndMigrateSave(
      JSON.stringify({ pearls: 42, owned: ['bloop', 'puffy'], sel: 'puffy', best: 2 })
    );
    expect(fromLegacyV1.pearls).toBe(42);
    expect(fromLegacyV1.ownedIds).toEqual(['spongebob', 'patrick']);
    expect(fromLegacyV1.selectedId).toBe('patrick');
    expect(fromLegacyV1.bestLevelCleared).toBe(2);
    expect(fromLegacyV1.schemaVersion).toBe(3);
  });

  it('enforces unlock level, patty cost, and prevents double-charge on double tap', () => {
    const store = useGameStore.getState();

    // Patrick requires level 1 and 30 patties
    let res = store.buyOrSelectCharacter('patrick');
    expect(res).toEqual({ ok: false, reason: 'locked' });

    store.markLevelCleared(1);
    res = useGameStore.getState().buyOrSelectCharacter('patrick');
    expect(res).toEqual({ ok: false, reason: 'insufficient_pearls' });

    store.addPearls(50);
    // Double tap simulation
    const first = useGameStore.getState().buyOrSelectCharacter('patrick');
    const second = useGameStore.getState().buyOrSelectCharacter('patrick');

    expect(first).toEqual({ ok: true, reason: 'purchased' });
    expect(second).toEqual({ ok: true, reason: 'selected' });
    expect(useGameStore.getState().pearls).toBe(20);
    expect(useGameStore.getState().ownedIds).toContain('patrick');
    expect(useGameStore.getState().selectedId).toBe('patrick');
  });
});
