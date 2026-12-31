import { dot, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";
import { GOLD, INK, PATINA } from "./cloth";

/** Where the belt goes round, from its upper edge to its lower one. */
export const BELT = [141, 147.4] as const;
/** The sash wound round the waist, two turns of it. */
export const belt = (k: Kit, on: Drape) => {
  const [top, foot] = BELT;
  return (
    k.form(
      on.band(top, foot),
      clothFill(k, "belt", PATINA, [72, 142, 130, 146]),
      line(on.level((top + foot) / 2), PATINA.deep, 1.1, 0.8) +
        line(on.level(top + 1.2), PATINA.light, 0.9, 0.7),
      { outline: "" },
    ) +
    line(on.level(top), INK, 1.5) +
    line(on.level(foot), INK, 1.5)
  );
};
/** Its end, hanging from the belt to the hem: broad, and fringed. */
export const hanging = (
  k: Kit,
  name: string,
  [x, y]: Pt,
  { width = 13, foot = 166, lean = 0 } = {},
) => {
  const half = width / 2,
    l = x - half,
    r = x + half,
    at = foot + lean;
  const shape = `M${l} ${y}Q${x} ${y + 1.6} ${r} ${y}L${r + 1.2 + lean} ${at}Q${x + lean} ${at + 2.4} ${l - 1.2 + lean} ${at}Z`;
  const level = (v: number) =>
    smooth(
      [
        [l - 2, v],
        [x + lean / 2, v + 1.6],
        [r + 2, v],
      ],
      false,
    );
  const fringe = Array.from({ length: 6 }, (_, i) => {
    const at = l + ((i + 0.5) * width) / 6 + lean;
    return `M${at.toFixed(1)} ${foot - 3.4}V${foot + 3}`;
  }).join("");
  return k.form(
    shape,
    clothFill(k, name, PATINA, [l, 150, r, 152]),
    fold(
      k,
      `${name}f`,
      [
        [x + half * 0.4, y],
        [x + half * 0.46, (y + foot) / 2],
        [x + half * 0.5, foot + 3],
      ],
      4,
      PATINA,
      { depth: 0.6 },
    ) +
      line(level(foot - 8.6) + level(foot - 5), GOLD, 1.1) +
      line(fringe, PATINA.deep, 1, 0.85),
  );
};
/** The bronze clasp that holds it: the star in the middle of a drum. */
export const clasp = (k: Kit, x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="5.6" fill="${k.radial(
    "clasp",
    [x - 1.6, y - 2, 7],
    [
      [0, "#fff3b8"],
      [0.5, "#f0b948"],
      [1, "#a86a1c"],
    ],
  )}" stroke="${INK}" stroke-width="1.7"/>` +
  line(
    [0, 45, 90, 135]
      .map((turn) => {
        const a = (turn * Math.PI) / 180,
          dx = +(Math.cos(a) * 3.6).toFixed(2),
          dy = +(Math.sin(a) * 3.6).toFixed(2);
        return `M${x - dx} ${y - dy}L${x + dx} ${y + dy}`;
      })
      .join(""),
    "#8a4f14",
    1.1,
  ) +
  dot(x, y, 1.5, 1.5, "#fff3b8");
