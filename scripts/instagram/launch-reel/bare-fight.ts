/**
 * A fight as only its art: the film's patches (battles.ts, PATCHES) that take
 * away what a player reads and a viewer can't, and leave each fighter one soft
 * shadow under its feet.
 */
import type { Patches } from "../../app-store/preview/battles";

/** The numbers that a hit or a healing floats up (battle-numbers.ts). */
const NUMBER = String.raw`/^[−+][\d.,]+$/`;

/** The first seat (battle-sim.ts, SEATS), which would bring the game server into
 * the film's spec. */
const LEAD = "me";

/**
 * Whose hits still tell what they took: everybody's, or all but the first
 * seat's, who stands under the film's own words. A healing always tells.
 */
export type Numbers = "all" | "but-lead";

/** The fight without words, and without numbers unless `numbers` asks for them. */
export const bareFight = (numbers?: Numbers): Patches => ({
  ...(numbers === "but-lead"
    ? {
        "battle/scene-events.ts": [
          [
            "const number = battleNumber(event);",
            `const number = event.kind === "hit" && event.target === "${LEAD}" ? null : battleNumber(event);`,
            "the number of a hit",
          ],
        ],
      }
    : {}),
  "battle-text.ts": [
    [
      "  if (!metrics) {",
      numbers
        ? `  if (!${NUMBER}.test(text)) label.setVisible(false);\n  if (!metrics) {`
        : "  label.setVisible(false);\n  if (!metrics) {",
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
      "if (link) drawTeamLink(",
      "if (false) drawTeamLink(",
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
});
