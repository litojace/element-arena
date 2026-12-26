import { describe, expect, it } from "vitest";
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";

type Point = { x: number; y: number };
const SKIN = "pyranda-nova-vanguard",
  HEAD = { x: 200, y: 120 };

/** What the skin's effect draws half a second after an entrance, on a pen that
 * only listens. */
function drawn() {
  const calls: { name: string; args: unknown[] }[] = [];
  const pen: unknown = new Proxy(
    {},
    {
      get:
        (_, name) =>
        (...args: unknown[]) => {
          calls.push({ name: String(name), args });
          return pen;
        },
    },
  );
  const frame = (now: number, greeting: boolean) =>
    drawSkinFx(
      {
        g: pen,
        under: pen,
        emit: () => {},
        chance: () => false,
        x: 200,
        y: 174,
        headX: HEAD.x,
        headY: HEAD.y,
        sc: 1,
        now,
        dt: 1 / 60,
        angle: Math.PI / 2,
        greeting,
        // The skin's own entrance stays out: only its motif is over the head.
        sceneOut: "worn",
        ambient: true,
      } as unknown as FxContext,
      SKIN_ART[SKIN],
      1,
    );
  frame(300, true);
  calls.length = 0;
  frame(800, false);
  return calls;
}

describe("Pyranda's flame-heart", () => {
  // It was a white cross, a sign that belongs to others.
  it("draws a heart over the head, and no cross", () => {
    const calls = drawn(),
      overhead = (y: number) => y < HEAD.y;
    const bars = calls.filter(
      ({ name, args }) => name === "fillRect" && overhead(args[1] as number),
    );
    expect(bars).toEqual([]);
    const hearts = calls
      .filter(({ name }) => name === "fillPoints")
      .map(({ args }) => args[0] as Point[])
      .filter((points) => points.every(({ y }) => overhead(y)));
    expect(hearts).toHaveLength(2);
    for (const points of hearts) {
      const lowest = points.reduce((a, b) => (b.y > a.y ? b : a));
      expect(lowest.x, "its point is in the middle").toBeCloseTo(HEAD.x);
    }
  });
});
