/** What every episode's check-middles.mts does with its arguments:
 *    <folder> [from-to | shot…] [--film <file> [--starts <second>]]
 *  With a finished file it reads that, in seconds; else it draws each frame.
 *  `--starts` is the film's second a scene's own file starts at. */
import { askedShots } from "./asked-shots";
import type { FilmShot } from "./film-shot";
import { lookThrough, lookThroughFile } from "./look-through";
import { optionIn } from "./options";

export async function lookAsAsked(
  args: readonly string[],
  all: readonly FilmShot[],
) {
  const rest = [...args],
    video = optionIn(rest, "--film"),
    starts = Number(optionIn(rest, "--starts") ?? 0),
    [folder, ...asked] = rest;
  if (!folder) throw new Error("Say a folder for the pictures");
  const shots = askedShots(all, asked);
  if (video) await lookThroughFile(folder, shots, { video, starts });
  else await lookThrough(folder, shots);
}
