import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, shade, stroke } from "../../kit";
import { fan } from "../../quills";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";

const GOLD = "#ffc83a";
const BONE = "#fff1cf";
/** Overlapping scales on a patch from (x0, y0) to (x1, y1). */
const scales = (
  p: BodyPaint,
  [x0, y0, x1, y1]: readonly [number, number, number, number],
  s = 7,
) => {
  let d = "";
  for (let row = 0, y = y0; y < y1; y += s * 0.8, row++)
    for (let x = x0 + (row % 2 ? s / 2 : 0); x < x1; x += s)
      d += `M${f(x)} ${f(y)}q${f(s / 2)} ${f(s * 0.9)} ${s} 0`;
  return stroke(d, deep(p.c.accent), 1, 0.55);
};
/** A horn curling back from its foot at (0, 0), rings round it. */
const horn = (p: BodyPaint, n: number) =>
  form(
    p,
    `horn-${n}`,
    "M-5 2C-6 -6 -2 -14 8 -18.6C10 -19 10.6 -17 9.4 -15.6C5.6 -11 6 -5 5.4 2Q0 5 -5 2Z",
    BONE,
    fill("M2 3C1 -5 4 -12 10 -19L14 -10L8 4Z", "#d9a85f", 0.6) +
      stroke(
        "M-5 -3Q0 -1 5.4 -3M-3.4 -8Q0.6 -6.4 5.6 -8.4",
        "#b98243",
        1.2,
        0.8,
      ),
    { w: 1.7 },
  );
/**
 * The hood: a dragon's brow over its own, scaled, a ridge of plates up its
 * middle. Drawn about x 50 for each view: `edge`, round the face from the
 * near cheek to the far one, and `rest`, back over the head. From the side
 * it is open in front, as a hood is, not a flap before the eye.
 */
const HOOD: Record<
  "front" | "front3q" | "side",
  { x: number; k: number; lean: number; edge: string; rest: string }
> = {
  front: {
    ...{ x: 50, k: 1, lean: 0 },
    edge: "M70.6 58C70 48.6 62 45.6 50 50.4C38 45.6 30 48.6 29.4 58",
    rest: "C29.4 62 25.6 63 24.4 58C21 42 32 27.6 50 27.6C68 27.6 79 42 75.6 58C74.4 63 70.6 62 70.6 58Z",
  },
  front3q: {
    ...{ x: 47.4, k: 0.98, lean: -5 },
    edge: "M70.6 58C70 47 61 43.6 44 48.4C36 43 28 45.4 27 55",
    rest: "C26.6 59 23.8 59.6 23.4 55C21 41 32 27.6 50 27.6C68 27.6 79 42 75.6 58C74.4 63 70.6 62 70.6 58Z",
  },
  side: {
    ...{ x: 50, k: 0.9, lean: -10 },
    edge: "M70.6 58C70 47.6 61 43.4 46 43.4C38 43.4 32 44 27.4 48",
    rest: "C25.4 49.4 24.4 48 25 46C28 34 37 27.6 50 27.6C68 27.6 79 42 75.6 58C74.4 63 70.6 62 70.6 58Z",
  },
};
/** The two horns, set on the hood; from behind they stand past its back. */
const horns = (p: BodyPaint, view: BodyView) =>
  view === "side"
    ? put(horn(p, 1), 56, 33, { turn: 24, sx: 1.04 })
    : put(horn(p, 1), 33.4, 35, {
        turn: -18,
        sx: view === "front" || view === "back" ? -1 : -0.86,
        sy: 1,
      }) + put(horn(p, 2), 66.6, 35, { turn: 18 });
