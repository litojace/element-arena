import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, lit, stroke } from "../../kit";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { isBehind, mane, type Quill } from "./mane";

/** Its fire's three heats, from the edge in. */
const HEAT = ["#e4471a", "#ff9a24", "#ffe27a"] as const;
const ROCK = "#4a2a2c";
/** A tongue of fire from (0, 0), `l` up, its tip licking to one side. */
const tongue = (l: number, h: number, lick: number) =>
  `M${-h * 0.7} 3C${f(-h * 1.7)} ${f(-l * 0.3)} ${f(-h * 0.5 - lick * 0.3)} ${f(-l * 0.6)} ${f(lick)} ${-l}C${f(lick * 0.4 + h * 0.5)} ${f(-l * 0.76)} ${f(h * 1.9)} ${f(-l * 0.42)} ${f(h * 0.7)} 3Z`;
const flame = (p: BodyPaint, l: number, h: number, lick: number, heats = 3) =>
  fill(tongue(l, h, lick), HEAT[0]) +
  stroke(tongue(l, h, lick), p.line, 1.6) +
  fill(tongue(l * 0.74, h * 0.68, lick * 0.66), HEAT[1]) +
  (heats > 2 ? fill(tongue(l * 0.44, h * 0.4, lick * 0.36), HEAT[2]) : "");
const quill =
  (p: BodyPaint): Quill =>
  (row, i) =>
    row > 0
      ? flame(p, 15, 4.8, i % 2 ? 2.4 : -2.4, 2)
      : flame(p, 15 + (i % 3) * 2, 5.4, i % 2 ? 4 : -2);
/** The great flame on its crown: five tongues, the middle one tallest. */
const CREST = [
  [-13, 1, 19, -34, -4],
  [13, 1, 19, 34, 4],
  [-7, 0, 26, -14, -5],
  [8, 0, 25, 17, 5],
  [0, 2, 34, 1, 5],
] as const;
const AT: Record<
  BodyView,
  readonly [x: number, y: number, sx: number, turn: number]
> = {
  front: [50, 40, 1, 0],
  front3q: [47.6, 40, 0.96, 5],
  side: [51, 40, 0.86, 12],
  back3q: [52, 33, 0.94, 4],
  back: [50, 33, 1, 0],
};
const crest = (p: BodyPaint, view: BodyView) => {
  const [x, y, sx, turn] = AT[view];
  return put(
    CREST.map(([dx, dy, l, lean, lick]) =>
      put(flame(p, l, 7, lick), dx, dy, { turn: lean }),
    ).join(""),
    x,
    y,
    { sx, sy: 1, turn },
  );
};
/** A plate of cooled lava, cracked, the fire under it; (0, 0) its middle. */
const plate = (p: BodyPaint, r: number) => {
  const d = `M${-r} ${f(r * 0.3)}C${-r} ${f(-r * 0.6)} ${f(-r * 0.4)} ${f(-r * 0.9)} 0 ${f(-r * 0.9)}C${f(r * 0.5)} ${f(-r * 0.9)} ${r} ${f(-r * 0.5)} ${r} ${f(r * 0.3)}L${f(r * 0.4)} ${f(r * 0.66)}L0 ${f(r * 0.4)}L${f(-r * 0.4)} ${f(r * 0.7)}Z`;
  return (
    fill(d, ROCK) +
    fill(
      `M${f(-r * 0.74)} ${f(-r * 0.2)}C${f(-r * 0.6)} ${f(-r * 0.6)} ${f(-r * 0.2)} ${f(-r * 0.7)} ${f(r * 0.2)} ${f(-r * 0.66)}L0 ${f(-r * 0.3)}Z`,
      lit(ROCK, 0.3),
    ) +
    stroke(
      `M${f(-r * 0.1)} ${f(-r * 0.84)}L${f(r * 0.14)} ${f(-r * 0.3)}L${f(-r * 0.14)} ${f(r * 0.3)}M${f(r * 0.14)} ${f(-r * 0.3)}L${f(r * 0.72)} ${f(-r * 0.04)}`,
      HEAT[1],
      1.7,
    ) +
    stroke(d, p.line, 1.6)
  );
};
/** Where its plates lie: shoulders, then paws. */
const SHOULDERS: Partial<
  Record<BodyView, Partial<Record<"armL" | "armR", readonly [number, number]>>>
