/** A scene's frames as one video, at full size and without a sound. */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FPS } from "../../../engine/scene";

/** So fine that the film, joined from it, loses nothing one could see. */
const FINE = "12";
/** `frames` as `frameList` tells them, and how many they are: the list alone
 *  would hold the last one twice. */
export function sceneVideo(frames: string, count: number, out: string) {
  const folder = mkdtempSync(join(tmpdir(), "scene-video-")),
    list = join(folder, "frames.txt");
  writeFileSync(list, frames);
  execFileSync("ffmpeg", [
    ...["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list],
    ...["-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709"],
    ...["-pix_fmt", "yuv420p", "-r", String(FPS), "-c:v", "libx264"],
    ...["-preset", "slow", "-tune", "animation", "-crf", FINE],
    ...["-frames:v", String(count)],
    ...["-colorspace", "bt709", "-color_primaries", "bt709"],
    ...["-color_trc", "bt709", out],
  ]);
  rmSync(folder, { recursive: true });
}
