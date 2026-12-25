/**
 * A fight as only its art: the film's patches (battles.ts, PATCHES) that take
 * away what a player reads and a viewer can't, and leave each fighter one soft
 * shadow under its feet.
 */
import type { Patches } from "../../app-store/preview/battles";

export const BARE_FIGHT: Patches = {
  "battle-text.ts": [
    [
      "  if (!metrics) {",
      "  label.setVisible(false);\n  if (!metrics) {",
      "a floating word",
    ],
  ],
  "raid-gloomshade-art.ts": [
    ["iy = c.y - w.radius - 4;", "iy = -9999;", "Inkpurr's jump arrow"],
    [
      "if ((revealed || exposed) && !dead) {",
      "if (false) {",
      "the ring and arrow on the real Inkpurr",
    ],
  ],
  "battle/passive-marks.ts": [
    [
      "export function drawPassiveCount(fx, at, count) {",
      "export function drawPassiveCount(fx, at, count) {\n  return;",
      "a passive's count under a fighter",
    ],
  ],
  "battle/arena-scene.ts": [
    [
      "g.lineStyle(4, 16723533, 0.95 * shown)",
      "g.lineStyle(4, 16723533, 0)",
      "your ring, low on health",
    ],
    ["0.8 : 0.55) * shown", "0.8 : 0.55) * 0", "the ring round the feet"],
    [
      "g.lineStyle(4, teamColor(team), 0.35)",
      "g.lineStyle(4, teamColor(team), 0)",
      "the line between two teammates",
    ],
    [
      "if (markLit > 0 && markShown)",
      "if (false)",
      "the target of a combo's mark",
    ],
    [
      ".fillCircle(x - 18 + i * 10, y - 60 - jump, 4)",
      ".fillCircle(x - 18 + i * 10, y - 60 - jump, 0)",
      "the status dots",
    ],
    [
      '(s) => s.kind === "float" && s.until > serverTime',
      "() => false",
      "Black Ice's ring under a sliding fighter",
    ],
  ],
};
