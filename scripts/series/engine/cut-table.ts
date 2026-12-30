/** A film as it is cut: how long each shot is, and when its lines start. The
 *  clips take their lines' starts from here and are held to these lengths; the
 *  sound and the joined film read both. */
import { FPS } from "./scene";

/** The takes said in a shot, and when each one's first word is said, in
 *  seconds of that shot. */
export type CutLines = Readonly<Record<string, number>>;
export const shot = (lasts: number, lines: CutLines = {}) => ({ lasts, lines });
export type CutTable = readonly (readonly [string, ReturnType<typeof shot>])[];

export interface CutShot {
  name: string;
  /** In seconds of the film. */
  at: number;
  lasts: number;
  lines: CutLines;
}
/** A shot has whole frames, as many as film-frames.ts draws of it. */
const onFrames = (seconds: number) => Math.round(seconds * FPS) / FPS;

/** `film` is what an error calls it: "Episode 3". */
export function cutFilm(film: string, table: CutTable) {
  let ends = 0;
  const shots: readonly CutShot[] = table.map(([name, { lasts, lines }]) => {
    const it = { name, at: ends, lasts: onFrames(lasts), lines };
    ends = onFrames(ends + it.lasts);
    return it;
  });
  function cutShot(name: string): CutShot {
    const found = shots.find((it) => it.name === name);
    if (!found) throw new Error(`${film} has no shot "${name}"`);
    return found;
  }
  return {
    ...{ shots, seconds: ends, cutShot },
    /** When a shot's line starts, in seconds of the shot. */
    startOfLine(name: string, line: string) {
      const at = cutShot(name).lines[line];
      if (at === undefined)
        throw new Error(`${film}: shot ${name} doesn't say "${line}"`);
      return at;
    },
  };
}
