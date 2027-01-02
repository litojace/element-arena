// Astrabun's mallet paw in an attack (1 Jan 2027): the strike that raises the
// free paw drew this one in, behind the belly, and the handle came out of the
// body with no paw on it.
import { describe, expect, it } from "vitest";
import { swingLimbs } from "../../apps/client/src/champion-redesign/rig-limbs";
import { astrabunPolished } from "../../apps/client/src/champion-redesign/plush/astrabun";

const TURNS = [-2.5, -1.2, -0.5, -0.1, 0, 0.1, 0.5, 1.2, 2.5];
/** How far the mallet arm swings out from the body (radians) when the game's
 *  pose turns both arms so. */
function outward(turn: number, dir: "down" | "up", casting: boolean) {
  const arm = () => ({ x: 0, rotation: turn, scaleY: 1 }),
    arms = { armL: arm(), armR: arm() };
  swingLimbs(astrabunPolished, arms, dir, { casting, lean: 0, fallen: 0 });
  // The arm on the viewer's right goes out with a turn below 0.
  return -arms.armR.rotation;
}

describe.each(["down", "up"] as const)("the mallet arm, seen %s", (dir) => {
  it.each(TURNS)("stays beside the body in a cast turned %d", (turn) => {
    expect(outward(turn, dir, true)).toBeGreaterThanOrEqual(0);
  });
  it.each(TURNS)("never slips behind it otherwise, turned %d", (turn) => {
    expect(outward(turn, dir, false)).toBeGreaterThan(-0.07);
  });
  it.each(TURNS)("keeps the mallet's head in sight, turned %d", (turn) => {
    expect(outward(turn, dir, true)).toBeLessThan(0.2);
  });
});
