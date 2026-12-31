import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  PICTURE_WAIT_MS,
  PictureShelf,
} from "../../apps/client/src/art/picture-shelf";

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
const settle = async () => {
  for (let i = 0; i < 6; i++) await Promise.resolve();
};

beforeEach(() => {
  vi.useFakeTimers();
  decoding = new Map();
  vi.stubGlobal("Image", FakeImage);
  vi.stubGlobal("HTMLImageElement", FakeImage);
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
  decoding.get("/a.webp")!.ok();
  await settle();
  s.drop(["a"], "battle");
  expect(s.draw(canvas(), "a", TO)).toBe(true);
  s.drop(["a"], "results");
  expect(s.draw(canvas(), "a", TO)).toBe(false);
});

it("shows the plain color for a picture that never comes, and says which", async () => {
  const s = shelf();
  s.ready(["slow", "broken"], 'battle "canyon"');
  decoding.get("/broken.webp")!.fail(new Error("EncodingError"));
  await settle();
  expect(s.ready(["slow", "broken"], 'battle "canyon"')).toBe(false);
  vi.advanceTimersByTime(PICTURE_WAIT_MS);
  await settle();
  expect(s.ready(["slow", "broken"], 'battle "canyon"')).toBe(true);
  expect(s.draw(canvas(), "slow", TO, { plain: "#abc" })).toBe(false);
  expect(fillRect).toHaveBeenCalledWith(1, 2, 30, 40);
  const said = vi.mocked(console.error).mock.calls.flat().join("\n");
  expect(said).toContain('battle "canyon": picture "broken"');
  expect(said).toContain('picture "slow" didn\'t load: not here after');
});
