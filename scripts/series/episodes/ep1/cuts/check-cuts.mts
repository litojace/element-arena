/**
 * Does anybody jump, turn round or go missing at a cut of episode 1
 * (continuity/jumps.ts, continuity/holes.ts)?
 *   npx tsx scripts/series/episodes/ep1/cuts/check-cuts.mts [--pictures <folder>]
 * It draws the first and the last frame of every shot, about four minutes;
 * `--pictures` keeps both, named by the shot's first second. Only who is in a
 * picture counts as seen. The bag, the letters and the chestnuts are not in it.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { optionIn } from "../../../continuity/options";
import { reportCuts } from "../../../continuity/report";
import { readCuts } from "./read-cuts";

const folder = optionIn(process.argv.slice(2), "--pictures"),
  shots = await readCuts(folder ? 540 : undefined);
if (folder) {
  mkdirSync(folder, { recursive: true });
  for (const { from, pictures } of shots)
    pictures?.forEach((picture, i) =>
      writeFileSync(
        join(folder, `${from.toFixed(1)}-${i ? "end" : "start"}.jpg`),
        picture,
      ),
    );
}
if (!shots.some(({ start }) => start.length))
  throw new Error("Nobody was seen in any shot: the check read nothing");

/** (Another place is another drawing: its spots are not to be compared.) */
const places = [...new Set(shots.map(({ views }) => views.start.place))],
  stretches = places.map((place) =>
    shots.filter(({ views }) => views.start.place === place),
  );
if (!reportCuts(stretches, { onlyShown: true })) process.exitCode = 1;
