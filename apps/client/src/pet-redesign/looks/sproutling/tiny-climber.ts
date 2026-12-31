import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { CROWN, leaf } from "../../leaf";
import { HEAD_X, NEAR_ARM } from "../../sproutling-place";
import { put } from "../around";
import { buckle, coil, felt, LEATHER, mat } from "../climber-kit";
import type { LookDraw, SkinLook } from "../look";

/** Where its pack is in each view, how wide, and where the coil hangs on it. */
interface Pack {
  x: number;
  half: number;
  coil: { x: number; y: number; sx: number };
}
const PACK: Record<BodyView, Pack> = {
  front: { x: 50, half: 26, coil: { x: 81, y: 62, sx: 0.5 } },
  front3q: { x: 62, half: 21, coil: { x: 84, y: 62, sx: 0.66 } },
  side: { x: 77, half: 13.4, coil: { x: 78, y: 62, sx: 0.8 } },
  back3q: { x: 58, half: 22, coil: { x: 56, y: 62, sx: 0.86 } },
  back: { x: 50, half: 24, coil: { x: 50, y: 62, sx: 1 } },
};
/** The coil, wider than its body. */
const COIL = 1.42;
const TOP = 33,
  FOOT = 86;
/** The pack, taller than its back: a flap, straps, the mat, the coil. */
function pack(p: BodyPaint, view: BodyView) {
  const { x, half: h, coil: at } = PACK[view];
  const c = mix(p.c.accent, "#2c8f8a", 0.55);
  const bag = `M${-h + 3} ${TOP}H${h - 3}Q${h} ${TOP} ${h} ${TOP + 5}L${h + 1} ${FOOT - 7}Q${h + 1} ${FOOT} ${h - 6} ${FOOT}H${-h + 6}Q${-h - 1} ${FOOT} ${-h - 1} ${FOOT - 7}L${-h} ${TOP + 5}Q${-h} ${TOP} ${-h + 3} ${TOP}Z`;
  const flap = `M${-h - 2} ${TOP - 2}H${h + 2}V${TOP + 14}Q${f(h * 0.5)} ${TOP + 20} 0 ${TOP + 19}Q${f(-h * 0.5)} ${TOP + 20} ${-h - 2} ${TOP + 14}Z`;
  const strap = (k: number) => {
    const d = `M${f(h * k)} ${TOP}V${FOOT}`;
    return stroke(d, p.line, 5.4) + stroke(d, LEATHER, 3.2);
  };
  return put(
    form(
      p,
      "pack",
      bag,
      c,
      fill(
        `M${f(h * 0.3)} ${TOP}H${h + 4}V${FOOT + 2}H${f(h * 0.5)}Z`,
        deep(c),
        0.45,
      ) +
        stroke(
          `M${-h} ${FOOT - 9}Q0 ${FOOT - 5} ${h} ${FOOT - 9}`,
          deep(c),
          1.6,
          0.7,
        ) +
        fill(flap, lit(c, 0.34)) +
        stroke(flap, p.line, 1.8) +
        stroke(
          `M${-h} ${TOP + 11}Q${f(-h * 0.5)} ${TOP + 17} 0 ${TOP + 16}Q${f(h * 0.5)} ${TOP + 17} ${h} ${TOP + 11}`,
          lit(c, 0.8),
          1.1,
          0.8,
        ) +
        strap(-0.56) +
        strap(0.56),
      { w: 2 },
    ) +
      [-0.56, 0.56]
        .map((k) => put(buckle(p), h * k, TOP + 21, { sx: 0.86 }))
        .join("") +
      put(mat(p, view), 0, TOP - 1.4) +
      put(coil(p), at.x - x, at.y, { sx: at.sx * COIL, sy: COIL }),
    x,
    0,
  );
}
/** The straps over its shoulders, clear of its face, and the one across. */
const STRAPS: Partial<Record<BodyView, { d: string; at?: [number, number] }>> =
  {
    front: {
      d: "M34 45C27 53 24.6 64 26 76M66 45C73 53 75.4 64 74 76M24 78Q50 86 76 78",
      at: [50, 81.8],
    },
    front3q: {
      d: "M59 43.4C64 52 66 66 62 78M22 76Q40 86 62 78",
      at: [37, 81.6],
    },
    side: { d: "M56 40C48 50 49 70 58 80M26 77Q38 85 58 80" },
  };

/** Tiny Climber: a felt hat, and a pack taller than the climber. */
const draw: LookDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const x = CROWN[view].x;
  const strap = STRAPS[view];
  const sprout = (dir: 1 | -1, long: number) =>
    leaf(p, x, 27, { long, half: 6.4, up: 42, dir, arch: 4, w: 1.7 });
  return {
    back: pack(p, view),
    backOver: behind ? (NEAR_ARM[view] ?? "body") : undefined,
    body: { marks: " ", tail: behind ? "" : undefined },
    on: {
      body: strap
        ? stroke(strap.d, p.line, 5) +
          stroke(strap.d, LEATHER, 3) +
          (strap.at
            ? put(buckle(p), strap.at[0], strap.at[1], { sx: 0.9 })
            : "")
        : "",
    },
    // The hat, its two leaves out through the crown.
    instead: {
      top: `<g class="pet-sprout">${sprout(-1, view === "side" ? 17 : 21)}${sprout(1, 21)}${oval(x, 27, 3.4, 1.6, p.line)}${put(felt(p, view), HEAD_X[view], 45, { sx: 1.16, sy: 1.08 })}</g>`,
    },
  };
};
export const sproutlingClimber: SkinLook = { draw };
