import { buildCharacter, RIG_IDS, shapesToSvg } from '@/art/cast';
import { svgUri } from '@/utils/svgUri';

describe('svgUri', () => {
  it.each(RIG_IDS)('round-trips the %s art through base64', (id) => {
    const svg = shapesToSvg(buildCharacter(id));
    const [head, data] = svgUri(svg).split(',');
    expect(head).toBe('data:image/svg+xml;base64');
    expect(atob(data)).toBe(svg);
  });
});
