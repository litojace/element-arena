import type { BodyView } from "../../../pets/pet-bodies";
import { stroke } from "../../kit";
import { put } from "../around";
import { buckle, felt, LEATHER, pack, type Pack } from "../climber-kit";
import { HAT_AT } from "../../quillpup-place";
import type { LookDraw, SkinLook } from "../look";
import { isBehind } from "./mane";

/** Where its pack is: over its quills, taller than its back. */
const TALL = { top: 36, foot: 85 };
const PACK: Record<BodyView, Pack> = {
  front: { x: 50, half: 27, ...TALL, coil: { x: 84, y: 64, sx: 0.5 } },
  front3q: { x: 72, half: 20, ...TALL, coil: { x: 92, y: 64, sx: 0.66 } },
  side: { x: 85, half: 13.4, ...TALL, coil: { x: 88, y: 64, sx: 0.8 } },
  back3q: { x: 58, half: 23, ...TALL, coil: { x: 57, y: 63, sx: 0.86 } },
  back: { x: 50, half: 25, ...TALL, coil: { x: 50, y: 63, sx: 1 } },
};
/** The straps over its shoulders, and the one across, buckled. */
const STRAPS: Partial<
  Record<BodyView, { d: string; at: readonly [number, number, number] }>
> = {
  front: {
    d: "M38 72Q36 80 39 89M62 72Q64 80 61 89M33 82Q50 87.4 67 82",
    at: [50, 85, 0.9],
  },
  front3q: {
    d: "M36 74Q33.6 80 36 88M57 73Q60 80 57 89M33 82.4Q46 87.4 66 81",
    at: [43.4, 85, 0.82],
  },
  side: { d: "M54 72Q50 80 53 89M35 83Q46 87.6 68 81", at: [39.6, 85, 0.6] },
};
const HAT: Record<BodyView, readonly [x: number, y: number, sx: number]> = {
  front: [50, 42, 1.36],
  front3q: [47.6, 42, 1.32],
  side: [50, 41.4, 1.2],
  back3q: [52, 38, 1.32],
  back: [50, 38, 1.36],
};

/** Tiny Climber: a felt hat, and a pack taller than the climber. */
const draw: LookDraw = (p, view) => {
  const behind = isBehind(view);
  const [hx, hy, k] = HAT[view];
  const hat = put(felt(p, view), hx, hy, {
    sx: k,
    sy: 1.22,
    turn: behind ? 2 : -3,
  });
  const kit = pack(p, view, PACK[view]);
  if (behind) return { on: { quills: hat }, back: kit, backOver: "tail" };
  const strap = STRAPS[view]!;
  return {
    back: kit,
    body: { hat: true },
    hat,
    on: {
      body:
        stroke(strap.d, p.line, 4.8) +
        stroke(strap.d, LEATHER, 2.8) +
        put(buckle(p), strap.at[0], strap.at[1], { sx: strap.at[2], sy: 0.9 }),
    },
  };
};
export const quillpupClimber: SkinLook = { draw, hatAt: HAT_AT };
