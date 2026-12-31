/** Inside a shot: eyes that are another drawing for a picture or two, and then
 *  what they were before. */
import { FPS } from "../engine/scene";

/** Which drawing each one's eyes are in one picture; none from behind. */
export type EyesDrawn = Readonly<Record<string, string | undefined>>;
export interface EyeFlash {
  who: string;
  /** The first frame that has it, and how many do. */
  frame: number;
  lasts: number;
  was: string;
  flashes: string;
}
/** So many pictures are a flash, and no look or lid of its own. */
const SHORT = 2;
/** (An open eye that a lid comes down on for as long blinks.) */
const isLid = (drawing: string) => drawing.endsWith(", lid down");

export function eyeFlashes(frames: readonly EyesDrawn[]): EyeFlash[] {
  const everybody = [...new Set(frames.flatMap((it) => Object.keys(it)))];
  return everybody.flatMap((who) => {
    const runs: { frame: number; lasts: number; eyes?: string }[] = [];
    frames.forEach((it, frame) => {
      const last = runs.at(-1);
      if (last && last.eyes === it[who]) last.lasts += 1;
      else runs.push({ frame, lasts: 1, eyes: it[who] });
    });
    return runs.flatMap(({ frame, lasts, eyes }, i): EyeFlash[] => {
      const [before, after] = [runs[i - 1]?.eyes, runs[i + 1]?.eyes];
      return eyes &&
        before &&
        before === after &&
        lasts <= SHORT &&
        !isLid(eyes)
        ? [{ who, frame, lasts, was: before, flashes: eyes }]
        : [];
    });
  });
}
export const eyeFlashTold = ({ who, frame, lasts, was, flashes }: EyeFlash) =>
  `${who}'s eyes at ${(frame / FPS).toFixed(2)} s (frame ${frame}): ${flashes} for ${lasts} between ${was}`;
