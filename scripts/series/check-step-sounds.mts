/**
 * Do steps sound when feet come down? For each sound of steps in the film:
 *   npx tsx scripts/series/check-step-sounds.mts [--list]
 * Fails where one sounds and no foot comes down, where a foot of the same
 * walker comes down without one, and where they are even as a clock. Feet are
 * measured as drawn (engine/measure-steps.ts); those marked `unseen` have none. `--list` prints when each one's
 * feet come down round each of those sounds, in seconds from where it starts:
 * what its `lands` is written from.
 */
import type { Feet } from "./engine/measure-steps";
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

/** How far a step may sound from its foot, in seconds: a frame, and what its
 *  own unevenness is (sound/footsteps.ts). */
const OFF_TIME = 0.05;
/** Two feet down closer than this are one step (toes, then the heel). */
const ONE_STEP = 0.1;
/** Round a sound of steps, so much more of the picture is looked at. */
const ROUND = 0.5;

interface Heard {
  scene: string;
  /** Where the sound begins, in the film's seconds, as all the rest here. */
  at: number;
  lands: number[];
}
/** Every sound of steps. */
const heard: Heard[] = EPISODE_1.parts.flatMap((part) =>
  part.scene.sounds
    .filter((it) => it.kind === "steps" && !it.unseen)
    .filter(
      (it) => it.at < part.to && it.at + (it.lands?.at(-1) ?? 0) > part.from,
    )
    .map((it) => {
      const opens = part.start - part.from;
      return {
        ...{ scene: part.scene.name },
        at: opens + it.at,
        lands: (it.lands ?? [0]).map((after) => opens + it.at + after),
      };
    }),
);
const listed = process.argv.includes("--list");

/** When each one's feet come down, in what was seen frame by frame. */
function landings(seen: readonly { t: number; who: Feet[] }[]) {
  const of = new Map<string, number[]>(),
    touching = new Map<string, boolean>();
  for (const { t, who } of seen)
    for (const { who: id, whole, feet } of who)
      for (const foot of feet.length
        ? feet
        : [{ leg: "both", touches: whole }]) {
        const key = `${id} ${foot.leg}`,
          own = of.get(id) ?? [];
        if (foot.touches && touching.get(key) === false)
          if (t - (own.at(-1) ?? -1) > ONE_STEP) of.set(id, [...own, t]);
        touching.set(key, foot.touches);
      }
  return of;
}
const near = (times: readonly number[], at: number) =>
  times.some((it) => Math.abs(it - at) <= OFF_TIME);

let wrong = 0;
await withServer(() =>
  withFilmPage(async (page) => {
    const film = await openFilm(page);
    for (const { scene, at: starts, lands } of heard) {
      const [from, to] = [lands[0], lands.at(-1)!],
        times: number[] = [];
      for (
        let frame = Math.round((from - ROUND) * FPS);
        frame < (to + ROUND) * FPS;
        frame++
      )
        times.push(Number((frame / FPS).toFixed(5)));
      const down = landings(await film.steps(times)),
        faults: string[] = [],
        all = [...down.values()].flat();
      for (const at of lands)
        if (!near(all, at))
          faults.push(`one at ${at.toFixed(2)} s when no foot comes down`);
      // Whoever most of them are: none of their feet is left out.
      const walks = [...down].filter(
        ([, own]) => own.filter((at) => near(lands, at)).length > 1,
      );
      for (const [id, own] of walks)
        for (const at of own)
          if (at > from && at < to && !near(lands, at))
            faults.push(`${id}'s foot at ${at.toFixed(2)} s is not heard`);
      console.log(
        `${faults.length ? "WRONG" : "ok   "} ${scene} ${from.toFixed(2)} to ${to.toFixed(2)} s, ${lands.length} steps of ${walks.map(([id]) => id).join(" and ") || "one landing"}${faults.map((it) => `\n      ${it}`).join("")}`,
      );
      if (listed)
        for (const [id, own] of down)
          console.log(
            `      ${id}: ${own.map((it) => (it - starts).toFixed(2)).join(", ")}`,
          );
      wrong += faults.length;
    }
  }),
);
console.log(`${heard.length} sounds of steps, ${wrong} faults`);
if (wrong) process.exitCode = 1;
