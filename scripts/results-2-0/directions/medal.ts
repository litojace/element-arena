/**
 * A big moment's medal: a cut stone in a metal rim, lit from above, its
 * number on the stone. One drawing for a level, a rank, a tier.
 */
const RIM = "M32 2 58 16 58 46 32 62 6 46 6 16Z",
  STONE = "M32 9 52 20 52 43 32 55 12 43 12 20Z";
/** The stone's six cuts round its table, light at the top left. */
const CUTS: [string, string, number][] = [
  ["M32 9 52 20 45 24 32 17Z", "#fff", 0.34],
  ["M12 20 32 9 32 17 19 24Z", "#fff", 0.58],
  ["M12 20 19 24 19 40 12 43Z", "#fff", 0.2],
  ["M52 20 52 43 45 40 45 24Z", "#000", 0.16],
  ["M12 43 19 40 32 47 32 55Z", "#000", 0.26],
  ["M52 43 32 55 32 47 45 40Z", "#000", 0.42],
];
export const medal = (color: string, mark: string) =>
  `<svg class="rx-medal" viewBox="0 0 64 68" aria-hidden="true"><defs><linearGradient id="rx-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf3dc"/><stop offset=".45" stop-color="#cdbd9d"/><stop offset="1" stop-color="#6d604c"/></linearGradient></defs><path d="${RIM}" transform="translate(0 4)" fill="#08060c" opacity=".55"/><path d="${RIM}" fill="url(#rx-rim)" stroke="#15120f" stroke-width="1.6" stroke-linejoin="round"/><path d="${STONE}" style="fill:${color}" stroke="#15120f" stroke-width="1.2" stroke-linejoin="round"/>${CUTS.map(([d, fill, o]) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`).join("")}<text x="32" y="40.5" text-anchor="middle">${mark}</text></svg>`;
