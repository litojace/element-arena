/**
 * The covers that are a frame of a fight, the Reel's own or one filmed for it,
 * with the Reel's first line over it (README.md here).
 */
import { run } from "../reel-page";
import { FPS, OUT, REEL } from "./plan";
import { linePicture } from "./words";

/** A frame of a film with words over it. */
export type Still = {
  film: string;
  frame: number;
  /** The part of the picture that fills the cover (px), when not all of it. */
  part?: { width: number; x: number; y: number };
};

/** By Reel, chosen by eye. */
export const COVERS: Record<string, Still> = {
  "3-pyranda": { film: "pyranda-cover", frame: 86 },
  "5-terradon": {
    film: "terradon-wake",
    frame: 129,
    part: { width: 930, x: 95, y: 240 },
  },
  "6-sunbara": { film: "sunbara-spa", frame: 120 },
  cragmuff: { film: "cragmuff-cover", frame: 46 },
  tidelotl: { film: "tidelotl-cover", frame: 311 },
  inkpurr: { film: "inkpurr-yard", frame: 126 },
  snoozaku: {
    film: "snoozaku-wrong",
    frame: 34,
    part: { width: 1000, x: 62, y: 0 },
  },
  prismell: { film: "prismell-shield", frame: 96 },
  "storm-twins": { film: "twins-late", frame: 112 },
};

/** Writes OUT/<file> from the still's frame, with a picture of words over it. */
export function makeStill(
  { film, frame, part }: Still,
  words: string,
  file: string,
) {
  const enlarged = part
    ? `crop=${part.width}:${Math.round((part.width * REEL.height) / REEL.width)}:${part.x}:${part.y},scale=${REEL.width}:${REEL.height}:flags=lanczos,`
    : "";
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-y", "-ss", String(frame / FPS), "-i", `${OUT}/raw/${film}.mp4`, "-i", `${OUT}/words/${words}.png`, "-filter_complex", `[0]${enlarged}format=gbrp[a];[a][1]overlay=format=gbrp`, "-frames:v", "1", "-q:v", "2", `${OUT}/${file}`]);
  return `${OUT}/${file}`;
}

/** Writes OUT/<reel>-cover.jpg. */
export const makeCover = (reel: string) =>
  makeStill(COVERS[reel], linePicture(reel, 0), `${reel}-cover.jpg`);
