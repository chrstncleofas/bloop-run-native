/**
 * SVG markup as an image URI. Base64 is required: expo-image on Android decodes
 * everything after the comma of a `data:` URI as base64. The markup must be ASCII.
 */
export function svgUri(svg: string): string {
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}
