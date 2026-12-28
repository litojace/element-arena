import { describe, expect, it } from "vitest";
import type { Point } from "../../scripts/series/engine/arms";
import { posesOf } from "../../scripts/series/engine/arm-poses";
import { BONES, type Bones } from "../../scripts/series/engine/skeleton";
import { edgeOf, type Jointed } from "../../scripts/series/props/arm-outline";

const CAST = ["voltkit", "pyranda", "mossloth"] as const;
const down = (at: Point, turned: number, long: number): Point => ({
  x: at.x + Math.sin((turned * Math.PI) / 180) * long,
  y: at.y + Math.cos((turned * Math.PI) / 180) * long,
});
function jointed(who: (typeof CAST)[number], turned: Bones): Jointed {
  const { upper, fore, half } = BONES[who],
    shoulder = { x: 0, y: 0 },
    elbow = down(shoulder, turned.upper, upper);
  return { shoulder, elbow, paw: down(elbow, turned.fore, fore), half };
}
/** How much the line turns back against its own bend, in radians, as far as
 *  just past the elbow. */
function dips(arm: Jointed) {
  const line = edgeOf(arm, "outer", 9).filter(
    ({ x, y }) =>
      (x - arm.elbow.x) * (arm.paw.x - arm.elbow.x) +
        (y - arm.elbow.y) * (arm.paw.y - arm.elbow.y) <=
      0,
  );
  const turns = line.slice(2).map((c, i) => {
    const [a, b] = [line[i], line[i + 1]],
      one = { x: b.x - a.x, y: b.y - a.y },
      two = { x: c.x - b.x, y: c.y - b.y };
    return Math.atan2(
      one.x * two.y - one.y * two.x,
      one.x * two.x + one.y * two.y,
    );
  });
  const way = Math.sign(turns.reduce((sum, turn) => sum + turn, 0));
  return Math.max(0, ...turns.map((turn) => -turn * way));
}

describe("the outside of a bent arm", () => {
  const bent = CAST.flatMap((who) =>
    (["belly", "hip", "lap", "nut"] as const).map(
      (pose) => [who, pose, posesOf(who).front[pose]] as const,
    ),
  );
  it.each(bent)("%s, %s: one round curve with no dip", (who, _pose, bones) => {
    expect(dips(jointed(who, bones))).toBeLessThan(0.005);
  });
});
