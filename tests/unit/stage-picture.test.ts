import { afterEach, expect, it, vi } from "vitest";

/**
 * art/stage-picture.ts: a stage's still fighter becomes one picture once
 * decoded, the inline drawing until then, and stays inline on an iPhone or
 * iPad (Safari's drawing of it not yet looked at on a device).
 */
const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -36 240 250" overflow="visible" data-fighter="voltkit"><g><path d="M0 0h10v10z"/></g></svg>';

/** A browser with `ua`, whose pictures decode when `decode` resolves. */
function browser(ua: string, decode: Promise<void>) {
  vi.stubGlobal("navigator", { userAgent: ua, maxTouchPoints: 5 });
  vi.stubGlobal("document", { querySelectorAll: () => [] });
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      decode = () => decode;
    },
  );
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it("shows the inline drawing until the picture is decoded, then the picture", async () => {
  let decoded!: () => void;
  browser(
    "Mozilla/5.0 (Linux; Android 16; moto g stylus 2025) Chrome/159",
    new Promise<void>((r) => (decoded = r)),
  );
  const { stagePicture } =
    await import("../../apps/client/src/art/stage-picture");
  const first = stagePicture("voltkit", SVG);
  // Inline, marked for the swap: never an empty box.
  expect(first).toContain("<path");
  expect(first).toMatch(/^<svg data-stage-picture="p\d+"/);
  decoded();
  await Promise.resolve();
  await Promise.resolve();
  const next = stagePicture("voltkit", SVG);
  // The same box and attributes, holding one image over the frame and
  // its room (40 units each side).
  expect(next).toMatch(
    /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="-20 -36 240 250" overflow="visible" data-fighter="voltkit">/,
  );
  expect(next).not.toContain("<path");
  expect(next).toContain('x="-60" y="-76" width="320" height="330"');
  expect(next.match(/<image /g)).toHaveLength(1);
});

it("keeps the inline drawing on an iPhone", async () => {
  browser(
    "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15",
    Promise.resolve(),
  );
  const { stagePicture } =
    await import("../../apps/client/src/art/stage-picture");
  expect(stagePicture("voltkit", SVG)).toBe(SVG);
  await Promise.resolve();
  expect(stagePicture("voltkit", SVG)).toBe(SVG);
});
