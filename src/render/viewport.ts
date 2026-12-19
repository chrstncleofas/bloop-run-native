import { VIEW_HEIGHT, VIEW_WIDTH } from '@/content/tuning';

// Wider than any phone held sideways.
const MAX_VIEW_WIDTH = 1100;

/** How much of the world to draw across, so wide screens have no empty sides. */
export function viewWidthFor(screenWidth: number, screenHeight: number): number {
  if (screenHeight <= 0) return VIEW_WIDTH;
  const wanted = Math.ceil((VIEW_HEIGHT * screenWidth) / screenHeight);
  return Math.min(MAX_VIEW_WIDTH, Math.max(VIEW_WIDTH, wanted));
}

/**
 * Left edge of the drawn world. The extra width is split between both sides of
 * the engine camera, and never reaches past either end of the level.
 */
export function viewLeft(camX: number, levelWidth: number, viewWidth: number): number {
  const centred = camX - (viewWidth - VIEW_WIDTH) / 2;
  return Math.round(Math.max(0, Math.min(centred, levelWidth - viewWidth)));
}
