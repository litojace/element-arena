import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, lit, oval, stroke } from "../../kit";
import { HEAD_X, NEAR_ARM } from "../../sproutling-place";
import { put, ring, spotOn } from "../around";
import { blossom } from "../flower";
import type { LookDraw, SkinLook } from "../look";

/** A wing of leaf skin, its root at (0, 0), out along x: upper or lower. */
function wing(p: BodyPaint, l: number, h: number, low: boolean) {
  const c = mix(p.c.accent, "#59d99a", 0.6);
  const at = (x: number, y: number) => `${f(l * x)} ${f(h * y)}`;
  const d = low
    ? `M0 0C${at(0.2, -0.9)} ${at(0.8, -1.1)} ${at(1, -0.3)}C${at(1.12, 0.3)} ${at(0.86, 0.6)} ${at(0.9, 1.2)}C${at(0.6, 0.94)} ${at(0.2, 0.8)} 0 0Z`
    : `M0 0C${at(0.1, -0.9)} ${at(0.6, -1.5)} ${at(1.04, -1.2)}C${at(0.96, -0.9)} ${at(1.14, -0.7)} ${at(1.04, -0.4)}C${at(0.96, -0.2)} ${at(1.04, 0.1)} ${at(0.9, 0.36)}C${at(0.6, 0.6)} ${at(0.2, 0.5)} 0 0Z`;
  const rib = low
    ? [at(0.86, -0.3), at(0.84, 0.3), at(0.72, 0.8)]
    : [at(0.92, -1), at(0.92, -0.4), at(0.78, 0.2)];
  return (
    fill(d, lit(c, 0.34)) +
    put(fill(d, lit(c, 0.7), 0.85), l * 0.05, -h * 0.05, {
      sx: 0.74,
      sy: 0.74,
    }) +
    stroke(rib.map((to) => `M0 0L${to}`).join(""), deep(c), 1.1, 0.6) +
    // Its eye spot, and pearls along the edge.
    oval(l * 0.72, low ? h * 0.06 : -h * 0.6, l * 0.15, l * 0.15, p.c.trim) +
    oval(l * 0.72, low ? h * 0.06 : -h * 0.6, l * 0.08, l * 0.08, "#fff6d0") +
    stroke(d, p.line, 1.8)
  );
}
/** Where each grows: x, y, length, half height, turn, mirrored, lower. */
type WingAt = readonly [
  number,
  number,
  number,
  number,
  number,
  1 | -1,
  boolean,
];
const WINGS: Record<BodyView, readonly WingAt[]> = {
  front: [
    [37, 66, 32, 12, 14, -1, true],
    [63, 66, 32, 12, 14, 1, true],
    [36, 58, 38, 17, -14, -1, false],
    [64, 58, 38, 17, -14, 1, false],
  ],
  front3q: [
    [38, 58, 27, 14, -16, -1, false],
    [66, 67, 27, 11, 12, 1, true],
    [65, 58, 34, 17, -18, 1, false],
  ],
  side: [
    [64, 67, 25, 11, 14, 1, true],
    [62, 58, 33, 17, -20, 1, false],
  ],
  back3q: [
    [58, 66, 24, 11, 14, 1, true],
    [53, 66, 33, 12, 14, -1, true],
    [58, 58, 28, 15, -14, 1, false],
    [53, 58, 39, 18, -14, -1, false],
  ],
  back: [
    [47, 66, 34, 12, 14, -1, true],
    [53, 66, 34, 12, 14, 1, true],
    [47, 58, 40, 18, -14, -1, false],
    [53, 58, 40, 18, -14, 1, false],
  ],
};
/** A tiny mushroom standing on (0, 0). */
const mushroom = (p: BodyPaint, c: string) =>
  `<path d="M-1.6 0.6L-1.3 -4H1.3L1.6 0.6Z" fill="#fff4e2" stroke="${p.line}" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<path d="M-4.9 -3.4C-4.8 -7.6 -2.4 -9.6 0 -9.6C2.4 -9.6 4.8 -7.6 4.9 -3.4Q0 -1.8 -4.9 -3.4Z" fill="${c}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
  oval(-1.7, -6.8, 1, 0.8, "#ffffff") +
  oval(1.8, -5.2, 0.9, 0.7, "#ffffff");
/** The fairy ring round its head: mushrooms and small flowers on moss. */
function fairyRing(p: BodyPaint, view: BodyView, near: boolean) {
  const at = spotOn(view, {
    x: HEAD_X[view],
    y: 42.4,
    rx: 18.4,
    ry: 0,
    tip: 4.4,
  });
  const spots = ring(at, 10, 0).filter((s) => s.z >= 0 === near);
  const moss = spots.map((s) => oval(s.x, s.y + 0.4, 6, 2.6, p.line)).join("");
  return (
    moss +
    spots
      .map((s) => oval(s.x, s.y + 0.2, 4.9, 1.7, lit(p.c.accent, 0.3)))
      .join("") +
    spots
      .map((s) =>
        s.i % 2
          ? blossom(p, s.x, s.y - 2.2, 3.7, {
              color: "#fffdf4",
              heart: p.c.trim,
              w: 0.9,
            })
          : put(
              mushroom(p, s.i % 4 ? lit(p.c.trim, 0.1) : "#ff8f7a"),
              s.x,
              s.y,
              { sx: 0.96 },
            ),
      )
      .join("")
  );
}
/** A bluebell for a slipper, over a foot at (0, 0): its bell's edge the cuff. */
const slipper = (p: BodyPaint, behind: boolean) => {
  const c = "#7f9cf5";
  const d =
    "M-6.4 -6.4C-8.6 -2 -8 3.4 -3.4 3.8H3.4C8 3.4 8.6 -2 6.4 -6.4L4.2 -4.4L2 -7L0 -4.6L-2 -7L-4.2 -4.4Z";
  return (
    fill(d, c) +
    fill(
      "M-7.6 0.6Q0 3.4 7.6 0.6Q7 3.6 3.4 3.8H-3.4Q-7 3.6 -7.6 0.6Z",
      deep(c),
      0.55,
    ) +
    stroke("M-5 -2.8Q-5.6 -1 -5.2 0.2", lit(c, 0.9), 1.4) +
    stroke(d, p.line, 1.6) +
    // A daisy on its toe, out of sight from behind.
    (behind
      ? ""
      : `<circle cy="0" r="1.7" fill="#ffe07a" stroke="${p.line}" stroke-width=".9"/>`)
  );
};
/** Its feet as each view draws them (sproutling.ts): their middles. */
const FEET: Record<BodyView, { footL: number; footR: number; y: number }> = {
  front: { footL: 41, footR: 59, y: 87 },
  front3q: { footL: 39, footR: 54, y: 87 },
  side: { footL: 43, footR: 57, y: 87 },
  back3q: { footL: 41, footR: 55.4, y: 87 },
  back: { footL: 41, footR: 59, y: 87 },
};

/** Fairy Ring: a leaf-winged fairy with a ring of mushrooms for a crown. */
const draw: LookDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const feet = FEET[view];
  return {
    back: WINGS[view]
      .map(([x, y, l, h, turn, dir, low]) =>
        put(put(wing(p, l, h, low), 0, 0, { turn }), x, y, { sx: dir, sy: 1 }),
      )
      .join(""),
    backOver: behind ? (NEAR_ARM[view] ?? "body") : undefined,
    body: { marks: " " },
    behind: { body: fairyRing(p, view, false) },
    on: {
      body: fairyRing(p, view, true),
      footL: put(slipper(p, behind), feet.footL, feet.y),
      footR: put(slipper(p, behind), feet.footR, feet.y),
    },
  };
};
export const fairyRingLook: SkinLook = { draw };
