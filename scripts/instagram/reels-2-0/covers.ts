/**
 * The covers that are a frame of a fight, the Reel's own or one filmed for it,
 * with the Reel's first line over it (README.md here).
 */
import { run } from "../reel-page";
import { FPS, OUT, REEL } from "./plan";
import { linePicture } from "./words";

type Cover = {
  film: string;
  frame: number;
  /** The part of the picture that fills the cover (px), when not all of it. */
  part?: { width: number; x: number; y: number };
};

/** By Reel, chosen by eye. */
export const COVERS: Record<string, Cover> = {
  "3-pyranda": { film: "pyranda-cover", frame: 86 },
  "5-terradon": {
    film: "terradon-wake",
    frame: 129,
    part: { width: 930, x: 95, y: 240 },
  },
  "6-sunbara": { film: "sunbara-spa", frame: 111 },
  cragmuff: { film: "cragmuff-cover", frame: 46 },
  tidelotl: { film: "tidelotl-cover", frame: 208 },
};

/** Writes OUT/<reel>-cover.jpg from the cover's film. */
export function makeCover(reel: string) {
  const { film, frame, part } = COVERS[reel];
  const enlarged = part
    ? `crop=${part.width}:${Math.round((part.width * REEL.height) / REEL.width)}:${part.x}:${part.y},scale=${REEL.width}:${REEL.height}:flags=lanczos,`
    : "";
  const file = `${OUT}/${reel}-cover.jpg`;
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-y", "-ss", String(frame / FPS), "-i", `${OUT}/raw/${film}.mp4`, "-i", `${OUT}/words/${linePicture(reel, 0)}.png`, "-filter_complex", `[0]${enlarged}format=gbrp[a];[a][1]overlay=format=gbrp`, "-frames:v", "1", "-q:v", "2", file]);
  return file;
}
