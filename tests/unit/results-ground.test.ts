// The results' stage has a picture of every arena a match can be fought on
// (results/stage/ground.ts). The weekly arcade plays on the Conductor Ring,
// a raid's arena: its results threw instead of showing.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ARENAS, type ArenaId } from "../../packages/shared/src/index";
import { SPIRE_FLOORS } from "../../packages/shared/src/spire";
import {
  groundKey,
  groundOf,
} from "../../apps/client/src/results/stage/ground";
import { MODELED_RAID_RECT } from "../../apps/client/src/court-frame";
import { MODELED_ARENAS } from "../../apps/client/src/courts/modeled-raid";
import { modeledPictures } from "../../apps/client/src/courts/modeled-pictures";
import { WORLD } from "../../apps/client/src/world-art";
import { canvasLog } from "./canvas-log";
import { stubPictureBytes } from "./picture-bytes";

/** A modeled court's ground asks for its pictures at once; Node has no Image. */
class ReadyImage {
  complete = true;
  naturalWidth = 1;
  decode = () => Promise.resolve();
}
beforeEach(() => {
  vi.stubGlobal("Image", ReadyImage);
  stubPictureBytes();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it.each(Object.keys(ARENAS) as ArenaId[])(
  "%s has its ground",
  async (arena) => {
    const { layers } = groundOf({ arena });
    expect(layers.length).toBeGreaterThan(1);
    await Promise.all(layers.map(({ paint }) => paint));
  },
);

it("a modeled raid arena loads its pictures, and lets them go once painted", async () => {
  const world = () => groundOf({ arena: "conductor-ring" }).layers[0];
  expect(world()).toMatchObject({ y: WORLD.y, height: WORLD.height });
  const loaded = vi
    .spyOn(modeledPictures, "whenReady")
    .mockResolvedValue(undefined);
  const drop = vi.spyOn(modeledPictures, "drop").mockReturnValue(undefined);
  const drawn = vi.spyOn(modeledPictures, "draw").mockReturnValue(true);
  MODELED_ARENAS["conductor-ring"] = {
    name: "raid-tried",
    cover: [],
    plain: { ground: "#777", wall: "#555", cover: "#999", coverEdge: "#222" },
  };
  try {
    const { layers } = groundOf({ arena: "conductor-ring" });
    const { x, y, w: width, h: height } = MODELED_RAID_RECT;
    expect(layers[0]).toMatchObject({ x, y, width, height });
    const log = canvasLog();
    for (const [name, value] of Object.entries(log.page))
      vi.stubGlobal(name, value);
    for (const { paint } of layers) {
      expect(drop).not.toHaveBeenCalled();
      (await paint)(log.c);
    }
  } finally {
    delete MODELED_ARENAS["conductor-ring"];
  }
  const names = ["raid-tried-floor", "raid-tried-around"];
  expect(loaded.mock.calls[0][0]).toEqual(names);
  expect(drawn.mock.calls.map(([, name]) => name).sort()).toEqual(names.sort());
  expect(drop).toHaveBeenCalledOnce();
});

// Each floor of a climb made the stage's ground again, and with it fetched the
// zone's five pictures in the middle of the climb.
describe("a climb in a modeled Spire zone", () => {
  const on = (floor: number) =>
    ({
      raid: { boss: "grumblecrag", spire: SPIRE_FLOORS[floor] },
    }) as unknown as Parameters<typeof groundKey>[0];

  it("keeps one ground for the zone, and another for its boss floor", () => {
    expect(groundKey(on(2))).toBe(groundKey(on(1)));
    expect(groundKey(on(9))).toBe(groundKey(on(1)));
    expect(groundKey(on(10))).not.toBe(groundKey(on(1)));
  });

  it("loads only the two pictures that ground is made from", async () => {
    const loaded = vi
      .spyOn(modeledPictures, "whenReady")
      .mockResolvedValue(undefined);
    await Promise.all(groundOf(on(1)).layers.map(({ paint }) => paint));
    expect(new Set(loaded.mock.calls.flatMap(([names]) => names))).toEqual(
      new Set(["spire-zone-1-floor", "spire-zone-1-around"]),
    );
  });
});
