// The app mascot, a cheeky coral octopus in a backwards red cap. Same shapes as
// scripts/make-icon.py, so the icon, the splash and the loading screen match.
const INK = '#101630';
const SKIN = '#ff7ea0';
const SHADE = '#e25884';
const CAP = '#e83434';
const CAP_DARK = '#aa1e28';

type Point = [number, number];

const ARMS: [Point, Point, Point][] = [
  [[650, 1250], [380, 1500], [250, 1380]],
  [[820, 1330], [700, 1750], [480, 1690]],
  [[1024, 1360], [1040, 1700], [920, 1810]],
  [[1228, 1330], [1350, 1750], [1570, 1690]],
  [[1398, 1250], [1670, 1500], [1800, 1340]],
];

/** Circles along each bent arm, shrinking to the tip, plus the head. */
function body(grow: number, fill: string): string {
  const steps = 24;
  let out = '';
  for (const [a, c, b] of ARMS) {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t ** 2 * b[0];
      const y = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t ** 2 * b[1];
      const r = 135 - 83 * t + grow;
      out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="${fill}"/>`;
    }
  }
  return `${out}<ellipse cx="1024" cy="970" rx="${524 + grow}" ry="${500 + grow}" fill="${fill}"/>`;
}

const eye = (cx: number) =>
  `<ellipse cx="${cx}" cy="1005" rx="155" ry="170" fill="#fff" stroke="${INK}" stroke-width="30"/>` +
  `<ellipse cx="${cx + 35}" cy="1015" rx="90" ry="100" fill="${INK}"/>` +
  `<circle cx="${cx + 52}" cy="972" r="33" fill="#fff"/>`;

export const MASCOT_SVG =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="180 260 1700 1700">` +
  body(30, INK) +
  body(0, SKIN) +
  eye(820) +
  eye(1228) +
  `<path d="M660 800L930 770M1110 768L1390 806" stroke="${INK}" stroke-width="44" fill="none"/>` +
  `<ellipse cx="640" cy="1230" rx="75" ry="40" fill="${SHADE}"/>` +
  `<ellipse cx="1408" cy="1230" rx="75" ry="40" fill="${SHADE}"/>` +
  `<path d="M860 1255Q1025 1545 1190 1255Z" fill="${INK}"/>` +
  `<path d="M945 1345Q1025 1425 1110 1345Z" fill="#ff5a5a"/>` +
  `<ellipse cx="1520" cy="625" rx="180" ry="65" fill="${CAP_DARK}" stroke="${INK}" stroke-width="30"/>` +
  `<path d="M560 670A464 340 0 0 1 1488 670Z" fill="${CAP}" stroke="${INK}" stroke-width="30"/>` +
  `<rect x="540" y="630" width="968" height="105" rx="50" fill="${CAP_DARK}" stroke="${INK}" stroke-width="30"/>` +
  `<ellipse cx="1024" cy="345" rx="60" ry="45" fill="${CAP_DARK}" stroke="${INK}" stroke-width="30"/>` +
  `</svg>`;
