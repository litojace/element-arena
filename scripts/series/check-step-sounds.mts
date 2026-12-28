/**
 * Do steps sound when feet come down? For each sound of steps in the film:
 *   npx tsx scripts/series/check-step-sounds.mts
 * Fails where it is not at the pace of anybody's feet in the picture, or goes
 * on when they do not. Feet are measured as drawn (engine/measure-steps.ts).
 */
import type { Feet } from "./engine/measure-steps";
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";
import { STEPS_EVERY } from "./sound/foley-road";

/** How far a pace may be off, as a share; and how far, in seconds, a step may
 *  sound from the nearest foot that comes down. */
const OFF_PACE = 0.2;
const OFF_TIME = 0.22;
/** Two feet down closer than this are one step (toes, then the heel). */
const ONE_STEP = 0.1;

interface Heard {
  scene: string;
  from: number;
  to: number;
  every: number;
}
/** Every sound of steps, in the film's seconds. */
const heard: Heard[] = EPISODE_1.parts.flatMap((part) =>
  part.scene.sounds
    .filter((it) => it.kind === "steps")
    .filter((it) => it.at < part.to && it.at + (it.for ?? 1) > part.from)
    .map((it) => ({
      scene: part.scene.name,
      from: part.start - part.from + it.at,
      to: part.start - part.from + it.at + (it.for ?? 1),
      every: it.every ?? STEPS_EVERY,
    })),
);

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
const paceOf = (times: readonly number[]) =>
  (times.at(-1)! - times[0]) / (times.length - 1);

let wrong = 0;
await withServer(() =>
  withFilmPage(async (page) => {
    const film = await openFilm(page);
    for (const { scene, from, to, every } of heard) {
      const times: number[] = [];
      for (
        let frame = Math.round((from - 0.5) * FPS);
        frame < (to + 0.5) * FPS;
        frame++
      )
        times.push(Number((frame / FPS).toFixed(5)));
      const down = landings(await film.steps(times)),
        all = [...down.values()].flat(),
        faults: string[] = [];
      for (let at = from; at < to; at += every)
        if (!all.some((it) => Math.abs(it - at) <= OFF_TIME))
          faults.push(`one at ${at.toFixed(2)} s when no foot comes down`);
      const paces = [...down].flatMap(([id, own]) => {
        const during = own.filter((it) => it >= from - 0.2 && it <= to + 0.2);
        return during.length > 2 ? [{ id, pace: paceOf(during) }] : [];
      });
      if (
        paces.length &&
        !paces.some(({ pace }) => Math.abs(every / pace - 1) <= OFF_PACE)
      )
        faults.push("at nobody's pace");
      console.log(
        `${faults.length ? "WRONG" : "ok   "} ${scene} ${from.toFixed(2)} to ${to.toFixed(2)} s, every ${every} s; feet: ${paces.map(({ id, pace }) => `${id} ${pace.toFixed(2)}`).join(", ") || "one landing"}${faults.map((it) => `\n      ${it}`).join("")}`,
      );
      wrong += faults.length;
    }
  }),
);
console.log(`${heard.length} sounds of steps, ${wrong} faults`);
if (wrong) process.exitCode = 1;
