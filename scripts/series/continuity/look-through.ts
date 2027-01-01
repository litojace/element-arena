/** Has every frame of a film's shots, small, and looks for what a cut's check
 *  can't see (judge-frames.ts). They stay in <folder>/<shot>/<frame>.jpg, to
 *  look at what it names, or to be judged again (judge.mts). */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { noteBare, type Bare } from "./bare";
import { framesOf } from "./by-frame";
import { eachShot } from "./each-shot";
import type { FilmShot } from "./film-shot";
import { framesFromFile, type FilmFile } from "./from-file";
import { BARE, frameFile, judged, LOOK } from "./judge-frames";

/** Frames a page tells of at once. */
const AT_ONCE = 15;

/** (What an older look left there would be judged with it.) */
function emptied(folder: string) {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  return folder;
}
async function finished(folder: string, shot: string, bare: Bare) {
  writeFileSync(join(folder, shot, BARE), JSON.stringify(bare));
  console.log(await judged(folder, shot));
}
/** Draws them: 1 to 3 s a frame. */
export async function lookThrough(folder: string, shots: readonly FilmShot[]) {
  await eachShot(shots, async ({ name, lasts }, opened) => {
    const its = emptied(join(folder, name)),
      times = framesOf(lasts),
      bare: Bare = {};
    for (let first = 0; first < times.length; first += AT_ONCE) {
      const seen = await opened.glances(
        times.slice(first, first + AT_ONCE),
        LOOK,
      );
      for (const [i, glance] of seen.entries()) {
        writeFileSync(
          join(its, frameFile(first + i)),
          Buffer.from(glance.small.split(",")[1], "base64"),
        );
        noteBare(bare, first + i, glance);
      }
    }
    await finished(folder, name, bare);
  });
}
/** Takes them out of a finished file: a whole film in a minute. */
export async function lookThroughFile(
  folder: string,
  shots: readonly FilmShot[],
  film: FilmFile,
) {
  for (const shot of shots) {
    const its = emptied(join(folder, shot.name));
    await finished(folder, shot.name, await framesFromFile(film, shot, its));
  }
}
