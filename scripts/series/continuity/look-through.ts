/** Draws every frame of a film's shots, small, and looks for what a cut's check
 *  can't see (judge-frames.ts). They stay in <folder>/<shot>/<frame>.jpg, to
 *  look at what it names, or to be judged again (judge.mts). */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { framesOf } from "./by-frame";
import { eachShot } from "./each-shot";
import type { FilmShot } from "./film-shot";
import { BARE, frameFile, judged, type Bare } from "./judge-frames";

const LOOK = { wide: 270, high: 480 } as const,
  /** Frames a page tells of at once. */
  AT_ONCE = 15,
  /** So much of a picture is black by itself: a pupil, the ink of a line. */
  EMPTY = 0.02;

export async function lookThrough(folder: string, shots: readonly FilmShot[]) {
  await eachShot(shots, async ({ name, lasts }, opened) => {
    const its = join(folder, name),
      times = framesOf(lasts),
      bare: Bare = {};
    mkdirSync(its, { recursive: true });
    for (let first = 0; first < times.length; first += AT_ONCE) {
      const seen = await opened.glances(
        times.slice(first, first + AT_ONCE),
        LOOK,
      );
      for (const [i, { small, stops, empty }] of seen.entries()) {
        const frame = first + i;
        writeFileSync(
          join(its, frameFile(frame)),
          Buffer.from(small.split(",")[1], "base64"),
        );
        for (const what of [
          ...stops.map(({ side }) => `the picture stops at the ${side}`),
          ...(empty > EMPTY ? ["much of it is black"] : []),
        ])
          (bare[what] ??= []).push(frame);
      }
    }
    writeFileSync(join(its, BARE), JSON.stringify(bare));
    console.log(await judged(folder, name));
  });
}
