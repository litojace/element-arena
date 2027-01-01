/** A scene shown for a yes: kept shots are the locked pictures, and a shot
 *  filmed again is not (episode 2's scene 1 was once shown with the old ones). */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  changedPictures,
  samePictures,
} from "../../scripts/series/episodes/ep2/film/same-pictures";

const COUNT = 6,
  SIZE = "1080x1920";
let folder: string, clip: string;

/** Plain pictures, with a thin dark line where `lined`. */
function pictures(name: string, lined: boolean) {
  const line = lined ? ",drawbox=x=400:y=900:w=6:h=200:c=black:t=fill" : "";
  execFileSync("ffmpeg", [
    ...["-v", "error", "-f", "lavfi", "-i", `color=c=tan:s=${SIZE}:r=30`],
    ...["-vf", `format=yuvj420p${line}`, "-frames:v", String(COUNT)],
    ...["-q:v", "1", join(folder, `${name}-%d.jpg`)],
  ]);
  return Array.from(
    { length: COUNT },
    (_, i) =>
      `file '${join(folder, `${name}-${i + 1}.jpg`)}'\nduration ${1 / 30}\n`,
  ).join("");
}

beforeAll(() => {
  folder = mkdtempSync(join(tmpdir(), "series-same-pictures-"));
  clip = join(folder, "clip.mp4");
  execFileSync("ffmpeg", [
    ...["-v", "error", "-f", "lavfi", "-i", `color=c=tan:s=${SIZE}:r=30`],
    ...["-frames:v", String(COUNT), "-pix_fmt", "yuv420p", clip],
  ]);
});
afterAll(() => rmSync(folder, { recursive: true }));

describe("the pictures of a scene to be shown", () => {
  it("takes a kept shot that is the clip's, and stops when it is called new", () => {
    const old = pictures("old", false);
    expect(samePictures(old, COUNT, clip)).toBeLessThanOrEqual(2);
    expect(() => changedPictures(old, COUNT, clip)).toThrow(/has changed/);
  });

  it("counts the pictures in which a thin line changed", () => {
    expect(changedPictures(pictures("new", true), COUNT, clip)).toBe(COUNT);
  });
});
