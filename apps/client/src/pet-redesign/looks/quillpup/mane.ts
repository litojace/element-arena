import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, oval } from "../../kit";
import { mix } from "../../../pets/pet-colour";
import { QUIFF } from "../../quillpup-coat";
import { put, spotOn, type Ball, type Spot } from "../around";

/**
 * Quillpup's coat made of something else than quills: snow, flame, ice. Each
 * piece is drawn about (0, 0), its root, growing up some 13 long; it is laid
 * out where the body's own quills grow (quillpup-coat.ts).
 */
export type Quill = (row: number, i: number) => string;
interface Rim {
  x: number;
  y: number;
  from: number;
  to: number;
  sweep: number;
}
const RIM: Record<BodyView, Rim> = {
  front: { x: 50, y: 57, from: -208, to: 28, sweep: 0 },
  front3q: { x: 53, y: 57, from: -168, to: 56, sweep: 8 },
  side: { x: 54, y: 58, from: -126, to: 74, sweep: 16 },
  back3q: { x: 52, y: 55, from: -214, to: 34, sweep: 0 },
  back: { x: 50, y: 55, from: -214, to: 34, sweep: 0 },
};
/** The rows on its back: height, half width, how many. */
const ROWS = [
  [67, 17, 4],
  [58, 21.4, 5],
  [48.6, 22, 5],
  [39, 18, 4],
  [30, 9, 2],
] as const;
const RAD = Math.PI / 180;
export const isBehind = (view: BodyView): view is "back" | "back3q" =>
  view === "back" || view === "back3q";
export function mane(
  p: BodyPaint,
  view: BodyView,
  quill: Quill,
  {
    n = 13,
    root = 21,
    size = 1,
    rows = ROWS as readonly (readonly number[])[],
    base = "",
    /** From behind: what stands at its edge, over the rim and under the rows. */
    crown = "",
  } = {},
) {
  const { x, y, from, to, sweep } = RIM[view];
  const round = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const deg = from + (to - from) * t;
    const s = size * (1 - 0.18 * (2 * t - 1) ** 4);
    return {
      i,
      svg: put(
        quill(0, i),
        x + Math.cos(deg * RAD) * root,
        y + Math.sin(deg * RAD) * root,
        {
          turn: deg + 90 + sweep,
          sx: s,
        },
      ),
    };
  });
  // Every other one lies over its neighbors.
  const rim = [
    ...round.filter((q) => q.i % 2),
    ...round.filter((q) => !(q.i % 2)),
  ]
    .map((q) => q.svg)
    .join("");
  const under = base || mix(p.c.accent, deep(p.c.accent), 0.5);
  if (!isBehind(view)) {
    // Turned, its back is in sight past its head: more of them, nearer in.
    const near = view === "front" ? 0 : n - 4;
    return (
      rim +
      (near ? oval(x, y, root + 1, root + 1, under) : "") +
      Array.from({ length: near }, (_, i) => {
        const deg = from + 14 + ((to - from - 20) * (i + 0.5)) / near;
        return put(
          quill(0, i + 1),
          x + Math.cos(deg * RAD) * root * 0.62,
          y + Math.sin(deg * RAD) * root * 0.62,
          { turn: deg + 90 + sweep, sx: size * 0.94 },
        );
      }).join("")
    );
  }
  return (
    rim +
    crown +
    oval(x, 55, 24.6, 24.6, under) +
    rows
      .map(([ry, half, many], row) =>
        Array.from({ length: many! }, (_, i) => {
          const out = many! === 1 ? 0 : (2 * i) / (many! - 1) - 1;
          return put(
            quill(row + 1, i),
            x + out * half!,
            ry! - Math.abs(out) * 1.6,
            {
              turn: 180 - out * 38,
              sx: size,
            },
          );
        }).join(""),
      )
      .join("")
  );
}
/** The middle of its back from behind, where its sign is: turned, a little to one side. */
export const BACK_SIGN = {
  back: { x: 50, sx: 1 },
  back3q: { x: 57, sx: 0.88 },
} as const;
/** Its quiff of the same pieces: three swept up over the brow. */
export function tuft(view: BodyView, quill: Quill, size = 1) {
  if (isBehind(view)) return undefined;
  const { dx, k } = QUIFF[view];
  return (
    [
      [-15, 45, -52, 0.8],
      [15, 45, 52, 0.8],
      [-8, 44, -26, 0.96],
      [9, 44, 28, 0.96],
      [0.6, 44.6, 4, 1.1],
    ] as const
  )
    .map(([x, y, turn, s], i) =>
      put(quill(-1, i), 50 + dx + x * k, y, {
        turn,
        sx: s * size * k,
        sy: s * size,
      }),
    )
    .join("");
}

/** Its coat as a ball, for what sits among its quills (around.ts). */
const COAT: Record<BodyView, Ball> = {
  front: { x: 50, y: 55, rx: 28, ry: 28 },
  front3q: { x: 53, y: 55, rx: 28, ry: 28 },
  side: { x: 54, y: 56, rx: 27, ry: 27 },
  back3q: { x: 52, y: 54, rx: 25, ry: 25 },
  back: { x: 50, y: 54, rx: 25, ry: 25 },
};
export const onCoat = (view: BodyView) => spotOn(view, COAT[view]);
/** Things set in its coat, the same ones from every side; the far ones are hidden. */
export const among = (
  view: BodyView,
  at: readonly (readonly [lon: number, lat: number])[],
  one: (i: number, s: Spot) => string,
) => {
  const spot = onCoat(view);
  return at
    .map(([lon, lat], i) => ({ i, s: spot(lon, lat) }))
    .filter(({ s }) => s.z > (isBehind(view) ? 0.05 : -0.42))
    .sort((a, b) => a.s.z - b.s.z)
    .map(({ i, s }) => put(one(i, s), s.x, s.y))
    .join("");
};
/** A glaze running down from its crown: an edge at `y`, drips [x, length, half width] from the right. */
export const drips = (
  y: number,
  runs: readonly (readonly [x: number, long: number, half: number])[],
) =>
  `M108 0V${y}` +
  runs
    .map(
      ([x, long, h]) =>
        `L${f(x + h)} ${y}C${f(x + h)} ${f(y + long * 1.3)} ${f(x - h)} ${f(y + long * 1.3)} ${f(x - h)} ${y}`,
    )
    .join("") +
  `L-8 ${y}V0Z`;
