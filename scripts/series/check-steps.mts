/**
 * Holds everybody's feet to the ground (HANDOVER.md, "Steps"), over the whole
 * film or from one second of it to another:
 *   npx tsx scripts/series/check-steps.mts [from to]
 * Every frame. Fails where a foot that is down drifts over the ground, or a
 * body does on feet that do not step; and where a walk leaves the ground, or
 * a run never does. It lists the slides that are meant (drifts-meant.ts).
 */
import type { Feet } from "./engine/measure-steps";
import { FPS } from "./engine/scene";
import { driftMeant } from "./episodes/ep1/drifts-meant";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

/** How far a foot may drift while it is down, as a share of its owner. */
const DRIFTS = 0.05;
const PAGES = 3;

const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const times: number[] = [];
for (let frame = Math.round(from * FPS); frame < to * FPS; frame++)
  times.push(Number((frame / FPS).toFixed(5)));
const each = Math.ceil(times.length / PAGES);
const seen = (
  await withServer(() =>
    Promise.all(
      Array.from({ length: PAGES }, (_, i) =>
        withFilmPage(async (page) =>
          (await openFilm(page)).steps(times.slice(i * each, (i + 1) * each)),
        ),
      ),
    ),
  )
).flat();

/** One foot, or all of a body, for as long as it stays down. */
interface Down {
  from: number;
  to: number;
  tall: number;
  x: [least: number, most: number];
  y: [least: number, most: number];
}
const downs = new Map<string, Down>();
let worst = 0,
  count = 0,
  ways = 0,
  wrong = 0;
const slides = new Map<string, Down>();
function ends(name: string) {
  const down = downs.get(name);
  if (!down) return;
  downs.delete(name);
  count++;
  const drift =
    Math.hypot(down.x[1] - down.x[0], down.y[1] - down.y[0]) / down.tall;
  worst = Math.max(worst, drift);
  if (drift <= DRIFTS) return;
  // (A name is whose foot, or whose body, it is.)
  const meant = driftMeant(name.split("'s ")[0], down, drift);
  if (!meant) wrong++;
  console.log(
    `${meant ? "meant" : "WRONG"} ${down.from.toFixed(2)}-${down.to.toFixed(2)} s, ${name}: drifts ${(drift * 100).toFixed(0)}% of its height while it is down${meant ? ` (${meant.why})` : ""}`,
  );
}
function goesOn(
  into: Map<string, Down>,
  name: string,
  t: number,
  { x, y, tall }: { x: number; y: number; tall: number },
) {
  const down = into.get(name);
  if (!down)
    return void into.set(name, { from: t, to: t, tall, x: [x, x], y: [y, y] });
  down.to = t;
  down.x = [Math.min(down.x[0], x), Math.max(down.x[1], x)];
  down.y = [Math.min(down.y[0], y), Math.max(down.y[1], y)];
}
function everythingEnds() {
  for (const name of [...downs.keys()]) ends(name);
  for (const who of [...goings.keys()]) arrives(who);
}
/** One of them stepping, from its first step to its last: how much of it with
 *  no foot on the ground, not even its toes. */
interface Going {
  from: number;
  to: number;
  runs: boolean;
  frames: number;
  flies: number;
}
/** A run is judged from so many frames on: two steps of it. */
const TWO_STEPS = 20;
const goings = new Map<string, Going>();
function arrives(who: string) {
  const going = goings.get(who);
  if (!going) return;
  goings.delete(who);
  const { runs, frames, flies } = going;
  ways++;
  const says = runs
    ? frames >= TWO_STEPS && !flies && "runs, and never leaves the ground"
    : flies && `walks, off the ground for ${flies} frames`;
  if (!says) return;
  wrong++;
  console.log(
    `WRONG ${going.from.toFixed(2)}-${going.to.toFixed(2)} s, ${who}: ${says}`,
  );
}
function steps(t: number, { who, runs, feet }: Feet) {
  if (goings.get(who)?.runs !== runs) arrives(who);
  const going = goings.get(who) ?? {
    from: t,
    to: t,
    runs,
    frames: 0,
    flies: 0,
  };
  going.to = t;
  going.frames++;
  if (!feet.some((foot) => foot.touches)) going.flies++;
  goings.set(who, going);
}
const cuts = EPISODE_1.script.cuts ?? [];
seen.forEach(({ t, who }, i) => {
  const before = seen[i - 1]?.t ?? -1;
  if (cuts.some((cut) => cut > before + 1e-6 && cut <= t + 0.5 / FPS))
    everythingEnds();
  const now = new Set<string>(),
    stepping = new Set<string>();
  for (const it of who) {
    if (!it.stands) continue;
    if (it.skids) {
      goesOn(slides, it.who, t, it);
      continue;
    }
    if (it.feet.length) {
      stepping.add(it.who);
      steps(t, it);
    }
    const on = it.whole
      ? [{ name: `${it.who}'s body`, x: it.x, y: it.y }]
      : it.feet
          .filter((foot) => foot.down)
          .map(({ leg, x, y }) => ({
            // (Turned round, its legs change names.)
            name: `${it.who}'s ${leg}, facing ${it.facing}`,
            ...{ x, y },
          }));
    for (const { name, x, y } of on) {
      now.add(name);
      goesOn(downs, name, t, { x, y, tall: it.tall });
    }
  }
  for (const name of [...downs.keys()]) if (!now.has(name)) ends(name);
  for (const who of [...goings.keys()]) if (!stepping.has(who)) arrives(who);
});
everythingEnds();
for (const [who, { from, to, x }] of slides)
  console.log(
    `meant ${from.toFixed(2)}-${to.toFixed(2)} s: ${who} slides ${(x[1] - x[0]).toFixed(0)} to a stop`,
  );
console.log(
  `${seen.length} frames, ${count} times down on ${ways} ways, the most drift ${(worst * 100).toFixed(1)}%, ${wrong} wrong`,
);
if (wrong || !count) process.exitCode = 1;
