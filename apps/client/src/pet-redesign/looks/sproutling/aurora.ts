import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, fill, lit, stroke } from "../../kit";
import { HEAD_X, NEAR_ARM } from "../../sproutling-place";
import { put } from "../around";
import { star } from "../gems";
import type { LookDraw, SkinLook } from "../look";
import { band, scatter } from "./wrap";

const VIOLET = "#b56cff";
/** A veil of northern light, from its petal at (0, 0) down along y. */
function veil(p: BodyPaint, name: string, l: number, w: number) {
  const id = p.id(`l-${name}`);
  const [green, violet, pink] = [p.c.accent, p.c.body2 ?? VIOLET, p.c.trim];
  // Its hem hangs in folds.
  const d = `M-2 0C${f(-w * 0.9)} ${f(l * 0.2)} ${f(-w * 0.5)} ${f(l * 0.6)} ${f(-w)} ${f(l * 0.94)}Q${f(-w * 0.7)} ${f(l * 1.06)} ${f(-w * 0.36)} ${f(l * 0.96)}Q0 ${f(l * 1.08)} ${f(w * 0.34)} ${f(l * 0.96)}Q${f(w * 0.7)} ${f(l * 1.04)} ${f(w)} ${f(l * 0.9)}C${f(w * 0.8)} ${f(l * 0.56)} ${f(w * 0.9)} ${f(l * 0.2)} 2 0Z`;
  return (
    `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lit(green, 0.4)}"/><stop offset=".45" stop-color="${p.c.body}"/><stop offset=".78" stop-color="${violet}"/><stop offset="1" stop-color="${pink}"/></linearGradient>` +
    `<path d="${d}" fill="url(#${id})"/>` +
    stroke(
      `M0 ${f(l * 0.06)}C${f(-w * 0.4)} ${f(l * 0.4)} ${f(-w * 0.1)} ${f(l * 0.6)} ${f(-w * 0.36)} ${f(l * 0.9)}M0.6 ${f(l * 0.06)}C${f(w * 0.5)} ${f(l * 0.4)} ${f(w * 0.2)} ${f(l * 0.6)} ${f(w * 0.34)} ${f(l * 0.9)}`,
      "#ffffff",
      1.3,
      0.65,
    ) +
    stroke(d, p.line, 1.6)
  );
}
/** Its veils: how far each swings from straight down, how long, how wide. */
interface Veils {
  x: number;
  y: number;
  at: readonly (readonly [turn: number, long: number, wide: number])[];
}
const VEILS: Record<BodyView, Veils> = {
  front: {
    x: 50,
    y: 40,
    at: [
      [50, 50, 8],
      [-50, 50, 8],
      [34, 54, 8],
      [-34, 54, 8],
    ],
  },
  front3q: {
    x: 53,
    y: 40,
    at: [
      [42, 48, 7],
      [-46, 50, 8],
      [-31, 54, 9],
    ],
  },
  side: {
    x: 57,
    y: 40,
    at: [
      [-44, 48, 8],
      [-27, 53, 9],
    ],
  },
  back3q: {
    x: 54,
    y: 41,
    at: [
      [34, 47, 8],
      [-32, 46, 8],
      [17, 48, 8.6],
      [-15, 48, 8.6],
      [1, 48, 8],
    ],
  },
  back: {
    x: 50,
    y: 41,
    at: [
      [34, 47, 8.4],
      [-34, 47, 8.4],
      [17, 49, 8.8],
      [-17, 49, 8.8],
      [0, 49, 8],
    ],
  },
};
/** A petal cut from crystal, its foot at (0, 0), up along -y. */
function crystal(p: BodyPaint, l: number, w: number, c: string) {
  const d = `M0 0L${-w} ${f(-l * 0.42)}L${f(-w * 0.62)} ${f(-l * 0.74)}L0 ${-l}L${f(w * 0.62)} ${f(-l * 0.74)}L${w} ${f(-l * 0.42)}Z`;
  return (
    fill(d, lit(c, 0.3)) +
    fill(
      `M0 0L${-w} ${f(-l * 0.42)}L${f(-w * 0.62)} ${f(-l * 0.74)}L0 ${f(-l * 0.56)}Z`,
      lit(c, 0.62),
    ) +
    fill(
      `M${f(-w * 0.62)} ${f(-l * 0.74)}L0 ${-l}L0 ${f(-l * 0.56)}Z`,
      "#ffffff",
      0.9,
    ) +
    fill(
      `M0 0L${w} ${f(-l * 0.42)}L${f(w * 0.62)} ${f(-l * 0.74)}L0 ${f(-l * 0.56)}Z`,
      deep(c),
      0.42,
    ) +
    stroke(
      `M0 0V${f(-l * 0.56)}L${f(-w * 0.62)} ${f(-l * 0.74)}M0 ${f(-l * 0.56)}L${f(w * 0.62)} ${f(-l * 0.74)}`,
      "#ffffff",
      0.8,
      0.8,
    ) +
    stroke(d, p.line, 1.6)
  );
}
/** The crystal flower, open on its head: (0, 0) its foot. */
function flower(p: BodyPaint) {
  const violet = p.c.body2 ?? VIOLET;
  const at = (turn: number, l: number, w: number, c: string) =>
    put(crystal(p, l, w, c), 0, 0, { turn });
  return (
    at(0, 34, 6.4, violet) +
    at(-30, 31, 6.4, p.c.body) +
    at(30, 31, 6.4, p.c.body) +
    at(-62, 26, 6, p.c.accent) +
    at(62, 26, 6, p.c.accent) +
    at(-15, 24, 5.4, p.c.trim) +
    at(15, 24, 5.4, p.c.trim) +
    at(-42, 17, 5, violet) +
    at(42, 17, 5, violet) +
    at(0, 15, 5, "#ffffff") +
    `<path d="M-8 -2Q0 -6 8 -2Q6 3.6 0 3.8Q-6 3.6 -8 -2Z" fill="${lit(p.c.accent, 0.2)}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>`
  );
}

/** Aurora Bloom: a crystal flower whose petals trail down as northern light. */
const draw: LookDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const v = VEILS[view];
  const x = HEAD_X[view];
  return {
    back: v.at
      .map(([turn, l, w], i) =>
        put(veil(p, `veil${i}`, l, w), v.x, v.y, { turn }),
      )
      .join(""),
    backOver: behind ? (NEAR_ARM[view] ?? "body") : undefined,
    body: {
      // The sky's own ribbons round it, and a few stars.
      marks:
        band(view, -24, -10, lit(p.c.accent, 0.45)) +
        band(view, -42, -26, p.c.body2 ?? VIOLET) +
        band(view, -26, -23, "#ffffff") +
        scatter(
          view,
          [
            [66, 40],
            [-62, 44],
            [94, 16],
            [-92, 18],
            [30, 60],
            [-24, 62],
          ],
          (i) => star(i % 2 ? 2 : 2.8, "#ffffff"),
        ),
      tail: behind ? "" : undefined,
    },
    instead: { top: "" },
    top: put(flower(p), x, 39.6),
  };
};
const foot = (view: BodyView) => [HEAD_X[view], 39.6] as const;
export const auroraBloom: SkinLook = {
  draw,
  pivot: {
    front: foot("front"),
    front3q: foot("front3q"),
    side: foot("side"),
    back3q: foot("back3q"),
    back: foot("back"),
  },
};
