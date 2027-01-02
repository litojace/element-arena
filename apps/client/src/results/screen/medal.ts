/**
 * A big moment's medal: a cut stone in a metal rim, lit from above, its
 * number (or its picture) on the stone. One drawing for a level, a rank, a
 * tier; a PvP rank wears its own badge instead. Its metal is the one gradient `medalMetal` puts on the page.
 */
import { menuIcon } from "../../menu-icons";
import { esc } from "../../ui/components";
import type { Moment } from "../end/view";
import { rankBadge } from "../../art/rank-badge";

const RIM = "M32 2 58 16 58 46 32 62 6 46 6 16Z",
  STONE = "M32 9 52 20 52 43 32 55 12 43 12 20Z";
/** The stone's six cuts round its table, light at the top left. */
const CUTS: readonly [path: string, fill: string, opacity: number][] = [
  ["M32 9 52 20 45 24 32 17Z", "#fff", 0.34],
  ["M12 20 32 9 32 17 19 24Z", "#fff", 0.58],
  ["M12 20 19 24 19 40 12 43Z", "#fff", 0.2],
  ["M52 20 52 43 45 40 45 24Z", "#000", 0.16],
  ["M12 43 19 40 32 47 32 55Z", "#000", 0.26],
  ["M52 43 32 55 32 47 45 40Z", "#000", 0.42],
];
const cuts = CUTS.map(
  ([d, fill, o]) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`,
).join("");
const METAL = "rx-metal";
export const medalMetal = `<svg class="rx-metal-defs" width="0" height="0" aria-hidden="true"><linearGradient id="${METAL}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf3dc"/><stop offset=".45" stop-color="#cdbd9d"/><stop offset="1" stop-color="#6d604c"/></linearGradient></svg>`;

/** The stone's own mark: words shrink to stay on its table. */
const mark = (m: Exclude<Moment["mark"], { rank: string }>) =>
  "icon" in m
    ? `<svg x="19" y="19" width="26" height="26" class="rx-medal-icon">${menuIcon(m.icon)}</svg>`
    : `<text x="32" y="40.5" text-anchor="middle" data-long="${m.text.length > 2}">${esc(m.text)}</text>`;

export const medal = ({ color, mark: own }: Moment) =>
  "rank" in own
    ? `<span class="rx-medal is-rank">${rankBadge(own.rank, "full")}</span>`
    : `<svg class="rx-medal" viewBox="0 0 64 68" aria-hidden="true"><path d="${RIM}" transform="translate(0 4)" fill="#08060c" opacity=".55"/><path d="${RIM}" fill="url(#${METAL})" stroke="#15120f" stroke-width="1.6" stroke-linejoin="round"/><path d="${STONE}" style="fill:${esc(color)}" stroke="#15120f" stroke-width="1.2" stroke-linejoin="round"/>${cuts}${mark(own)}</svg>`;
