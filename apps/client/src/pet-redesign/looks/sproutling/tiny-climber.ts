import type { BodyView } from "../../../pets/pet-bodies";
import { oval, stroke } from "../../kit";
import { CROWN, leaf } from "../../leaf";
import { HEAD_X } from "../../sproutling-place";
import { put } from "../around";
import { buckle, felt, LEATHER, pack, type Pack } from "../climber-kit";
import type { LookDraw, SkinLook } from "../look";

/** Where its pack is: taller than its back. */
const PACK: Record<BodyView, Pack> = {
  front: {
    x: 50,
    half: 26,
    top: 39,
    foot: 86,
    coil: { x: 81, y: 65, sx: 0.5 },
  },
  front3q: {
    x: 62,
    half: 21,
    top: 39,
    foot: 86,
    coil: { x: 84, y: 65, sx: 0.66 },
  },
  side: {
    x: 77,
    half: 13.4,
    top: 39,
    foot: 86,
    coil: { x: 78, y: 65, sx: 0.8 },
  },
  back3q: {
    x: 58,
    half: 22,
    top: 39,
    foot: 86,
    coil: { x: 56, y: 65, sx: 0.86 },
  },
  back: { x: 50, half: 24, top: 39, foot: 86, coil: { x: 50, y: 65, sx: 1 } },
};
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
    back: pack(p, view, PACK[view]),
    // From behind it covers the hat: only its crown, leaves and feather look over.
    backOver: behind ? "top" : undefined,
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
