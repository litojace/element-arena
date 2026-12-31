import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PictureShelf } from "../../apps/client/src/art/picture-shelf";
import { PICTURE_STILL_MS } from "../../apps/client/src/art/picture-download";
import { stubPictureBytes } from "./picture-bytes";

/** An <img> whose decoding the test ends, by address. */
let decoding: Map<string, { ok: () => void; fail: (e: Error) => void }>;
class FakeImage {
  src = "";
  complete = false;
  naturalWidth = 0;
  decode() {
    return new Promise<void>((ok, fail) =>
      decoding.set(this.src, { ok, fail }),
    );
  }
}
const drawImage = vi.fn(),
  fillRect = vi.fn();
const canvas = () =>
  ({ drawImage, fillRect }) as unknown as CanvasRenderingContext2D;
const TO = { x: 1, y: 2, w: 30, h: 40 };
const settle = () => vi.advanceTimersByTimeAsync(0);

beforeEach(() => {
  vi.useFakeTimers();
  decoding = new Map();
  vi.stubGlobal("Image", FakeImage);
  vi.stubGlobal("HTMLImageElement", FakeImage);
  // The connection has gone quiet for one.
  stubPictureBytes(["/quiet.webp"]);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  drawImage.mockClear();
  fillRect.mockClear();
});

const shelf = () => new PictureShelf((name) => `/${name}.webp`);

it("is ready once every picture is in, and fetches each once", async () => {
  const s = shelf();
  expect(s.ready(["a", "b"], "battle")).toBe(false);
  expect(s.ready(["a", "b"], "battle")).toBe(false);
  await settle();
  expect([...decoding.keys()]).toEqual(["/a.webp", "/b.webp"]);
  decoding.get("/a.webp")!.ok();
  await settle();
  expect(s.ready(["a", "b"], "battle")).toBe(false);
  decoding.get("/b.webp")!.ok();
  await settle();
  expect(s.ready(["a", "b"], "battle")).toBe(true);
  expect(s.draw(canvas(), "a", TO)).toBe(true);
  expect(drawImage).toHaveBeenCalledOnce();
});

it("keeps a picture until everyone who asked for it lets it go", async () => {
  const s = shelf();
  s.ready(["a"], "battle");
  void s.whenReady(["a"], "results");
  await settle();
  decoding.get("/a.webp")!.ok();
  await settle();
  s.drop(["a"], "battle");
  expect(s.draw(canvas(), "a", TO)).toBe(true);
  s.drop(["a"], "results");
  expect(s.draw(canvas(), "a", TO)).toBe(false);
});

it("shows the plain color for a picture that never comes, and says which", async () => {
  const s = shelf();
  s.ready(["quiet", "broken"], 'battle "canyon"');
  await settle();
  decoding.get("/broken.webp")!.fail(new Error("EncodingError"));
  await settle();
  expect(s.ready(["quiet", "broken"], 'battle "canyon"')).toBe(false);
  await vi.advanceTimersByTimeAsync(PICTURE_STILL_MS);
  expect(s.ready(["quiet", "broken"], 'battle "canyon"')).toBe(true);
  expect(s.draw(canvas(), "quiet", TO, { plain: "#abc" })).toBe(false);
  expect(fillRect).toHaveBeenCalledWith(1, 2, 30, 40);
  const said = vi.mocked(console.error).mock.calls.flat().join("\n");
  expect(said).toContain('battle "canyon": picture "broken"');
  expect(said).toContain('picture "quiet" didn\'t load: nothing came for');
});
