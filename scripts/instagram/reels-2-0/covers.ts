/**
 * The covers that are a frame of a fight filmed for it, with the Reel's first
 * line over it (README.md here).
 */
import { run } from "../reel-page";
import { FPS, OUT } from "./plan";
import { linePicture } from "./words";

/** By Reel: the fight, and its frame, chosen by eye. */
export const COVERS: Record<string, { film: string; frame: number }> = {
  cragmuff: { film: "cragmuff-cover", frame: 46 },
  tidelotl: { film: "tidelotl-cover", frame: 208 },
};

/** Writes OUT/<reel>-cover.jpg from the cover's film. */
export function makeCover(reel: string) {
  const { film, frame } = COVERS[reel];
  const file = `${OUT}/${reel}-cover.jpg`;
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-y", "-ss", String(frame / FPS), "-i", `${OUT}/raw/${film}.mp4`, "-i", `${OUT}/words/${linePicture(reel, 0)}.png`, "-filter_complex", "[0]format=gbrp[a];[a][1]overlay=format=gbrp", "-frames:v", "1", "-q:v", "2", file]);
  return file;
}
