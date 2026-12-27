/**
 * A fight as only its art: the film's patches (battles.ts, PATCHES) that take
 * away what a player reads and a viewer can't, and leave each fighter one soft
 * shadow under its feet.
 */
import type { Patches } from "../../app-store/preview/battles";

/** The numbers that a hit or a healing floats up (battle-numbers.ts). */
const NUMBER = String.raw`/^[−+][\d.,]+$/`;

/**
 * The numbers a film keeps: what every hit took, but for the hits on those in
 * `quiet` (by seat, battle-sim.ts SEATS), and what every healing gave.
 */
export type Numbers = {
  quiet?: readonly string[];
  /** World units to the right that what each one's hits on a raid boss took
   * comes up, by seat: side by side, off its face, not all in one heap. */
  aside?: Readonly<Record<string, number>>;
};

/** The patches of where the numbers come from (scene-events.ts). */
function numbered({ quiet = [], aside = {} }: Numbers): Patches {
  const patches: Patches[string] = [];
  if (quiet.length)
    patches.push([
      "const number = battleNumber(event);",
      `const number = event.kind === "hit" && ${JSON.stringify(quiet)}.includes(event.target) ? null : battleNumber(event);`,
      "the number of a hit",
    ]);
  if (Object.keys(aside).length)
    patches.push([
      "event.x,\n      event.y - 45,\n      number.text,",
      `event.x + (event.target?.startsWith("raid-boss") ? ${JSON.stringify(aside)}[event.source] ?? 0 : 0),\n      event.y - 45,\n      number.text,`,
      "where the number of a hit comes up",
    ]);
  return patches.length ? { "battle/scene-events.ts": patches } : {};
}

/** The fight without words, and without numbers unless `numbers` asks for them. */
export const bareFight = (numbers?: Numbers): Patches => ({
  ...numbered(numbers ?? {}),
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
