/** The film's colors are the frames' own (scripts/series/video-levels.ts). */
import { spawnSync } from "node:child_process";
import { expect, test } from "vitest";
import { TO_VIDEO } from "../../scripts/series/video-levels";

const hasFfmpeg = spawnSync("ffmpeg", ["-version"]).status === 0;
/** What a JPEG says of its colors: another matrix than a video's. */
const AS_JPEG = "setparams=colorspace=bt470bg:range=pc";
const GRAYS = [0, 64, 128, 192, 255];
/** Luma of an even gray, in a video's range. */
const lumaOf = (gray: number) => 16 + (gray * 219) / 255;

test.skipIf(!hasFfmpeg)("a gray keeps its level, and white is white", () => {
  const SIDE = 16;
  const seen = GRAYS.map((gray) => {
    const { stdout } = spawnSync(
      "ffmpeg",
      [
        ...["-v", "error", "-f", "rawvideo", "-pix_fmt", "yuvj420p"],
        ...["-s", `${SIDE}x${SIDE}`, "-i", "-"],
        ...["-vf", `${AS_JPEG},${TO_VIDEO}`, "-f", "rawvideo", "-"],
      ],
      {
        input: Buffer.concat([
          Buffer.alloc(SIDE * SIDE, gray),
          Buffer.alloc((SIDE * SIDE) / 2, 128),
        ]),
      },
    );
    const luma = [...stdout.subarray(0, SIDE * SIDE)];
    return luma.reduce((sum, it) => sum + it, 0) / luma.length;
  });
  for (const [i, gray] of GRAYS.entries())
    expect(Math.abs(seen[i] - lumaOf(gray)), `gray ${gray}`).toBeLessThan(0.5);
});
