/**
 * What jumps over the changes of shot of any episode, told on the console: its
 * figures, its things and its camera (seams.ts). `meantAt`: why the picture is
 * another one there all the same, in the film's seconds.
 */
import type { Episode } from "./engine/episode";
import { FPS } from "./engine/scene";
import { lookOver } from "./look-over";
import { BESIDE, changesOf, jumpsOver, lensJumpAt, zoomAt } from "./seams";
import { secondsOf } from "./trembles";

export async function tellSeams(
  episode: Episode,
  meantAt: (at: number) => { why: string } | undefined,
) {
  const { cuts, seams } = changesOf(episode);
  let wrong = 0;
  await lookOver(
    seams.map((seam) => ({ from: seam - BESIDE, to: seam + BESIDE })),
    async (film, { from, to }) => {
      const frames = Array.from({ length: to - from }, (_, i) => from + i),
        seen = await film.stands(frames.map(secondsOf)),
        seam = from + BESIDE,
        at = `${(seam / FPS).toFixed(2)} s`,
        jumps = [
          ...lensJumpAt(episode, seam),
          ...jumpsOver(
            seen.slice(0, BESIDE),
            seen.slice(BESIDE),
            zoomAt(episode, seam),
          ),
        ],
        compared = [...new Set(seen.flat().map(({ who }) => who))];
      const meant = meantAt(seam / FPS);
      if (meant) {
        console.log(`meant ${at}: ${meant.why} (${jumps.length} jumps)`);
        return;
      }
      wrong += jumps.length;
      for (const { name, what } of jumps)
        console.log(`BROKEN ${at}: ${name} ${what}`);
      console.log(`${at}: ${jumps.length} jumps; ${compared.join(", ")}`);
    },
  );
  console.log(
    `${cuts.length} cuts, ${seams.length} changes of shot under one lens, ${wrong} jumps over them`,
  );
  if (wrong) process.exitCode = 1;
}
