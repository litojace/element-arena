import { describe, expect, it } from "vitest";
import { alongSpine } from "../../apps/client/src/champion-redesign/kit";
import { ARM_POSES } from "../../apps/client/src/champion-redesign/plush/arm-poses";
import { armShape } from "../../apps/client/src/champion-redesign/plush/arm-shape";
import type { ArmRest } from "../../apps/client/src/champion-redesign/plush/arm-rest";
import type { Spine } from "../../apps/client/src/champion-redesign/plush/materials";

// The owner, 24 Dec: arms that looked stuck on, with lines that stopped in the air.
const poses = Object.entries(ARM_POSES);
const start = (d: string) =>
  d
    .match(/^M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/)!
    .slice(1)
    .map(Number);

/** How far one of an arm's edges runs back on itself: more than a hair is a hook. */
const foldedBack = (spine: Spine) => {
  const points = alongSpine(spine, 81);
  const back = ([1, -1] as const).map((way) =>
    points.slice(1).reduce((sum, p, i) => {
      const was = points[i];
      const x = p.x + p.dy * p.half * way - (was.x + was.dy * was.half * way),
        y = p.y - p.dx * p.half * way - (was.y - was.dx * was.half * way);
      return sum + Math.max(0, -(x * p.dx + y * p.dy));
    }, 0),
  );
  return Math.max(...back);
};

describe("the shape of a resting arm", () => {
  it.each(poses)("%s: in front its line starts under the chin", (_, pose) => {
    // The head covers what is above y 116 (its lower edge, before the limbs' 0.86).
    const [x, y] = start(armShape(pose.front.spine, null).edge);
    expect(y).toBeLessThan(116);
    expect(x).toBeGreaterThan(100);
  });

  it.each(poses.filter(([, pose]) => pose.side))(
    "%s: across the body its shoulder is open, and its lines start from nothing",
    (_, pose) => {
      const { fill, edge, crease, opens } = armShape(
        pose.side!.spine,
        "across",
        pose.side!.starts,
      );
      // Filled up to the shoulder, lined from further down, on both sides.
      expect(fill.endsWith("Z")).toBe(true);
      expect(edge.endsWith("Z")).toBe(false);
      expect(start(edge)[1]).toBeGreaterThan(start(fill)[1]);
      // Each line swells from a point, and both have begun below the chin.
      expect(crease.match(/M/g)).toHaveLength(2);
      expect(opens).toBeGreaterThan(116);
    },
  );

  it.each(poses.filter(([, pose]) => pose.side))(
    "%s: across the body the elbow folds into no hook",
    (_, pose) => expect(foldedBack(pose.side!.spine)).toBeLessThan(0.3),
  );

  it.each(["astrabun"] as const)(
    "%s: the arm that holds hangs like the other in profile, its paw under its elbow",
    (id) => {
      const pose: ArmRest = ARM_POSES[id];
      const [[rootX, rootY], ...rest] = pose.holdSide!.spine,
        [x, y] = rest.at(-1)!;
      expect(Math.abs(x - rootX)).toBeLessThan(14);
      expect(y - rootY).toBeGreaterThan(28);
      expect(foldedBack(pose.holdSide!.spine)).toBeLessThan(0.3);
    },
  );

  it.each(poses)("%s: in front its crease thins to a point", (_, pose) => {
    const { crease } = armShape(pose.front.spine, null);
    // One filled shape, never strokes of two widths, that ends where it turns.
    expect(crease.match(/M/g)).toHaveLength(1);
    expect(crease.endsWith("Z")).toBe(true);
  });

  it.each(["astrabun"] as const)(
    "%s: the arm that holds is as thick as the free one",
    (id) => {
      const pose: ArmRest = ARM_POSES[id];
      expect(pose.hold).toBeDefined();
      const widest = (spine: Spine) => Math.max(...spine.map(([, , h]) => h));
      expect(
        Math.abs(widest(pose.hold!.spine) - widest(pose.front.spine)),
      ).toBeLessThan(0.6);
    },
  );
});
