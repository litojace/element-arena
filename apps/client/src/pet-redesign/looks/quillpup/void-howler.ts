import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { f, fill, form, lit, oval, stroke } from "../../kit";
import { put } from "../around";
import { star } from "../gems";
import type { LookDraw, SkinLook } from "../look";
import { among, BACK_SIGN, isBehind, mane, tuft, type Quill } from "./mane";

const NIGHT = "#1b0538";
const EDGE = "#b26bff";
const HOT = "#ff4fb0";
const MOON = "#fff3cf";
/** A shard of night: its root in the coat, its tip already gone. */
const shard =
  (p: BodyPaint, size = 1): Quill =>
  (row, i) => {
    const l = (row > 0 ? 15 : 16 + (i % 3) * 2) * size,
      h = 5.2 * size;
    const d = `M${-h} 3C${f(-h * 1.1)} ${f(-l * 0.34)} ${f(-h * 0.7)} ${f(-l * 0.56)} ${f(-h * 0.46)} ${f(-l * 0.72)}L${f(-h * 0.06)} ${f(-l * 0.58)}L${f(h * 0.36)} ${f(-l * 0.78)}C${f(h * 0.8)} ${f(-l * 0.5)} ${f(h * 1.1)} ${f(-l * 0.3)} ${h} 3Z`;
    // What is left of it past the edge: two splinters, drifting off.
    const gone =
      `M${f(-h * 0.2)} ${f(-l * 0.76)}L${f(h * 0.12)} ${f(-l * 0.98)}L${f(h * 0.2)} ${f(-l * 0.84)}Z` +
      `M${f(-h * 0.56)} ${f(-l * 0.86)}L${f(-h * 0.4)} ${f(-l * 0.94)}L${f(-h * 0.24)} ${f(-l * 0.9)}Z`;
    const c = i % 3 === 2 ? HOT : EDGE;
    return (
      fill(d, row > 0 && i % 2 ? "#2c0d57" : NIGHT) +
      stroke(d, p.line, 2.6) +
      stroke(
        `M${f(-h * 0.84)} ${f(-l * 0.36)}C${f(-h * 0.76)} ${f(-l * 0.54)} ${f(-h * 0.6)} ${f(-l * 0.62)} ${f(-h * 0.46)} ${f(-l * 0.72)}L${f(-h * 0.06)} ${f(-l * 0.58)}L${f(h * 0.36)} ${f(-l * 0.78)}C${f(h * 0.7)} ${f(-l * 0.58)} ${f(h * 0.86)} ${f(-l * 0.46)} ${f(h * 0.94)} ${f(-l * 0.26)}`,
        c,
        1.5,
      ) +
      fill(gone, lit(c, 0.3))
    );
  };
/** A wolf's ear, its foot at (0, 0), a tuft in it. */
const ear = (p: BodyPaint) => {
  const d = "M-8 4C-9 -6 -6 -15 1 -21C7 -13 9 -4 8 5Q0 8 -8 4Z";
  return (
    fill(d, p.c.body) +
    fill("M-4 3C-5 -5 -3 -10 1 -14.6C4.4 -9 5.4 -3 4.6 3Z", p.c.body2 ?? EDGE) +
    fill("M-3 4L-1 -5L1 0L3 -4L4 4Z", p.c.belly) +
    stroke(d, p.line, 1.8)
  );
};
const EARS: Partial<
  Record<
    BodyView,
    Partial<
      Record<
        "earL" | "earR",
        readonly [x: number, y: number, sx: number, turn: number]
      >
    >
  >
> = {
  front: { earL: [31, 43, 1, -24], earR: [69, 43, -1, 24] },
  front3q: { earL: [31, 43, 0.74, -26], earR: [66, 42, -1, 20] },
  side: { earL: [58, 43, -0.9, 14] },
};
/** An ear's back, for from behind: plain fur, a crease down it. */
const earBack = (p: BodyPaint) => {
  const d = "M-8 4C-9 -6 -6 -15 1 -21C7 -13 9 -4 8 5Q0 8 -8 4Z";
  return (
    fill(d, p.c.body) +
    stroke("M0.8 -15Q-1 -7 -0.6 0", EDGE, 1.5, 0.8) +
    stroke(d, p.line, 1.8)
  );
};
/** From behind they stand over its mane, their feet deep in its shards. */
const EARS_BEHIND: Record<
  "back" | "back3q",
  readonly (readonly [x: number, y: number, sx: number, turn: number])[]
