import { expect, it } from "vitest";
import {
  paintStillPiece,
  type PlayedPiece,
} from "../../apps/client/src/art/still-piece-paint";
import { stillPiece } from "../../apps/client/src/skins/still-piece";

/**
 * art/still-piece-paint.ts: Low's Wardrobe lays a still Entrance or Victory
 * round a fighter whose own picture stays where it is.
 */

/** Where a piece's origin was put on the canvas behind the fighter. */
function originOf(id: string | undefined, skin?: string) {
  const moved: number[][] = [];
  const canvas = () =>
    new Proxy({} as Record<string, unknown>, {
      get: (own, name: string) =>
        name in own
          ? own[name]
          : name === "translate"
            ? (...at: number[]) => moved.push(at)
            : () => ({ addColorStop() {} }),
      set: (own, name: string, value) => ((own[name] = value), true),
    }) as unknown as CanvasRenderingContext2D;
  paintStillPiece(canvas(), canvas(), { slot: "victory", id, skin }, "voltkit");
  return moved[0];
}

it("lays what the fighter stands on as much lower as it is high", () => {
  const lift = stillPiece("victory", "rockslide-flex").lift;
  expect(lift).toBeGreaterThan(10);
  const [x, y] = originOf("trophy-victory");
  // Two art units to a rig unit.
  expect(originOf("rockslide-flex")).toEqual([x, y + lift * 2]);
});

it("shows a Legendary skin's scenes where none is worn, its landing under a worn entrance", () => {
  const strokes = (piece: PlayedPiece) => {
    let drawn = 0;
    const canvas = () =>
      new Proxy({} as Record<string, unknown>, {
        get: (own, name: string) =>
          name in own
            ? own[name]
            : () => {
                if (name === "fill" || name === "stroke") drawn++;
                return { addColorStop() {} };
              },
        set: (own, name: string, value) => ((own[name] = value), true),
      }) as unknown as CanvasRenderingContext2D;
    paintStillPiece(canvas(), canvas(), piece, "voltkit");
    return drawn;
  };
  const skin = "voltkit-stars-stripes",
    win = { slot: "victory", id: "trophy-victory" } as const,
    land = { slot: "entrance", id: "garden-entrance" } as const;
  // One big scene at a time (skins/own-scene.ts).
  expect(strokes({ slot: "victory", skin })).toBeGreaterThan(20);
  expect(strokes({ ...win, skin })).toBe(strokes(win));
  const scene = strokes({ slot: "entrance", skin }),
    landing = strokes({ ...land, skin }) - strokes(land);
  expect(landing).toBeGreaterThan(0);
  expect(scene).toBeGreaterThan(landing);
});
