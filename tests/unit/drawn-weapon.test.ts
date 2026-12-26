import { describe, expect, it } from "vitest";
import {
  carriedWeapon,
  type Pose,
  type WeaponInImage,
} from "../../apps/client/src/animation/drawn-weapon";

/** On the back: its hilt up at the right shoulder, its tip down at the left hip. */
const worn: Pose = { x: 2, y: -4, rotation: 0.1, scaleX: 0.5, scaleY: 0.48 };
const blade: WeaponInImage = { grip: [20, -5], tip: [-25, 18] };
const paw = { x: 30, y: 6, angle: 0.4 };

/** Where a point of its picture is in the rig. */
const seen = (p: Pose, [x, y]: readonly [number, number]) => {
  const dx = (x * p.scaleX) / 0.5,
    dy = (y * p.scaleY) / 0.5,
    cos = Math.cos(p.rotation),
    sin = Math.sin(p.rotation);
  return [p.x + dx * cos - dy * sin, p.y + dx * sin + dy * cos] as const;
};

describe("a weapon worn on the back", () => {
  it("rides on the body until it is drawn", () => {
    const at = carriedWeapon(worn, blade, paw, 0);
    expect(at.x).toBeCloseTo(worn.x);
    expect(at.y).toBeCloseTo(worn.y);
    expect(at.rotation).toBeCloseTo(worn.rotation);
  });

  it("lies in the paw by its grip, pointing where the arm holds it", () => {
    const at = carriedWeapon(worn, blade, paw, 1);
    const grip = seen(at, blade.grip),
      tip = seen(at, blade.tip);
    expect(grip[0]).toBeCloseTo(paw.x);
    expect(grip[1]).toBeCloseTo(paw.y);
    expect(Math.atan2(tip[1] - grip[1], tip[0] - grip[0])).toBeCloseTo(
      paw.angle,
      1,
    );
  });

  it("goes from one to the other without a jump, the short way round", () => {
    let last = carriedWeapon(worn, blade, paw, 0);
    for (let level = 0.05; level <= 1.001; level += 0.05) {
      const at = carriedWeapon(worn, blade, paw, level);
      const [x, y] = seen(at, blade.grip),
        [x0, y0] = seen(last, blade.grip);
      expect(Math.hypot(x - x0, y - y0)).toBeLessThan(2);
      expect(Math.abs(at.rotation - last.rotation)).toBeLessThan(0.3);
      last = at;
    }
  });
});
