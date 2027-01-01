import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { CROWN } from "../../leaf";
import { NEAR_ARM } from "../../sproutling-place";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { band, below, scatter } from "./wrap";

const LAMP = "#e9ff7a";
/** A wing case from its hinge at (0, 0), hanging down along y. */
function wingCase(p: BodyPaint, name: string) {
  const c = deep(mix(p.c.body, "#1c2150", 0.5));
  const d = "M-2 -3C6 -7 15 -1 16 11C17 24 11 35 3 38C-3 31 -6 10 -2 -3Z";
  return form(
    p,
    name,
    d,
    lit(c, 0.16),
    fill("M4 -6C14 2 14 26 2 40H20V-6Z", c, 0.9) +
      stroke("M1.6 0C0 12 1 26 4 35", lit(c, 0.5), 1.4, 0.8) +
      stroke("M5 -1.6C10 0 12.4 5 12.8 10", "#ffffff", 2, 0.5) +
      [
        [7, 9, 2.6],
        [9.6, 18, 2],
        [6.4, 26, 1.5],
      ]
        .map(([x, y, r]) => oval(x!, y!, r!, r! * 1.1, LAMP, 0.95))
        .join(""),
    { w: 1.9 },
  );
}
/** The thin wing folded under it. */
function thinWing(p: BodyPaint) {
  const d = "M0 0C10 -4 20 6 21 20C21.6 32 14 40 8 41C2 30 -3 12 0 0Z";
  return (
    fill(d, "#d5ecff", 0.92) +
    stroke(
      "M2 3C8 12 12 26 10 38M4 4C14 10 18 20 17 32M10 14L17 16",
      "#86acd9",
      1.1,
      0.9,
    ) +
    stroke(d, p.line, 1.6)
  );
}
/** Its cases, half open: hinge, how far each has swung out, how wide it looks. */
const CASES: Record<
  BodyView,
  readonly (readonly [number, number, number, number])[]
> = {
  // x, y, swing, width (below 0 mirrored)
  front: [
    [37, 50, 44, -1.06],
    [63, 50, 44, 1.06],
  ],
  front3q: [
    [38, 51, 36, -0.7],
    [66, 49, 38, 1],
  ],
  side: [
    [64, 48, 46, 0.7],
    [61, 49, 22, 1.06],
  ],
  back3q: [
    [60, 47, 34, 0.84],
    [53, 47, 36, -1.1],
  ],
  back: [
    [46.6, 47, 34, -1.1],
    [53.4, 47, 34, 1.1],
  ],
};
/** The lamp of its belly: lit segments all round, brightest at the back. */
const lamp = (p: BodyPaint, view: BodyView) =>
  below(view, -10, "#f7ffb0") +
  below(view, -34, LAMP) +
  below(view, -58, "#b9f25c") +
  band(view, -12, -8, mix(p.c.body, p.line, 0.5)) +
  band(view, -36, -32.6, mix("#86b83a", p.line, 0.25));
/** Its tail: the lamp's round end. */
function glowTail(p: BodyPaint, view: BodyView) {
  if (view === "front") return undefined;
  const from = view === "back" || view === "back3q";
  const [x, y] = from ? [view === "back" ? 50 : 60, 78.6] : [76, 77];
  return (
    `<ellipse cx="${x}" cy="${y}" rx="6.6" ry="5.8" fill="${LAMP}" stroke="${p.line}" stroke-width="1.7"/>` +
    oval(x + 0.6, y + 1.8, 4.6, 2.8, "#a9e34b", 0.75) +
    oval(x - 1.8, y - 2, 2.4, 1.7, "#ffffff", 0.95)
  );
}
/** Two short feelers, curled, each with a spark at its tip. */
function feelers(p: BodyPaint, view: BodyView) {
  const { x } = CROWN[view];
  const lean = view === "side" ? -4 : view === "front3q" ? -2 : 0;
  const one = (dir: 1 | -1) => {
    const [tx, ty] = [x + dir * 13 + lean, 23];
    const d = `M${x + dir * 4} 41C${f(x + dir * 4)} 32 ${f(x + dir * 8 + lean)} 27 ${tx} ${ty}`;
    return (
      stroke(d, p.line, 4) +
      stroke(d, lit(p.c.body, 0.35), 1.8) +
      oval(tx, ty - 1, 7.6, 7.6, LAMP, 0.32) +
      `<circle cx="${tx}" cy="${ty - 1}" r="4.6" fill="${LAMP}" stroke="${p.line}" stroke-width="1.5"/>` +
      oval(tx - 1.3, ty - 2.6, 1.6, 1.2, "#ffffff")
    );
  };
  return `<g class="pet-sprout">${one(-1)}${one(1)}</g>`;
}
/** Small lights on its coat, like a night sky's. */
const LIGHTS = [
  [62, 40, 0],
  [-60, 42, 0],
  [96, 22, 0],
  [-100, 24, 0],
  [34, 58, 0],
] as const;

/** Firefly Night: its wing cases half open over folded wings, its lamp lit. */
const draw: LookDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const cases = CASES[view]
    .map(([x, y, swing, wide], i) =>
      put(
        put(thinWing(p), 0, 1, { turn: -swing + 14 }) +
          put(wingCase(p, `case${i}`), 0, 0, { turn: -swing }),
        x,
        y,
        { sx: wide, sy: 1 },
      ),
    )
    .join("");
  return {
    back: cases,
    backOver: behind ? (NEAR_ARM[view] ?? "body") : undefined,
    body: {
      marks:
        lamp(p, view) +
        scatter(view, LIGHTS, () => oval(0, 0, 1.3, 1.3, "#fff6b0", 0.95)),
      tail: glowTail(p, view),
    },
    instead: { top: feelers(p, view) },
  };
};
export const firefly: SkinLook = { draw };
