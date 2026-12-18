import { buildCharacter, RIG_IDS, shapesToSvg } from '@/art/cast';
import { MASCOT_SVG } from '@/art/mascot';
import { svgUri } from '@/utils/svgUri';

const { readFileSync } = jest.requireActual<{ readFileSync: (path: string, encoding: 'utf8') => string }>('fs');

describe('svgUri', () => {
  it.each(RIG_IDS)('round-trips the %s art through base64', (id) => {
    const svg = shapesToSvg(buildCharacter(id));
    const [head, data] = svgUri(svg).split(',');
    expect(head).toBe('data:image/svg+xml;base64');
    expect(atob(data)).toBe(svg);
  });
});

// Web renders a utf8 data URI fine, so only this check catches it before an Android build.
it('keeps every screen on the base64 helper', () => {
  const portraits = readFileSync('src/components/CartoonPortrait.tsx', 'utf8');
  expect(portraits).not.toContain('data:image/svg+xml;utf8');
  expect(portraits).toContain('svgUri(svg)');
});

it('can encode the loading screen mascot', () => {
  expect(atob(svgUri(MASCOT_SVG).split(',')[1])).toBe(MASCOT_SVG);
});
