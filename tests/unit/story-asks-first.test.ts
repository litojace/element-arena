import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  loadPictures,
  PICTURE_NAMES,
} from "../../apps/client/src/story/comic/scenery/pictures";
import { askedFirst } from "../../apps/client/src/story/world/picture-loads";

// On a slow line the first page stood 45 s behind the dens and the Plaza's
// pictures in the browser's queue (2 Jan 2027): what shows now asks first.
const asked: { src: string; fetchPriority: string }[] = [];
beforeAll(() =>
  vi.stubGlobal(
    "Image",
    class {
      fetchPriority = "auto";
      src = "";
      constructor() {
        asked.push(this);
      }
      decode = async () => {};
    },
  ),
);
afterAll(() => void vi.unstubAllGlobals());

describe("what the story shows now is asked for before everything else", () => {
  it("a comic's pictures", async () => {
    await loadPictures(PICTURE_NAMES.slice(0, 2));
    expect(asked.map((img) => img.fetchPriority)).toEqual(["high", "high"]);
  });
  it("every picture of a page of the map", () => {
    expect(askedFirst('<div><img src="a"><img class="b" src="b"></div>')).toBe(
      '<div><img fetchpriority="high" src="a"><img fetchpriority="high" class="b" src="b"></div>',
    );
  });
});
