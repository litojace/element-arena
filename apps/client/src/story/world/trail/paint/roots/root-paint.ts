/** How the finale's trail paints a row of its root table (hall-roots.ts):
 *  with the comic's root painters, in the hall's frame. */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import {
  drawLimbs,
  goesIn,
  limb,
  plantedRoot,
  rootlets,
  spineOf,
  type Spine,
} from "../../../../comic/scenery/paint/roots-wood";
import { footShade } from "../../../../comic/scenery/paint/roots-shadows";
import { lookOf, type HallRoot } from "./hall-roots";
import { fromHall, inHall, inUnits, toHall } from "./place";

const ownPoints = ({ points }: HallRoot) =>
  points.map(([x, y]) => toHall(x, y));

/** A root's line on the trail as it is painted, its thickness with it. */
export const spineOnTrail = (root: HallRoot): Spine[] =>
  spineOf(ownPoints(root), lookOf(root)).map((s) => {
    const [x, y] = fromHall(s.x, s.y);
    return { ...s, x, y, r: s.r / inUnits(1), at: s.at / inUnits(1) };
  });

/** Each on its own, standing in the roof and the floor as its row says. */
export function paintRoots(c: Ctx, roots: readonly HallRoot[]) {
  inHall(c, (own) => {
    for (const root of roots) {
      const points = ownPoints(root),
        look = lookOf(root);
      const [fx, fy] = points[points.length - 1];
      if (root.grows.floor) footShade(own, fx, fy + 3, look.to * 1.3, 0.75);
      rootlets(own, spineOf(points, look), 5, 66, look.seed, look.far);
      plantedRoot(own, points, look, root.grows);
    }
  });
}

/** Grown out of each other, so none is cut off from the next; their tips go
 *  into the ground. */
export function paintGrownTogether(c: Ctx, roots: readonly HallRoot[]) {
  inHall(c, (own) => {
    const limbs = roots.map((root) => limb(ownPoints(root), lookOf(root)));
    for (const { spine, look } of limbs) {
      const tip = spine[spine.length - 1];
      footShade(own, tip.x - look.from, tip.y - 2, look.from * 1.8, 0.7);
    }
    rootlets(own, limbs[0].spine, 11, 66, 511);
    drawLimbs(own, limbs);
    for (const { spine } of limbs) {
      const tip = spine[spine.length - 1];
      goesIn(own, tip.x + 4, tip.y + 3, 26);
    }
  });
}
