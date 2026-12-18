import { Skia } from '@shopify/react-native-skia';
import type { SkPaint, SkPathBuilder } from '@shopify/react-native-skia';

export interface SkiaPalette {
  fill: SkPaint;
  stroke: SkPaint;
  builder: SkPathBuilder;
}

let cachedPalette: SkiaPalette | null = null;

export function getSkiaPalette(): SkiaPalette {
  if (cachedPalette) return cachedPalette;

  const fill = Skia.Paint();
  fill.setAntiAlias(true);

  const stroke = Skia.Paint();
  stroke.setAntiAlias(true);
  stroke.setStyle(1); // PaintStyle.Stroke

  const builder = Skia.PathBuilder.Make();

  cachedPalette = { fill, stroke, builder };
  return cachedPalette;
}
