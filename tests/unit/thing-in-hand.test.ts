import { describe, expect, it, vi } from "vitest";
import { withThing } from "../../apps/client/src/story/comic/cast/thing-in-hand";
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
