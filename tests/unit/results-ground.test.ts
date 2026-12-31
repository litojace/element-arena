// The results' stage has a picture of every arena a match can be fought on
// (results/stage/ground.ts). The weekly arcade plays on the Conductor Ring,
// a raid's arena: its results threw instead of showing.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ARENAS, type ArenaId } from "../../packages/shared/src/index";
import { groundOf } from "../../apps/client/src/results/stage/ground";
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
