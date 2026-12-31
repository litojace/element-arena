// The results' stage has a picture of every arena a match can be fought on
// (results/stage/ground.ts). The weekly arcade plays on the Conductor Ring,
// a raid's arena: its results threw instead of showing.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ARENAS, type ArenaId } from "../../packages/shared/src/index";
import { groundOf } from "../../apps/client/src/results/stage/ground";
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
