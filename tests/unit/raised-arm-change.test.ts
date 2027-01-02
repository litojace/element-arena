import { describe, expect, it, vi } from "vitest";
import { FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { pawsFrom } from "../../apps/client/src/champion-redesign/rig-limbs";
import { fakeRig } from "./fake-rig";

/**
 * A raised arm is another drawing than the one at rest. Where one takes over
 * from the other nobody may see it: the paw goes on as it went, and so does
 * the shoulder (owner, 1 Jan: "khớp vai bị sai").
 */
vi.mock("phaser", () => ({ default: {} }));

/** Held for this long, then let go (ms). */
const HELD = 1800,
  ENDS = 3000,
  /** Steps this fine leave hardly any motion in one: what is left is a jump. */
  STEP = 4;
/** The most a paw or a shoulder may jump (rig pixels). */
const JUMP = 1;
type Move = "greet" | "victory";
type Arm = "armL" | "armR";

/** Where an arm's shoulder and paw are from the front at each step, and
 *  whether its raised drawing shows. */
function steps(id: CharacterId, move: Move, arm: Arm) {
  const paws = pawsFrom(POLISHED[id]!)!,
    out = arm === "armR" ? 1 : -1,
    { frame, part } = fakeRig(id);
  frame(0);
  const image = part(new RegExp(`-down-${arm}`));
  return Array.from({ length: ENDS / STEP }, (_, i) => {
    const now = (i + 1) * STEP;
    frame(now, { [move]: now < HELD });
    const raised = image.texture.key.includes("-raised"),
      [x, y] = raised ? paws.raised : paws.rest,
      dx = out * x * image.scaleX,
      dy = y * image.scaleY,
      [sin, cos] = [Math.sin(image.rotation), Math.cos(image.rotation)];
    return {
      raised,
      shown: image.visible && image.alpha === 1,
      shoulder: [image.x, image.y],
      paw: [image.x + dx * cos - dy * sin, image.y + dx * sin + dy * cos],
    };
  });
}
const apart = ([ax, ay]: number[], [bx, by]: number[]) =>
  Math.hypot(ax - bx, ay - by);

describe.each(
  FIGHTER_IDS.filter((id) => POLISHED[id]?.raisedArms?.includes("down")),
)("%s raises its arms and lowers them", (id) => {
  it("with no jump where the drawings change over", () => {
    let changes = 0;
    for (const move of ["greet", "victory"] as const)
      for (const arm of ["armL", "armR"] as const) {
        const all = steps(id, move, arm);
        expect(all.every((s) => s.shown)).toBe(true);
        for (let i = 2; i < all.length - 1; i++) {
          if (all[i].raised === all[i - 1].raised) continue;
          changes++;
          for (const at of ["paw", "shoulder"] as const) {
            const step = (j: number) => apart(all[j][at], all[j - 1][at]),
              jump = step(i) - Math.max(step(i - 1), step(i + 1));
            expect(
              jump,
              `${move}: ${arm}'s ${at}, ${i * STEP} ms`,
            ).toBeLessThan(JUMP);
          }
        }
      }
    expect(changes).toBeGreaterThan(0);
  });
});