> = {
  front: { armL: [35, 77], armR: [65, 77] },
  front3q: { armR: [55.6, 77.6] },
  side: { armL: [49.6, 77.6] },
};
const PAWS: Record<
  BodyView,
  Record<"footL" | "footR", readonly [number, number]>
> = {
  front: { footL: [42, 87], footR: [58, 87] },
  front3q: { footL: [41, 87], footR: [56, 87.4] },
  side: { footL: [44.6, 87.4], footR: [58.6, 87] },
  back3q: { footL: [42, 87], footR: [59, 87] },
  back: { footL: [42, 87], footR: [58, 87] },
};
const armor = (
  p: BodyPaint,
  at: Partial<Record<string, readonly [number, number]>>,
  r: number,
) =>
  Object.fromEntries(
    Object.entries(at).map(([part, xy]) => [
      part,
      put(plate(p, r), xy![0], xy![1]),
    ]),
  );
/** The rock of its back, glowing where it has cracked, under the flames. */
const crackle = (x: number) =>
  stroke(
    `M${x - 17} 58L${x - 9} 64L${x - 11} 74M${x - 9} 64L${x} 60L${x + 3} 74M${x} 60L${x + 9} 65L${x + 17} 58M${x + 9} 65L${x + 11} 73`,
    HEAT[1],
    3.4,
  ) +
  stroke(
    `M${x - 17} 58L${x - 9} 64L${x - 11} 74M${x - 9} 64L${x} 60L${x + 3} 74M${x} 60L${x + 9} 65L${x + 17} 58M${x + 9} 65L${x + 11} 73`,
    HEAT[2],
    1.4,
  );
/** Its flames from behind stop short of its loins: the rock shows there. */
const UPPER = [
  [55, 21, 5],
  [46, 21, 5],
  [37, 17, 4],
  [29, 9, 2],
] as const;

/** Inferno Mane: a mane of fire in three heats, cooled lava for armor. */
const draw: LookDraw = (p, view) => {
  const behind = isBehind(view);
  const x = view === "back3q" ? 52 : 50;
  return {
    body: {
      quiff: behind ? undefined : "",
      quills: behind
        ? mane(p, view, quill(p), {
            rows: [],
            base: mix(ROCK, deep(ROCK), 0.3),
          }) +
          `<circle cx="${x}" cy="55" r="24" fill="none" stroke="${p.line}" stroke-width="1.4"/>` +
          crackle(x) +
          UPPER.map(([y, half, n], row) =>
            Array.from({ length: n }, (_, i) => {
              const out = (2 * i) / (n - 1) - 1;
              return put(
                quill(p)(row + 1, i),
                x + out * half,
                y - Math.abs(out) * 1.6,
                { turn: 180 - out * 36 },
              );
            }).join(""),
          ).join("")
        : mane(p, view, quill(p), { base: HEAT[0] }),
    },
    on: {
      ...armor(p, PAWS[view], 5.4),
      ...armor(p, SHOULDERS[view] ?? {}, 6.8),
    },
    top: crest(p, view),
    // Its brow and ears are nearer than the fire on its crown.
    topUnder: behind ? "quills" : undefined,
  };
};
const foot = (view: BodyView) => [AT[view][0], AT[view][1] + 1] as const;
export const inferno: SkinLook = {
  draw,
  pivot: {
    front: foot("front"),
    front3q: foot("front3q"),
    side: foot("side"),
    back3q: foot("back3q"),
    back: foot("back"),
  },
};
