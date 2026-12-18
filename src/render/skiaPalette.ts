import { Skia, TileMode } from '@shopify/react-native-skia';
import type { SkPaint, SkPathBuilder } from '@shopify/react-native-skia';
import { VIEW_HEIGHT } from '@/content/tuning';

export interface SkiaPalette {
  fill: SkPaint;
  stroke: SkPaint;
  oceanPaint: SkPaint;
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

  const oceanPaint = Skia.Paint();
  oceanPaint.setShader(
    Skia.Shader.MakeLinearGradient(
      { x: 0, y: 0 },
      { x: 0, y: VIEW_HEIGHT },
      [Skia.Color('#28b8e6'), Skia.Color('#1073b3'), Skia.Color('#073d6e')],
      [0, 0.55, 1],
      TileMode.Clamp
    )
  );

  const builder = Skia.PathBuilder.Make();

  cachedPalette = { fill, stroke, oceanPaint, builder };
  return cachedPalette;
}
