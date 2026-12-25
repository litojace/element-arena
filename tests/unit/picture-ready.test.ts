import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { pictureReady } from "../../apps/client/src/art/picture-ready";

const picture = (decode: () => Promise<void>, naturalWidth: number) =>
  ({ decode, complete: true, naturalWidth }) as HTMLImageElement;
const refused = () => Promise.reject(new Error("EncodingError"));

describe("pictureReady", () => {
  it("is ready once decoded, or loaded though its decode was refused", async () => {
    await pictureReady(picture(() => Promise.resolve(), 64));
    await pictureReady(picture(refused, 64));
  });

  it("fails, with the browser's reason, for a picture that can't be shown", async () => {
    await expect(pictureReady(picture(refused, 0))).rejects.toThrow(
      "EncodingError",
    );
  });
});

/**
 * A browser can refuse `img.decode()` for a sound painted picture
 * (art/picture-ready.ts), so the client asks through pictureReady. These
 * decode only SVG drawings, which are never refused (Chromium 141, its
 * limit full: 0 of 400, against 200 of 200 PNGs). The list may only shrink.
 */
const SRC = "apps/client/src";
const SVG_ONLY = [
  "animation/part-sheet.ts",
  "animation/rig-raster.ts",
  "art/stage-picture.ts",
  "fighter-art.ts",
  "fighter-prepaint.ts",
  "lobby-dens/paint-kit.ts",
  "pets/pet-fx.ts",
  "pets/pet-paint.ts",
  "story/fawnfare/atlas.ts",
  "story/stickers/paint/champion-figure.ts",
];

/** Whether `code` calls a picture's decode(), comments aside. */
const decodesItself = (code: string) =>
  // (Only a comment that starts its line: the "/*" in "./painted/*.webp"
  // is none, and would hide all the code up to the next comment's end.)
  /\.decode\(\s*\)/.test(
    code.replace(/^[ \t]*\/\*[\s\S]*?\*\/|^[ \t]*\/\/.*$/gm, ""),
  );

it("sees a decode() after a glob, and none in a comment", () => {
  const glob = 'import.meta.glob("./painted/*.webp");\n';
  expect(decodesItself(`${glob}await img.decode();\n/** Note. */`)).toBe(true);
  expect(decodesItself(`${glob}/** Not img.decode(). */\n// a.decode()`)).toBe(
    false,
  );
});

it("no client code calls a picture's decode() itself", () => {
  const callers = readdirSync(SRC, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".ts"))
    .filter((file) => decodesItself(readFileSync(join(SRC, file), "utf8")))
    .sort();
  expect(callers).toEqual([...SVG_ONLY, "art/picture-ready.ts"].sort());
});
