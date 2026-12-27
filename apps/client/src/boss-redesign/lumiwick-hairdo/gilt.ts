// What a gilded one wears: a gold wire on every rib, every other fold of its
// paper in gold leaf, broad enough to read on a phone, and a chain of drops
// over its hoop. It lies over the paper of every chapter.
import type { Ctx } from "../kit/brush";
import { smooth, type Paint, type Rgb } from "../kit/color";
import { added, litIn, metal } from "../own-kit/light";
import { blend } from "../kit/solid";
import { paintField } from "../own-kit/march";
import { BRASS } from "./palette";
import { paintHoop } from "./paper";
import { LANTERN, VIEWS, betweenRibs, burntTo, foldAt, skinAt } from "./shape";

/** Leaf is warmer than the brass of its hoop. */
const LEAF: Rgb = [255, 178, 24];
const CHAIN = { swags: 12, y: 51, sag: 7, half: 1.9, drop: 4.2 };
/** How far inside the chain's gold a point of the paper is, in units. */
function inChain(around: number, y: number) {
  const along = (around / (Math.PI * 2)) * CHAIN.swags,
    share = along - Math.floor(along),
    hangs = CHAIN.y - CHAIN.sag * Math.sin(share * Math.PI),
    wide = ((Math.PI * 2) / CHAIN.swags) * skinAt(y),
    knot = Math.min(share, 1 - share) * wide;
  return Math.max(
    CHAIN.half - Math.abs(y - hangs),
    CHAIN.drop - Math.hypot(knot, y - CHAIN.y),
    CHAIN.drop * 0.8 -
      Math.hypot((share - 0.5) * wide, y - CHAIN.y + CHAIN.sag + 3),
  );
}
export function paintGilt(ctx: Ctx, view: number) {
  const litBy = litIn(VIEWS[view]);
  paintField(ctx, LANTERN, VIEWS[view], (hit): Paint => {
    const { x, y, z } = hit.p,
      wire = smooth(0.52, 0.34, betweenRibs(y)),
      inside = inChain(Math.atan2(x, z), y),
      chain = smooth(-0.8, 0, inside),
      leaf = foldAt(y) % 2 ? 1 : 0,
      // The top of it has burned away.
      stands = smooth(12, 16, burntTo(view, hit.p) - y),
      gold = blend(metal(BRASS, hit, litBy(hit, LANTERN)), LEAF, leaf * 0.45),
      // Bright along its middle, dark where it meets the paper.
      round = Math.max(
        smooth(0.42, 0.1, betweenRibs(y)) * wire,
        smooth(0, 1.2, inside),
        // The leaf is brightest where its fold puffs out.
        leaf * smooth(0.3, 1, betweenRibs(y)) * 0.75,
      ),
      [r, g, b] = added(
        blend(gold, [120, 58, 10], 0.6 * (1 - round)),
        [255, 226, 130],
        round * 0.6,
      );
    return [r, g, b, Math.max(wire, chain, leaf) * stands];
  });
  // Its hoop as well, untouched by the tint of the paper under it.
  paintHoop(ctx, view, "lit");
}
/** How much warmer the fire shows through it. */
export const GILT_GLOW = 0.2;
const DEEP = 0xf6b082,
  WARM = 0xffefcf;
/** Its paper and streamers turn deeper, so the gold stands out on them. */
export const giltTint = (piece: string) =>
  /^(paper|arm_\w+_(root|free))/.test(piece) ? DEEP : WARM;
