// A sticker in a line of chat is loaded already as it shows, on browsers
// that load even a copy of a loaded picture later (docs/story-stickers.md).
import { expect, test, vi } from "vitest";

/** A picture whose every copy loads later, as in Chromium 141. */
class LatePicture {
  complete = false;
  naturalWidth = 0;
  src = "";
  className = "";
  decode = async () => {
    await new Promise((done) => setTimeout(done, 1));
    this.complete = true;
    this.naturalWidth = 256;
  };
  cloneNode() {
    const copy = new LatePicture();
    copy.src = this.src;
    return copy;
  }
}
vi.stubGlobal("Image", LatePicture);

const { stickerPicture, stickersWarm } =
  await import("../../apps/client/src/story/stickers/sticker-pictures");
const { stickerElement } =
  await import("../../apps/client/src/story/stickers/sticker-view");

test("a sticker shown after the loading screen is loaded, each time", async () => {
  expect(stickersWarm()).toBe(false);
  await vi.waitFor(() => expect(stickersWarm()).toBe(true));
  const kept = stickerPicture("c3-boo");
  const shown = new Set([kept]);
  for (let line = 1; line <= 3; line++) {
    const image = stickerElement("c3-boo")!;
    expect(image.naturalWidth, `line ${line}`).toBe(256);
    expect(image.src).toBe(kept!.src);
    // An element of its own: one can't stand in two lines.
    expect(shown.has(image)).toBe(false);
    shown.add(image);
    await new Promise((done) => setTimeout(done, 5));
  }
  // The one the arena and the Plaza draw from stays where it was.
  expect(stickerPicture("c3-boo")).toBe(kept);
  expect(kept!.className).toBe("");
});
