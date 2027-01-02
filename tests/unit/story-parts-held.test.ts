import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RigPixels } from "../../apps/client/src/animation/rig-raster";
import { PartsHeld } from "../../apps/client/src/story/comic/cast/parts-held";
import {
  poseKey,
  uniquePoses,
  type PaintedPose,
  type PoseOrder,
} from "../../apps/client/src/story/comic/comic-actors";
import { Pace } from "../../apps/client/src/story/comic/pace";

vi.mock("../../apps/client/src/animation/part-sheet", async (actual) => ({
  ...(await actual<object>()),
  sheetImage: () => Promise.resolve({}),
}));

const order = (who: PoseOrder["who"], more: Partial<PoseOrder> = {}) =>
  ({
    ...{ who, skin: null, pose: "idle", at: 0.3, facing: "down", tall: 0.5 },
    ...{ shell: false, ...more },
  }) as PoseOrder;

/** A still a hundred units tall, and of no weight. */
const still = {
  figure: { left: 0, right: 50, top: 0, bottom: 100 },
  canvas: { width: 0, height: 0 },
} as PaintedPose;

describe("the champions' parts a comic holds", () => {
  /** How much of each part's size is held, by its key. */
  let held: Map<string, number>;
  let painted: string[];
  beforeEach(() => {
    held = new Map();
    painted = [];
  });
  const pixels = {
    add: (key: string) => (painted.push(key), held.set(key, 1)),
    hold: (key: string, share: number) =>
      void held.set(key, Math.min(held.get(key)!, share)),
  } as unknown as RigPixels;

  /** A comic of these pages, `room` bytes for its parts; `share`: how much of
   *  a part is drawn for a figure as tall as its panel. */
  const comicOf = (pages: PoseOrder[][], room: number, share = 1) => {
    const orders = pages.flat();
    const look = { share };
    const parts = new PartsHeld(
      pixels,
      {
        orders,
        poses: uniquePoses(orders),
        sizes: new Map(orders.map((o) => [o.who, 3])),
        ownLookSize: 2,
        playedAt: (_, perUnit) => Math.min(1, perUnit * 100 * look.share),
      },
      { painting: room, least: room },
    );
    const make = async (page: number) => {
      const whole: string[][] = [];
      for await (const some of parts.loaded(pages[page], Pace.hurried())) {
        whole.push(some.map((o) => o.who));
        for (const o of some) parts.drawn(o, still);
      }
      return whole;
    };
    return { parts, make, look };
  };
  const sharesOf = (who: string) => [
    ...new Set([...held].filter(([k]) => k.includes(who)).map(([, s]) => s)),
  ];
  const cast = [order("pyranda"), order("tidefin")];
  const LOTS = 1e9;

  it("stay as they were painted while there is room", async () => {
    const { make } = comicOf([cast], LOTS);
    expect(await make(0)).toEqual([["pyranda", "tidefin"]]);
    expect(sharesOf("pyranda")).toEqual([1]);
    expect(sharesOf("tidefin")).toEqual([1]);
  });

  it("come a champion at a time where there isn't, and leave what panels draw", async () => {
    const { make } = comicOf([cast], 1);
    expect(await make(0)).toEqual([["pyranda"], ["tidefin"]]);
    // (Half the panel's height, in the only panel each is in.)
    expect(sharesOf("pyranda")).toEqual([0.5]);
    expect(sharesOf("tidefin")).toEqual([0.5]);
  });

  it("are painted whole again for a later page's still, and only for one", async () => {
    const pages = [cast, [cast[0]], [order("pyranda", { pose: "happy" })]];
    const { make } = comicOf(pages as PoseOrder[][], 1);
    await make(0);
    painted.length = 0;
    await make(1);
    expect(painted).toEqual([]);
    await make(2);
    expect(painted.length).toBeGreaterThan(0);
    expect(painted.every((key) => key.includes("pyranda"))).toBe(true);
  });

  it("are held for the biggest panel a pose plays in, were it a later one", async () => {
    const closeUp = order("pyranda", { tall: 0.75 });
    const { make } = comicOf([cast, [closeUp]], 1);
    expect(poseKey(closeUp)).toBe(poseKey(cast[0]));
    await make(0);
    expect(sharesOf("pyranda")).toEqual([0.75]);
  });

  it("are held for nobody who never moves", async () => {
    const photo = order("pyranda", { plays: false });
    const { make } = comicOf([[photo, cast[1]]], 1);
    await make(0);
    expect(sharesOf("pyranda")).toEqual([0]);
  });

  it("come back finer for a panel that grew, and as they are for a page shown again", async () => {
    const { make, parts, look } = comicOf([cast], 1);
    await make(0);
    const [key] = [...held.keys()].filter((k) => k.includes("pyranda"));
    expect(parts.isShort(key, 0.5)).toBe(false);
    look.share = 1.6;
    expect(parts.isShort(key, 0.8)).toBe(true);
    await parts.sharpen([cast[0]], Pace.hurried());
    expect(sharesOf("pyranda")).toEqual([0.8]);
    expect(sharesOf("tidefin")).toEqual([0.5]);
    expect(parts.isShort(key, 0.8)).toBe(false);

    painted.length = 0;
    await parts.repaint([cast[1]], Pace.hurried());
    expect(painted[0]).toContain("tidefin");
    expect(new Set(painted)).toEqual(new Set(held.keys()));
    expect(sharesOf("pyranda")).toEqual([0.8]);
    expect(sharesOf("tidefin")).toEqual([0.5]);
  });
});
