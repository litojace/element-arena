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

it("shows what a Legendary skin brings, alone or under the worn piece", () => {
  const strokes = (piece: Omit<PlayedPiece, "slot">) => {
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
    paintStillPiece(
      canvas(),
      canvas(),
      { slot: "victory", ...piece },
      "voltkit",
    );
    return drawn;
  };
  const skin = "voltkit-stars-stripes",
    id = "trophy-victory";
  expect(strokes({ skin })).toBeGreaterThan(20);
  expect(strokes({ skin, id })).toBe(strokes({ skin }) + strokes({ id }));
});