function hood(p: BodyPaint, view: "front" | "front3q" | "side") {
  const { x, k, lean, edge, rest } = HOOD[view];
  const m = 50 + lean;
  const c = lit(p.c.body, 0.06);
  const d = edge + rest;
  const plate = (px: number, py: number, w: number, h: number) =>
    `<path d="M${f(px - w)} ${f(py)}Q${f(px - w * 0.7)} ${f(py - h * 0.6)} ${f(px + 1)} ${f(py - h)}Q${f(px + w * 0.8)} ${f(py - h * 0.5)} ${f(px + w)} ${f(py)}Q${px} ${f(py + h * 0.26)} ${f(px - w)} ${f(py)}Z" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    stroke(
      `M${f(px - w * 0.4)} ${f(py - h * 0.2)}Q${f(px - w * 0.2)} ${f(py - h * 0.6)} ${f(px + 0.6)} ${f(py - h * 0.76)}`,
      lit(p.c.trim, 0.8),
      1.1,
      0.9,
    );
  const ridge =
    view === "side"
      ? plate(49, 29.4, 5.4, 10.4) + plate(39.4, 34, 4.8, 8.6)
      : plate(m, 30.4, 5.4, 12) + plate(m, 38.6, 4.8, 9);
  return put(
    horns(p, view) +
      form(
        p,
        `hood-${view}`,
        d,
        c,
        scales(p, [22, 34, 78, 62]) +
          shade([42, 42, 30, 24], deep(p.c.accent), 0.4) +
          stroke(edge, p.c.body2 ?? c, 4) +
          oval(37, 33.6, 5, 2.2, "#fff", 0.5, -28),
      ) +
      ridge,
    x - 50 * k,
    0,
    { sx: k, sy: 1 },
  );
}
/** A small wing from its shoulder at (0, 0): three fingers, two sails. */
function wing(p: BodyPaint, n: number) {
  const skin = mix(p.c.trim, "#ffd28a", 0.35);
  const d =
    "M0 2C4 -10 12 -19 24 -24C25 -18 29 -13 35 -10C31 -5 30.6 0 32 6C26 4 21 6 17.6 11C13 6 7 4 0 2Z";
  return (
    form(
      p,
      `wing-${n}`,
      d,
      skin,
      fill("M0 2C12 -4 22 -8 35 -10L40 14H0Z", deep(p.c.trim), 0.35) +
        stroke(
          "M2 0Q14 -7 34 -10M2 1Q16 0 31.6 6M2 2Q12 3 17.6 11",
          p.line,
          1.4,
          0.8,
        ),
      { w: 1.7 },
    ) +
    stroke("M0 2C4 -10 12 -19 24 -24", p.line, 5.4) +
    stroke("M0 2C4 -10 12 -19 24 -24", lit(p.c.body, 0.2), 2.8) +
    `<circle cx="24" cy="-24" r="2.3" fill="${BONE}" stroke="${p.line}" stroke-width="1.2"/>`
  );
}
/** Its wings in each view: x, y, turn, across, up. */
const WINGS: Record<BodyView, readonly (readonly number[])[]> = {
  front: [
    [30, 56, 4, -1, 1],
    [70, 56, -4, 1, 1],
  ],
  front3q: [
    [34, 54, 6, -0.7, 0.9],
    [70, 57, -4, 0.96, 1],
  ],
  side: [[72, 63, -2, 1.08, 1.12]],
  back3q: [
    [62, 56, -2, 0.84, 1],
    [47, 56, 2, -1.1, 1.1],
  ],
  back: [
    [44, 56, 2, -1.12, 1.12],
    [56, 56, -2, 1.12, 1.12],
  ],
};
/** Small wings, as a hatchling's are. */
const WING = 0.79;
const wings = (p: BodyPaint, view: BodyView) =>
  WINGS[view]
    .map(([x, y, turn, sx, sy], i) =>
      put(wing(p, i), x!, y!, {
        turn: turn!,
        sx: sx! * WING,
        sy: sy! * WING,
      }),
    )
    .join("");
type Behind = "back" | "back3q";
/** Big soft plates down the middle of its back. */
function plates(p: BodyPaint, view: Behind) {
  const x = view === "back" ? 50 : 54;
  return [
    [74, 6, 9],
    [64.6, 7.4, 11],
    [54, 8.4, 12.4],
    [42.6, 8.4, 12.4],
    [32, 7, 11],
  ]
    .map(
      ([y, w, h]) =>
        `<path d="M${x} ${f(y! - h! * 0.8)}Q${x + w!} ${f(y! - h! * 0.4)} ${x + w! * 0.8} ${y}Q${x + w! * 0.4} ${f(y! + h! * 0.46)} ${x} ${f(y! + h! * 0.62)}Q${x - w! * 0.4} ${f(y! + h! * 0.46)} ${x - w! * 0.8} ${y}Q${x - w!} ${f(y! - h! * 0.4)} ${x} ${f(y! - h! * 0.8)}Z" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
        stroke(
          `M${x - w! * 0.5} ${f(y! - h! * 0.14)}Q${x - w! * 0.3} ${f(y! - h! * 0.5)} ${x} ${f(y! - h! * 0.56)}`,
          lit(p.c.trim, 0.8),
          1.3,
          0.9,
        ),
    )
    .reverse()
    .join("");
}
/** Its back under them: scales in a frill. */
const hide = (p: BodyPaint, view: Behind) =>
  fan(p, {
    x: 50,
    y: 56,
    from: -210,
    to: 30,
    n: 10,
    root: 25.6,
    tip: 31.4,
    tone: 0.3,
    taper: 0.4,
  }) +
  form(
    p,
    `spine-${view}`,
    "M50 27.6C66 27.6 78 39 78 55C78 66 72 74 64 77.6Q50 82 36 77.6C28 74 22 66 22 55C22 39 34 27.6 50 27.6Z",
    p.c.body,
    scales(p, [18, 32, 82, 80], 8) +
      shade([43, 48, 34, 32], deep(p.c.accent), 0.42) +
      oval(36, 37, 7, 3.4, "#fff", 0.35, -34),
  );
