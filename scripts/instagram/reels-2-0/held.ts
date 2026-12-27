/**
 * The picture a Reel rests on before its end card (README.md here): one frame of
 * its film, held, while the camera goes slowly in on what it is about. For a
 * moment the game itself passes too soon to be read.
 *
 *   npx tsx scripts/instagram/reels-2-0/held.ts <reel>
 *
 * Writes OUT/raw/<reel>-held.mp4, which the Reel shows as its last shot, right
 * after the frame it holds.
 */
import { run } from "../reel-page";
import { FPS, OUT, REEL } from "./plan";

export type Held = {
  /** The film and its frame that is held. */
  film: string;
  frame: number;
  seconds: number;
  /** How many times nearer the camera is at its end. */
  nearer: number;
  /** The spot that stays where it is as the rest grows (px of the picture). */
  at: { x: number; y: number };
};

export const HELD: Record<string, Held> = {
  // Inkpurr asleep in its puddle, before its face melts away.
  inkpurr: {
    film: "inkpurr-yard",
    frame: Math.round(13.17 * FPS),
    seconds: 1.4,
    nearer: 1.35,
    // The corner it lies in stays put: the cat comes up and in from there.
    at: { x: 0, y: REEL.height },
  },
};

export const heldFilm = (reel: string) => `${reel}-held`;

/** Enlarged this much first, so that the slow zoom moves by less than a pixel. */
const FINE = 4;

export function hold(reel: string) {
  const held = HELD[reel];
  if (!held) throw new Error(`held: nothing is held in "${reel}"`);
  const { film, frame, seconds, nearer, at } = held;
  const frames = Math.round(seconds * FPS);
  // Eased in and out: 0 on its first frame, 1 on its last.
  const done = `(on/${frames - 1})`;
  const zoom = `1+${nearer - 1}*${done}*${done}*(3-2*${done})`;
  // `at` keeps its place as the picture grows round it.
  const from = (px: number) => `${px * FINE}*(1-1/zoom)`;
  const file = `${OUT}/raw/${heldFilm(reel)}.mp4`;
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-y", "-i", `${OUT}/raw/${film}.mp4`, "-vf", `trim=start_frame=${frame}:end_frame=${frame + 1},setpts=PTS-STARTPTS,scale=${REEL.width * FINE}:-1:flags=lanczos,zoompan=z='${zoom}':x='${from(at.x)}':y='${from(at.y)}':d=${frames}:s=${REEL.width}x${REEL.height}:fps=${FPS}`, "-c:v", "libx264", "-crf", "10", "-pix_fmt", "yuv420p", file]);
  return file;
}

if (process.argv[1]?.endsWith("held.ts"))
  console.log(`held: ${hold(process.argv[2])}`);
