import { PROPORTIONS } from "../../../../art/creature-scale";
import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";
import { knitRoll } from "./knit";

/** A knitted scarf: what goes round the neck, and the ends that hang from it. */
const n = (v: number) => +v.toFixed(1);
/** Round the neck, under the chin or under the nape, `low` further down. */
const ROUND: Record<RedesignView, readonly Pt[]> = {
  down: [
    [72, 111],
    [85, 118],
    [100, 120],
    [115, 118],
    [128, 111],
  ],
  left: [
    [75, 111],
    [87, 118.4],
    [100, 120],
    [113, 117.6],
    [125, 111],
  ],
  up: [
    [72, 111],
    [85, 117],
    [100, 119],
    [115, 117],
    [128, 111],
  ],
};
/** Its line round the neck, `low` further down and `past` it on each side. */
export const roundNeck = (dir: RedesignView, low = 0, past = 0) =>
  smooth(
    ROUND[dir].map(([x, y], i): Pt => [x + (past * (i - 2)) / 2, y + low]),
    false,
  );
export interface End {
  /** Where it comes out of the scarf. */
  at: Pt;
  long: number;
  wide: number;
  /** How far its foot swings to the viewer's right. */
  lean?: number;
}
export interface Yarn {
  cloth: Fabric;
  ink: string;
  /** Ribs along an end: how many hollows. */
  ribs: number;
  /** The fringe's length; none without. */
  fringe?: number;
}
/** One hanging end: straight down by its own weight, knitted, fringed. */
export const scarfEnd = (
  k: Kit,
  name: string,
  { at: [x, y], long, wide, lean = 0 }: End,
  { cloth, ink, ribs, fringe = 0 }: Yarn,
) => {
  const half = wide / 2,
    foot = y + long;
  /** A line down it, `u` across (-1 to 1). */
  const down = (u: number, to = 1) =>
    `M${n(x + u * half * 0.86)} ${n(y)}Q${n(x + u * half + lean * 0.3)} ${n(y + long * 0.5 * to)} ${n(x + u * half + lean * to)} ${n(y + long * to)}`;
  const threads = Array.from(
    { length: ribs + 1 },
    (_, i) => (i / ribs) * 1.72 - 0.86,
  );
  const tassels = threads
    .map(
      (u) =>
        `M${n(x + lean + u * half)} ${n(foot)}q${n(u * 0.8)} ${n(fringe * 0.5)} ${n(u * 0.4)} ${n(fringe)}`,
    )
    .join("");
  const hollows = Array.from(
    { length: ribs },
    (_, i) => ((i + 0.5) / ribs) * 2 - 1,
  );
  return (
    (fringe
      ? line(tassels, ink, wide / ribs + 2) +
        line(tassels, cloth.base, wide / ribs - 0.6)
      : "") +
    k.form(
      `${down(-1)}L${n(x + half + lean)} ${n(foot)}Q${n(x + half + lean * 0.3)} ${n(y + long * 0.5)} ${n(x + half * 0.86)} ${n(y)}Z`,
      clothFill(k, name, cloth, [x - half, y, x + half + lean, foot]),
      line(hollows.map((u) => down(u)).join(""), cloth.deep, 1.3, 0.6) +
        line(down(-0.72), cloth.light, 1.3, 0.8) +
        // The shade of what it hangs from.
        line(
          `M${n(x - half - 2)} ${n(y + 5)}H${n(x + half + 2)}`,
          cloth.deep,
          6,
          0.4,
        ),
    )
  );
};
/** The loop round the neck, `wide` tall. */
export const scarfLoop = (
  dir: RedesignView,
  { cloth, ink }: Yarn,
  wide: number,
  {
    low = 0,
    past = 0,
    rib,
  }: { low?: number; past?: number; rib?: readonly [number, number] } = {},
) => knitRoll(roundNeck(dir, low, past), cloth, ink, wide, rib);

/**
 * What is round the neck, drawn on the head's layer: over the arms and under
 * the chin. The head has a scale of its own, so it is put back to the body's.
 */
export const underChin = (worn: string) => {
  const { body, head } = PROPORTIONS,
    s = body.s / head.s,
    shift = (at: "cx" | "cy") =>
      (body[at] * (1 - body.s) - head[at] * (1 - head.s)) / head.s;
  return `<g transform="matrix(${s.toFixed(4)} 0 0 ${s.toFixed(4)} ${shift("cx").toFixed(3)} ${shift("cy").toFixed(3)})">${worn}</g>`;
};