/** Its tail from behind it, ending in a spade. */
const spade = (p: BodyPaint, view: BodyView) => {
  const at = {
    front: [72, 85, 0.82],
    front3q: [69, 85, 0.82],
    side: [68, 85, 0.92],
    back3q: [62, 85, 0.84],
    back: [56, 85, 0.84],
  }[view] as [number, number, number];
  const curl = "M-6 0C4 4 12 2 15 -5";
  return put(
    stroke(curl, p.line, 8.4) +
      stroke(curl, p.c.body, 5) +
      form(
        p,
        "spade",
        "M14 -3C5 -3.6 2.6 -10 6 -14.6C11 -14.6 15 -18.6 17.4 -25C20.4 -19 24.4 -16.4 29.4 -16.6C32 -10 28 -3.6 19 -3Q16 -1.2 14 -3Z",
        p.c.trim,
        stroke("M16.4 -5L17.4 -19", deep(p.c.trim), 1.3, 0.7) +
          fill("M17.4 -25L16 0H34V-26Z", deep(p.c.trim), 0.3),
        { w: 1.6 },
      ),
    at[0],
    at[1],
    { sx: at[2], sy: at[2] },
  );
};
/** The first coin of its hoard, on a cord. */
const COIN: Partial<Record<BodyView, [string, number, number]>> = {
  front: ["M35 74.6Q50 84 65 74.6", 50, 81.6],
  front3q: ["M31 75Q42 83.6 62 74", 42.4, 81.4],
  side: ["M30 74.4Q36 82 60 73", 35.4, 80.2],
};
const coin = (p: BodyPaint, view: BodyView) => {
  const at = COIN[view];
  if (!at) return "";
  const [cord, x, y] = at;
  return (
    stroke(cord, p.line, 3) +
    stroke(cord, "#a8683a", 1.5) +
    `<circle cx="${x}" cy="${y}" r="5" fill="${GOLD}" stroke="${p.line}" stroke-width="1.6"/>` +
    `<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="${deep(GOLD)}" stroke-width="1.1"/>` +
    oval(x - 1.6, y - 2, 1.4, 0.9, "#fff", 0.9, -30)
  );
};
/** Round its face from the front, a frill of broad scales, not quills. */
const FRILL = {
  front: {
    x: 50,
    y: 56,
    from: -200,
    to: 20,
    n: 9,
    root: 24,
    tip: 31.4,
    taper: 0.3,
  },
  front3q: {
    x: 53,
    y: 56,
    from: -150,
    to: 50,
    n: 8,
    root: 24,
    tip: 31.4,
    sweep: 5,
    taper: 0.3,
  },
  side: {
    x: 53,
    y: 57,
    from: -110,
    to: 70,
    n: 7,
    root: 22,
    tip: 32,
    sweep: 8,
    taper: 0.3,
  },
} as const;

/** Dragonling: a hood with horns, small wings, a spade of a tail, one coin. */
const draw: LookDraw = (p, view) => {
  if (view === "back" || view === "back3q")
    return {
      body: { quills: hide(p, view) + plates(p, view), ball: hide(p, view) },
      instead: { tail: spade(p, view) },
      behind: {
        quills: put(horns(p, view), view === "back" ? 0 : 2, 0),
      },
      top: wings(p, view),
    };
  return {
    body: {
      hat: true,
      quills:
        (view === "side" ? spade(p, view) : "") +
        fan(p, { ...FRILL[view], tone: 0.2 }),
    },
    // Low by its hips, apart from the frill: two small pictures, not one big.
    behind: view === "side" ? {} : { body: spade(p, view) },
    instead: { earL: "", ...(view === "side" ? {} : { earR: "" }) },
    top: wings(p, view),
    // On its back: behind it from the front, its near one over it in profile.
    topUnder: view === "side" ? undefined : "quills",
    on: { head: hood(p, view) + coin(p, view) },
  };
};
export const dragonling: SkinLook = {
  draw,
  pivot: {
    front: [50, 56],
    front3q: [52, 56],
    side: [72, 63],
    back3q: [54, 56],
    back: [50, 56],
  },
};
