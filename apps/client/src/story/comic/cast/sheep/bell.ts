/** The bell it wears on a cord, at the foot of its neck. Its joint: where
 *  the cord holds it. */
import { form, line, n, oval, path } from "./brush";
import type { SheepLook } from "./look";

/** (One end goes up behind its chin, the other into its wool.) */
const CORD = "M-8 -4.7C-5 -1.2 3 1.4 10 -10.6";

/** The ring that holds the bell: round the cord, its back half behind. */
const RING = { rx: 1.9, ry: 3.2, y: -0.4 };
function ring(half: "back" | "front", k: SheepLook) {
  const { rx, ry, y } = RING,
    d = `M0 ${n(y - ry)}A${rx} ${ry} 0 0 ${half === "front" ? 0 : 1} 0 ${n(y + ry)}`;
  return (
    line(d, k.ink, 3) + line(d, half === "front" ? "#f6cb62" : "#c98d2e", 1.5)
  );
}
/** How far under the cord the bell's top is, and its size. */
const HANGS = { y: 2.9, size: 0.86 };

export const bell = (k: SheepLook, width: number) =>
  ring("back", k) +
  // (Wider than a line: the cord's own edge keeps these widths.)
  line(CORD, k.ink, 4.6) +
  line(CORD, "#c9564c", 2.3) +
  line("M-6 -3.2C-2 -.6 3 -1 6.6 -4.4", "#f09a86", 0.9, 'opacity=".8"') +
  ring("front", k) +
  `<g transform="translate(0 ${HANGS.y}) scale(${HANGS.size})">${
    form(
      "bell",
      "M-1.7 0C-1.7 -1.7 1.7 -1.7 1.7 0C4 .8 4.2 3.6 4.5 6.4C4.7 7.4 5.3 7.6 5.3 8.4C5.3 9.3 -5.3 9.3 -5.3 8.4C-5.3 7.6 -4.7 7.4 -4.5 6.4C-4.2 3.6 -4 .8 -1.7 0Z",
      "url(#brass)",
      line("M-4.8 6.9Q0 8 4.8 6.9", "#8a5518", 0.9, 'opacity=".7"') +
        line("M-2.5 2.2Q-3.1 4 -3.2 5.6", "#fffbe0", 1.2, 'opacity=".9"'),
      k.ink,
      width,
    ) +
    oval(
      0,
      9.9,
      1.5,
      1.3,
      "#8a5518",
      `stroke="${k.ink}" stroke-width="${width * 0.8}"`,
    )
  }</g>`;

/** A lock of its chest over the cord's end, that comes out of the wool round
 *  it: whole where the cord goes in, gone at its back. */
export function cordLock(k: SheepLook) {
  const x = -11,
    y = -6.6,
    r = 5.6;
  return (
    `<linearGradient id="emerges" gradientUnits="userSpaceOnUse" x1="${n(x - r)}" y1="${n(y - r * 0.6)}" x2="${n(x - r * 0.2)}" y2="${n(y + r * 0.1)}"><stop offset=".15" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>` +
    `<mask id="lock-over" maskUnits="userSpaceOnUse" x="-20" y="-16" width="20" height="20"><rect x="-20" y="-16" width="20" height="20" fill="url(#emerges)"/></mask>` +
    `<g mask="url(#lock-over)">${
      path(
        `M${n(x - r)} ${y + 1.2}A${r} ${r} 0 0 0 ${n(x + r)} ${y + 1.2}V${y}H${n(x - r)}Z`,
        k.wool.under,
        'opacity=".34"',
      ) +
      oval(x, y, r, r, "url(#lock)") +
      oval(x, y, r, r, k.wool.under, 'opacity=".1"') +
      line(
        `M${n(x + r * 0.35)} ${n(y - r * 0.62)}A${n(r * 0.72)} ${n(r * 0.72)} 0 0 1 ${n(x - r * 0.1)} ${n(y + r * 0.7)}`,
        k.wool.curl,
        1.15,
        'opacity=".8"',
      )
    }</g>`
  );
}
