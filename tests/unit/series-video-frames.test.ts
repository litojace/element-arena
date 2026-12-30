import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  framesFromFile,
  stretchOf,
} from "../../scripts/series/continuity/from-file";
import { grayFrames } from "../../scripts/series/video-frames";

describe("which of a file's frames are a shot's", () => {
  it("counts from the film's second its file starts at", () => {
    expect(stretchOf({ from: 50, lasts: 2.5 }, 48.2, 30)).toEqual({
      first: 54,
      count: 75,
      fps: 30,
    });
  });
});

/** (A machine without ffmpeg films nothing either.) */
const noFfmpeg = spawnSync("ffmpeg", ["-version"]).status !== 0;
describe.skipIf(noFfmpeg)("a stretch of a finished video", () => {
  const SIZE = { width: 72, height: 128 },
    FRAMES = 40,
    /** Each frame is one gray, so it tells its own number. */
    grayAt = (frame: number) => 20 + 5 * frame;
  let folder = "",
    video = "";
  beforeAll(() => {
    folder = mkdtempSync(join(tmpdir(), "series-video-"));
    video = join(folder, "film.mp4");
    const raw = Buffer.concat(
      Array.from({ length: FRAMES }, (_, i) =>
        Buffer.alloc(SIZE.width * SIZE.height, grayAt(i)),
      ),
    );
    execFileSync(
      "ffmpeg",
      [
        ...["-v", "error", "-f", "rawvideo", "-pix_fmt", "gray"],
        ...["-s", `${SIZE.width}x${SIZE.height}`, "-r", "30", "-i", "-"],
        ...["-f", "lavfi", "-i", `sine=duration=${FRAMES / 30}`],
        ...["-c:v", "libx264", "-qp", "4", "-pix_fmt", "yuv420p", video],
      ],
      { input: raw },
    );
  });
  afterAll(() => rmSync(folder, { recursive: true, force: true }));
  const numbersOf = async (first: number, count: number) => {
    const numbers: number[] = [];
    for await (const gray of grayFrames(video, SIZE, { first, count, fps: 30 }))
      numbers.push(Math.round((gray[0] - 20) / 5));
    return numbers;
  };

  it("has just its own frames, each of them once", async () => {
    expect(await numbersOf(0, 4)).toEqual([0, 1, 2, 3]);
    expect(await numbersOf(17, 5)).toEqual([17, 18, 19, 20, 21]);
  });
  // (In a film with sound its first frame was there twice, and all others late.)
  it("keeps them as pictures, none twice", async () => {
    for (let first = 1; first < 20; first++) {
      const shot = { name: "a", from: first / 30, lasts: 3 / 30 },
        out = mkdtempSync(join(folder, "frames-"));
      await framesFromFile({ video, starts: 0 }, shot, out);
      expect(readdirSync(out)).toHaveLength(3);
      const last = execFileSync("ffmpeg", [
        ...["-v", "error", "-i", join(out, "0002.jpg")],
        ...["-f", "rawvideo", "-pix_fmt", "gray", "-"],
      ]);
      expect(Math.round((last[0] - 20) / 5)).toBe(first + 2);
    }
  });
  it("says so when the file has no such frames", async () => {
    const shot = { name: "b", from: 1, lasts: 2 };
    await expect(
      framesFromFile({ video, starts: 0 }, shot, folder),
    ).rejects.toThrow("Shot b has 60 frames");
    await expect(
      framesFromFile({ video, starts: 5 }, shot, folder),
    ).rejects.toThrow("Shot b starts at 1.00 s");
  });
});
