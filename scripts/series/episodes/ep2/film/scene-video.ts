/** A scene's frames as one video, at full size and without a sound. */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FPS } from "../../../engine/scene";
import { hasPictures } from "../../../video-frames";
import { TO_VIDEO } from "../../../video-levels";

export const videoOf = (scene: number) =>
  `scene-${String(scene).padStart(2, "0")}.mp4`;
/** So fine that the film, joined from it, loses nothing one could see. */
const FINE = "12";
/** For the end of a filter of pictures from a list: one after another, each for
 *  one frame. By the list's own times, which are rounded, one comes twice and the
 *  last one is lost. */
export const eachOnce = (fps: number) => `settb=1/${fps},setpts=N`;
/** `frames` as `frameList` tells them, and how many they are: the list alone
 *  would hold the last one twice. */
export function sceneVideo(frames: string, count: number, out: string) {
  const folder = mkdtempSync(join(tmpdir(), "scene-video-")),
    list = join(folder, "frames.txt");
  writeFileSync(list, frames);
  execFileSync("ffmpeg", [
    ...["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list],
    ...["-vf", `${TO_VIDEO},${eachOnce(FPS)}`],
    ...["-r", String(FPS), "-c:v", "libx264"],
    ...["-preset", "slow", "-tune", "animation", "-crf", FINE],
    ...["-frames:v", String(count)],
    ...["-colorspace", "bt709", "-color_primaries", "bt709"],
    ...["-color_trc", "bt709", out],
  ]);
  rmSync(folder, { recursive: true });
  hasPictures(out, count);
}
