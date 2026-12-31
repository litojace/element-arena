import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { FPS } from "../../scripts/series/engine/scene";
import { sceneVideo } from "../../scripts/series/episodes/ep2/film/scene-video";

const COUNT = 60,
  SIDE = 32,
  hasFfmpeg = (() => {
    try {
      execFileSync("ffmpeg", ["-version"]);
      return true;
    } catch {
      return false;
    }
  })();
const folder = mkdtempSync(join(tmpdir(), "scene-video-test-"));
afterAll(() => rmSync(folder, { recursive: true }));
const picture = (i: number) =>
  join(folder, `${String(i).padStart(3, "0")}.jpg`);

/** Told as `frameList` does. */
const listOf = (all: string[]) =>
  [
    ...all.map((it) => `file '${it}'\nduration ${1 / FPS}`),
    `file '${all.at(-1)}'`,
  ].join("\n");

describe.skipIf(!hasFfmpeg)("a scene's video", () => {
  // (By the list's own times the third picture came twice, and the last not at
  // all: every cut was one frame late, and the count was right.)
  it("holds every picture once, the first and the last too", () => {
    // Each one a little lighter than the one before.
    execFileSync("ffmpeg", [
      ...["-v", "error", "-f", "lavfi", "-i"],
      `color=black:s=${SIDE}x${SIDE}:r=${FPS},format=gray,geq=lum='20+3*N'`,
      ...["-frames:v", String(COUNT), "-start_number", "0"],
      ...["-q:v", "1", join(folder, "%03d.jpg")],
    ]);
    const all = Array.from({ length: COUNT }, (_, i) => picture(i)),
      out = join(folder, "out.mp4");
    sceneVideo(listOf(all), COUNT, out);
    const light = (args: string[]) => [
      ...execFileSync("ffmpeg", [
        ...["-v", "error", ...args, "-vf", "scale=1:1:flags=area,format=gray"],
        ...["-f", "rawvideo", "-"],
      ]),
    ];
    const seen = light(["-i", out]);
    expect(seen).toHaveLength(COUNT);
    seen.forEach((it, i) =>
      expect(Math.round((it - seen[0]) / 3), `frame ${i}`).toBe(i),
    );
  });
  // (One shot was saved with whole colors: ffmpeg starts its filters anew there,
  //  counts the pictures from 0 again, and drops them as if they came too late.)
  it("is refused when it ends early", () => {
    const packed = (name: string, colors: string) => {
        const file = join(folder, name);
        execFileSync("ffmpeg", [
          ...["-v", "error", "-y", "-f", "lavfi"],
          ...["-i", `color=gray:s=${SIDE}x${SIDE}`, "-frames:v", "1"],
          ...["-pix_fmt", colors, file],
        ]);
        return file;
      },
      halves = packed("halves.jpg", "yuvj420p"),
      whole = packed("whole.jpg", "yuvj444p"),
      out = join(folder, "short.mp4");
    const shot = (file: string, count: number) =>
      Array.from({ length: count }, () => file);
    expect(() => sceneVideo(listOf(shot(halves, 60)), 60, out)).not.toThrow();
    expect(() =>
      sceneVideo(listOf([...shot(halves, 40), ...shot(whole, 20)]), 60, out),
    ).toThrow(/40 pictures, its shots add up to 60/);
  });
});
