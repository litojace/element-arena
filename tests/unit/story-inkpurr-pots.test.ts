// Inkpurr's ink pots in chapter 3's comics: every pot in a row is one size,
// each stands dry on what it is on, and its face can be read from its side.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { InkpurrLook } from "../../apps/client/src/boss-inkpurr-rig";

const painted = vi.hoisted(() => [] as unknown[]);
vi.mock("../../apps/client/src/boss-inkpurr-rig", () => ({
  readyAtlas: async () => () => {},
  paintInkpurr: (_layer: unknown, _key: string, look: unknown) =>
    painted.push(look),
}));
import { prepareInkpurr } from "../../apps/client/src/story/comic/cast/inkpurr-rig";

const isPot = ({ who }: ComicActor) =>
  who === "inkpurr" || who === "inkpurrCopy";

describe("a row of pots", () => {
  it("is one size: a bigger one on the same line would be another cat", () => {
    const rows = COMICS.flatMap((comic) =>
      comic.pages.flatMap((page) =>
        page.panels.map((panel) => {
          const sizes = new Map<number, Set<number>>();
          for (const { spot } of panel.actors
            .filter(isPot)
            // (A copy going home shrinks into the real one: it was behind it.)
            .filter((a) => !a.leaves))
            sizes.set(
              spot.bottom,
              (sizes.get(spot.bottom) ?? new Set()).add(spot.height),
            );
          return { at: `${comic.id}/${page.id}`, sizes: [...sizes.values()] };
        }),
      ),
    );
    expect(rows.filter(({ sizes }) => sizes.length).length).toBeGreaterThan(8);
    expect(
      rows
        .filter(({ sizes }) => sizes.some((s) => s.size > 1))
        .map(({ at }) => at),
    ).toEqual([]);
  });
});

describe("Inkpurr drawn in a comic", () => {
  beforeEach(() => void painted.splice(0));

  const drawn = async (facing: "left" | "right" | "down", copy: boolean) => {
    const layer: Record<string, unknown> = {};
    for (const set of ["setDepth", "setPosition", "setScale", "setAlpha"])
      layer[set] = () => layer;
    const makeRig = await prepareInkpurr({ copy });
    const scene = { add: { graphics: () => layer }, textures: { list: {} } };
    const rig = makeRig(scene as never, 1);
    const order = { who: "inkpurr", facing, light: 0.75 } as never;
    rig.render({ order, held: "idle", mood: "happy" } as never, 0, 0, 0, 1, 1);
    return painted.at(-1) as InkpurrLook;
  };

  it("drips on nothing: a drop's dark spot by a copy would pass for a shadow", async () => {
    for (const copy of [true, false])
      expect((await drawn("down", copy)).crowd).toBe(true);
  });

  it("casts a shadow only if it is the real one", async () => {
    expect((await drawn("down", true)).shadow).toBeUndefined();
    expect((await drawn("down", false)).shadow).toBeDefined();
  });

  it("turns a little to us from either side", async () => {
    const right = (await drawn("right", true)).angle;
    const left = (await drawn("left", true)).angle;
    expect(Math.cos(right)).toBeGreaterThan(0.3);
    expect(Math.cos(left)).toBeLessThan(-0.3);
    // (Toward us is down the screen: a positive sine.)
    for (const angle of [right, left])
      expect(Math.sin(angle)).toBeGreaterThan(0.3);
  });
});
