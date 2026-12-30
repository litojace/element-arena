/**
 * Holds every body to how it is built (docs/series/arm-guide.md, leg-guide.md):
 * over the whole film, from one second of it to another, or on the poses of
 * the sheets:
 *   npx tsx scripts/series/check-build.mts [from to | --poses]
 * A few times a second, each figure is drawn alone and measured
 * (engine/measure-build.ts). Fails where a rule of engine/build-rules.ts is
 * broken, and lists where; what was looked at and let stand is told apart
 * (engine/build-accepted.ts). Not measured: a body round the pole or over the lid,
 * an arm whose scene places its shoulder. No figure is ever seen from three
 * quarters, so nothing holds a near foot lower.
 */
import { acceptedAs } from "./engine/build-accepted";
import { brokenRules, type Rule } from "./engine/build-rules";
import type { BuildSeen } from "./engine/measure-build";
import { FPS } from "./engine/scene";
import { BUILD_ACCEPTED } from "./episodes/ep1/build-accepted";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";
import { openPoses } from "./open-poses";
import { CAST, entriesOf } from "./pose-list";

/** Every so many frames. */
const EVERY = 10;
/** Each page takes a stretch of the film. */
const PAGES = 3;
type Seen = { where: string; t?: number; build: BuildSeen[] };
const { cuts = [] } = EPISODE_1.script;
/** Whether the two are looks at one shot, one right after the other. */
const inOneShot = (a: number | undefined, b: number | undefined) =>
  a !== undefined &&
  b !== undefined &&
  !cuts.some((cut) => cut > a && cut <= b + 0.5 / FPS);

async function overTheFilm(from: number, to: number): Promise<Seen[]> {
  const times: number[] = [];
  for (let frame = Math.round(from * FPS); frame < to * FPS; frame += EVERY)
    times.push(Number((frame / FPS).toFixed(5)));
  const each = Math.ceil(times.length / PAGES);
  const parts = await Promise.all(
    Array.from({ length: PAGES }, (_, i) =>
      withFilmPage(async (page) =>
        (await openFilm(page)).build(times.slice(i * each, (i + 1) * each)),
      ),
    ),
  );
  return parts
    .flat()
    .map(({ t, build }) => ({ where: `${t.toFixed(2)} s`, t, build }));
}
const onTheSheets = () =>
  withFilmPage(async (page): Promise<Seen[]> => {
    const poses = await openPoses(page),
      seen: Seen[] = [];
    for (const id of CAST)
      for (const { name, shown } of entriesOf(id))
        // (The game's own is there to compare with.)
        if (!shown.own)
          seen.push({ where: name, build: await poses.build(shown) });
    return seen;
  });

const args = process.argv.slice(2);
const [from = 0, to = EPISODE_1.script.seconds] = args.map(Number);
const seen = await withServer(() =>
  args[0] === "--poses" ? onTheSheets() : overTheFilm(from, to),
);
const broken = new Map<Rule, string[]>();
let bodies = 0;
seen.forEach(({ where, t, build }, i) => {
  const last = seen[i - 1],
    next = seen[i + 1],
    before = inOneShot(last?.t, t) ? last.build : [],
    after = inOneShot(t, next?.t) ? next.build : [];
  for (const body of build) {
    bodies++;
    const same = ({ who }: BuildSeen) => who === body.who,
      around = { before: before.find(same), after: after.find(same) };
    for (const found of brokenRules(body, around)) {
      const { rule, what } = found,
        accepted = acceptedAs(found, t, BUILD_ACCEPTED);
      if (accepted)
        console.log(`let stand: ${where}, ${what} (${accepted.why})`);
      else broken.set(rule, [...(broken.get(rule) ?? []), `${where}, ${what}`]);
    }
  }
});
for (const [rule, places] of broken) {
  console.log(`WRONG ${rule}: ${places.length} times`);
  for (const place of places) console.log(`      ${place}`);
}
console.log(
  `${seen.length} pictures, ${bodies} bodies, ${broken.size} rules broken`,
);
if (broken.size || !bodies) process.exitCode = 1;
