/** Looks along all four sides of every frame of a finished video for a picture
 *  that stops before its frame does (edge-strips.ts). */
import { bandOf, SIDES, stripAt, type Side } from "./edge-strips";
import { grayFrames, sizeOfVideo } from "./video-frames";

/** Seconds of one side with such a strip, and how deep it gets, in pixels. */
export interface EmptyStretch {
  side: Side;
  from: number;
  to: number;
  deepest: number;
}
/** A drawn dark line may pass along an edge as the picture moves: so thin, in
 *  pixels, a strip is only a gap if it stays, in seconds (episode 2 at 0:39.75
 *  and 2:39; the gap in cut 8b was as thin for 0.9 s). */
const THIN = 2,
  STAYS = 0.4;
export const isGap = ({ from, to, deepest }: EmptyStretch) =>
  deepest > THIN || to - from >= STAYS;

export async function emptyEdges(video: string) {
  const { fps, ...size } = sizeOfVideo(video);
  const stretches: EmptyStretch[] = [];
  const open = new Map<Side, EmptyStretch>();
  let frames = 0;
  for await (const frame of grayFrames(video, size)) {
    const at = frames++ / fps;
    for (const side of SIDES) {
      const deepest = stripAt(bandOf(frame, side, size));
      const now = open.get(side);
      if (!deepest) open.delete(side);
      else if (now) {
        now.to = at;
        now.deepest = Math.max(now.deepest, deepest);
      } else {
        const stretch = { side, from: at, to: at, deepest };
        stretches.push(stretch);
        open.set(side, stretch);
      }
    }
  }
  if (!frames) throw new Error(`No frame could be read from ${video}`);
  return { frames, stretches: stretches.filter(isGap) };
}
export const told = ({ side, from, to, deepest }: EmptyStretch) =>
  `${side}, ${from.toFixed(2)} to ${to.toFixed(2)} s, up to ${deepest} px`;
