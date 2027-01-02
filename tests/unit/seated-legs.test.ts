import { beforeAll, describe, expect, it, vi } from "vitest";
import { artOrigins } from "../../apps/client/src/animation/assets";
import { seatedKey } from "../../apps/client/src/animation/seat-cloth";
import { SeatedLegs } from "../../apps/client/src/animation/seated-legs";

vi.mock("phaser", () => ({ default: {} }));

/** A picture that remembers where it was put; the rest of it is nobody's
 *  business here. */
function picture(key: string) {
  const at = { x: 0, y: 0, texture: { key }, visible: true, flipX: false };
  const image: unknown = new Proxy(at, {
    get: (_, name) =>
      name in at
        ? at[name as keyof typeof at]
        : (x?: number, y?: number) => {
            if (name === "setPosition") Object.assign(at, { x, y });
            return image;
          },
    set: () => true,
  });
  return image as never;
}

describe("the legs of one who sits", () => {
  const keys = { legL: "test-right-legL", legR: "test-right-legR" };
  beforeAll(() => {
    for (const key of Object.values(keys))
      artOrigins.set(seatedKey(key), [0.5, 0.5]);
  });
  function shown(
    dir: "left" | "right" | "down",
    ahead?: { near: number; far: number },
  ) {
    const made: { x: number; y: number }[] = [],
      scene = {
        textures: { exists: () => true },
        add: {
          image: (_x: number, _y: number, key: string) => {
            const image = picture(key);
            made.push(image);
            return image;
          },
        },
      };
    new SeatedLegs(scene as never, { add() {}, seat() {} } as never).show(
      dir,
      1,
      {
        body: picture("test-right-body"),
        legL: picture(keys.legL),
        legR: picture(keys.legR),
      },
      { sx: 1, sy: 1, lowered: 0 },
      ahead,
    );
    const [far, near] = made.map(({ x, y }) => ({ x, y }));
    return { near: near!, far: far! };
  }
  it.each([
    ["right", 1],
    ["left", -1],
  ] as const)("slide ahead on the floor as it skids, facing %s", (dir, out) => {
    const plain = shown(dir),
      skids = shown(dir, { near: 7, far: 2 });
    expect(skids.near).toEqual({
      x: plain.near.x + 7 * out,
      y: plain.near.y,
    });
    expect(skids.far).toEqual({ x: plain.far.x + 2 * out, y: plain.far.y });
  });
});
