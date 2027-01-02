import { describe, expect, it, vi } from "vitest";
import {
  swungTo,
  withThing,
} from "../../apps/client/src/story/comic/cast/thing-in-hand";
import type { ThingInHand } from "../../apps/client/src/story/comic/comic-types";

/** An image that remembers what it was last told, and answers itself. */
const fakeImage = () => {
  const told: Record<string, unknown[]> = {};
  const image: unknown = new Proxy(
    {},
    {
      get:
        (_, call: string) =>
        (...args: unknown[]) => {
          told[call] = args;
          return image;
        },
    },
  );
  return { image, told };
};

/** What the thing's picture is told as its figure faces `facing`. */
function held(thing: ThingInHand, facing: "left" | "right") {
  const { image, told } = fakeImage();
  const scene = {
    textures: { exists: () => true, get: () => ({}) },
    add: { image: () => image },
  };
  const figure = () => ({
    render: vi.fn(),
    trigger: vi.fn(),
    destroy: vi.fn(),
  });
  const rig = withThing(figure as never, thing, {
    width: 150,
    height: 40,
  } as HTMLCanvasElement)(scene as never, 0, {} as never);
  rig.render({ order: { facing }, ms: 0, changed: 1 } as never, 0, 0, 0, 1, 1);
  const [across, down] = told.setScale as number[];
  return { flipped: across === -down, tilt: told.setRotation?.[0] as number };
}

const PEN: ThingInHand = {
  picture: "pen",
  x: 39,
  up: 24,
  width: 32,
  tilt: -14,
};

describe("a thing in a figure's hand", () => {
  it("that points turns its picture with the figure's face", () => {
    const right = held({ ...PEN, points: true }, "right");
    const left = held({ ...PEN, points: true }, "left");
    expect(right.flipped).toBe(false);
    expect(left.flipped).toBe(true);
    expect(left.tilt).toBeCloseTo(-right.tilt);
  });

  it("that doesn't point is never mirrored", () => {
    expect(held(PEN, "left").flipped).toBe(false);
  });
});

describe("a thing that swings (a bundle on a stick)", () => {
  const thing = {
    picture: "snack-on-stick",
    x: 38,
    up: 24,
    width: 64,
    swings: { degrees: 3, about: { x: 8, up: 4 }, every: 430 },
  } as const;
  it("hangs at rest when its figure stands, and in a still", () => {
    for (const frame of [{ speed: 0, ms: 200 }, { speed: 1 }])
      expect(swungTo(thing, frame)).toEqual({ x: 38, up: 24, turned: 0 });
  });
  it("swings both ways with the steps, and never leaves the hand", () => {
    const reach = Math.hypot(30, 20);
    const turns = Array.from({ length: 20 }, (_, i) => {
      const { x, up, turned } = swungTo(thing, { speed: 1, ms: i * 43 });
      expect(Math.hypot(x - 8, up - 4)).toBeCloseTo(reach);
      return (turned * 180) / Math.PI;
    });
    expect(Math.max(...turns)).toBeCloseTo(3, 0);
    expect(Math.min(...turns)).toBeCloseTo(-3, 0);
  });
});
