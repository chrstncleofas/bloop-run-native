import { VIEW_WIDTH } from '@/content/tuning';
import { viewLeft, viewWidthFor } from '@/render/viewport';

describe('viewport', () => {
  it('widens for a phone and keeps the base width for squarer screens', () => {
    expect(viewWidthFor(915, 412)).toBe(995);
    expect(viewWidthFor(1024, 768)).toBe(VIEW_WIDTH);
    expect(viewWidthFor(0, 0)).toBe(VIEW_WIDTH);
    expect(viewWidthFor(3000, 400)).toBe(1100);
  });

  it('never shows past either end of the level', () => {
    expect(viewLeft(0, 4000, 1000)).toBe(0);
    expect(viewLeft(500, 4000, 1000)).toBe(400);
    expect(viewLeft(4000 - VIEW_WIDTH, 4000, 1000)).toBe(3000);
  });
});
