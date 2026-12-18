import { buildCharacter, IDLE_POSE, RIG_IDS, shapesToSvg } from '@/art/cast';

describe('character art', () => {
  it.each(RIG_IDS)('%s produces clean SVG in every face state', (id) => {
    for (const mouth of ['smile', 'open', 'o', 'happy', 'grit'] as const) {
      for (const blink of [false, true]) {
        const pose = { ...IDLE_POSE, mouth, blink, armL: -1.2, liftR: 1 };
        expect(shapesToSvg(buildCharacter(id, pose, 77))).not.toMatch(/NaN|undefined/);
      }
    }
  });

  it('gives each character a different drawing', () => {
    expect(new Set(RIG_IDS.map((id) => shapesToSvg(buildCharacter(id)))).size).toBe(RIG_IDS.length);
  });
});
