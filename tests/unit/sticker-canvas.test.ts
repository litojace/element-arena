// A sticker shown in a fight loads nothing: it is drawn from the picture the
// loading screen waited for (docs/story-stickers.md). A new <img> of it asked
// the network again on CI's Chromium 141, and was empty as it showed.
import { expect, test, vi } from "vitest";

let images = 0;
class Picture {
  complete = false;
  naturalWidth = 0;
  src = "";
  constructor() {
    images++;
  }
  decode = async () => {
    this.complete = true;
    this.naturalWidth = 256;
  };
  cloneNode() {
    return new Picture();
  }
}
const drawn: unknown[][] = [];
class Canvas {
  width = 0;
  height = 0;
  className = "";
  attributes = new Map<string, string>();
  getContext = () => ({
    drawImage: (...args: unknown[]) => drawn.push(args),
  });
  setAttribute(name: string, value: string) {
    this.attributes.set(name, value);
  }
}
vi.stubGlobal("Image", Picture);
vi.stubGlobal("window", { devicePixelRatio: 2 });

const { stickerPicture, stickersWarm } =
  await import("../../apps/client/src/story/stickers/sticker-pictures");
const { stickerElement } =
  await import("../../apps/client/src/story/stickers/sticker-view");
vi.stubGlobal("document", { createElement: () => new Canvas() });

test("a sticker shown after the loading screen is drawn at once, with no new picture", async () => {
  expect(stickersWarm()).toBe(false);
  await vi.waitFor(() => expect(stickersWarm()).toBe(true));
  const loaded = images;
  const shown = [stickerElement("c3-boo", 30), stickerElement("c3-boo", 30)];
  expect(images, "pictures asked for as it shows").toBe(loaded);
  expect(drawn).toEqual([
    [stickerPicture("c3-boo"), 0, 0, 60, 60],
    [stickerPicture("c3-boo"), 0, 0, 60, 60],
  ]);
  // An element of its own for each line, as sharp as the screen.
  expect(shown[0]).not.toBe(shown[1]);
  expect(shown[0]!.width).toBe(60);
});