> = {
  back: [
    [29, 36, 1, -26],
    [71, 36, -1, 26],
  ],
  back3q: [
    [34, 36, 1, -22],
    [73, 36.6, -0.76, 27],
  ],
};
const earsBehind = (p: BodyPaint, view: "back" | "back3q") => {
  const root = shard(p, 0.8);
  return EARS_BEHIND[view]
    .map(([x, y, sx, turn]) => {
      const out = Math.sign(sx);
      return (
        put(earBack(p), x, y, { sx, sy: 1, turn }) +
        [-6.6, 6, 0]
          .map((dx, i) =>
            put(root(0, i), x + dx, y + 7 + (i > 1 ? 2 : 0), {
              turn: turn * 0.5 + dx * 2.4 * out,
            }),
          )
          .join("")
      );
    })
    .join("");
};
/** The white of its chest: a ruff in three points. */
const RUFF: Partial<Record<BodyView, readonly [x: number, sx: number]>> = {
  front: [50, 1],
  front3q: [43.6, 0.9],
  side: [39, 0.66],
};
const ruff = (p: BodyPaint) => {
  const d =
    "M-14 -8Q0 -3 14 -8L12 1L8 -1L5.6 7L2.4 3L0 10L-2.4 3L-5.6 7L-8 -1L-12 1Z";
  return (
    fill(d, p.c.belly) +
    fill("M0 -4Q8 -5 14 -8L12 1L8 -1L5.6 7L2.4 3L0 10Z", p.c.accent, 0.5) +
    stroke(d, p.line, 1.6) +
    put(star(2.8, HOT), 0, -0.6)
  );
};
/** A crescent, open to the right, (0, 0) the middle of its lit rim. */
const crescent = (p: BodyPaint) => {
  const d = "M5 -9.4A9.8 9.8 0 1 0 5 9.4A9.9 9.9 0 0 1 5 -9.4Z";
  return (
    oval(-1, 0, 11, 11, MOON, 0.14) +
    form(
      p,
      "crescent",
      d,
      MOON,
      fill("M-12 2H8V12H-12Z", "#f0bf6a", 0.55) +
        oval(-4.2, 2, 1.2, 1.5, "#e6b765", 0.8) +
        oval(-1.4, 6, 1, 0.9, "#e6b765", 0.8),
      { w: 1.8 },
    ) +
    stroke("M-1.6 -7.2Q-5.4 -4.6 -5.8 -0.8", "#fff", 1.4, 0.95)
  );
};
/** Where the crescent is caught, among the shards of its crown. */
const CAUGHT: Record<BodyView, readonly [number, number]> = {
  front: [51, 20.4],
  front3q: [50, 20.4],
  side: [54, 20.2],
  back3q: [52, 21.4],
  back: [49, 21.4],
};
/** The moon eclipsed: a black disc, its light past the edge. */
const eclipse = (p: BodyPaint) => {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 + 8) * (Math.PI / 180),
      r = i % 2 ? 19.4 : 22.6;
    const at = (q: number, t: number) =>
      `${f(Math.cos(a + t) * q)} ${f(Math.sin(a + t) * q)}`;
    return `M${at(13, -0.16)}L${at(r, 0)}L${at(13, 0.16)}Z`;
  }).join("");
  return (
    fill(rays, "#ffb3dc", 0.95) +
    oval(0, 0, 16.4, 16.4, EDGE, 0.75) +
    oval(0, 0, 14.6, 14.6, MOON) +
    `<circle cx="-0.5" cy="0.6" r="12.8" fill="#0d0220"/>` +
    oval(-4, -4, 5, 4, "#3b1470", 0.6, -30) +
    // The last of its light, on one side.
    `<circle cx="10.4" cy="-9.2" r="2.8" fill="#fff"/>` +
    stroke("M10.4 -15V-3.4M4.6 -9.2H16.2", "#fff", 1.1, 0.9)
  );
};
/** Stars seen through its mane, as through the night. */
const STARS = [
  [70, 44],
  [-96, 30],
  [112, 10],
  [150, 52],
  [-140, 50],
  [128, -20],
  [-128, -14],
] as const;

/** Void Howler: a wolf's mane of night, a crescent moon caught in it. */
const draw: LookDraw = (p, view) => {
  const behind = isBehind(view);
  const ears = EARS[view];
  const chest = RUFF[view];
  return {
    body: {
      quills:
        mane(p, view, shard(p, 0.9), {
          base: NIGHT,
          crown: isBehind(view) ? earsBehind(p, view) : "",
        }) +
        among(view, STARS, (i) =>
          star(i % 2 ? 1.5 : 2.1, i % 3 ? MOON : lit(EDGE, 0.5)),
        ) +
        (behind
          ? put(eclipse(p), BACK_SIGN[view].x, 52, {
              sx: BACK_SIGN[view].sx,
              sy: 1,
            })
          : ""),
      quiff: tuft(view, shard(p, 0.94)),
    },
    instead: ears
      ? Object.fromEntries(
          Object.entries(ears).map(([part, [x, y, sx, turn]]) => [
            part,
            put(ear(p), x, y, { sx, sy: 1, turn }),
          ]),
        )
      : {},
    on: chest
      ? { body: put(ruff(p), chest[0], 80, { sx: chest[1], sy: 1 }) }
      : {},
    top: put(crescent(p), ...CAUGHT[view], {
      turn: behind ? -18 : 18,
      sx: behind ? -1 : 1,
      sy: 1,
    }),
    // The shards in front of it hold it.
    topUnder: behind ? "quills" : "head",
  };
};
export const voidHowler: SkinLook = { draw, pivot: CAUGHT };
