/**
 * Which poses and gestures the story's comics ask their figures for, how often
 * and how large on the page.
 *   npx tsx scripts/story-poses/survey.ts [kind]
 * With a kind (its key below, "sits/right"), where each one of it is.
 */
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import {
  finalFacing,
  finalPose,
} from "../../apps/client/src/story/comic/comic-timing";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";

const CHAMPIONS = new Set<string>([...FIGHTER_IDS, "you"]);
const [, , asked] = process.argv;

/** What an actor's body does at its panel's end, one word for each thing. */
export function kindsOf(a: ComicActor): string[] {
  const kinds: string[] = [];
  const tilt = Math.abs(a.turned ?? a.tilt ?? 0) % 360,
    lies = tilt > 50 && tilt < 130,
    upsideDown = tilt >= 130 && tilt <= 230;
  const facing = finalFacing(a) === "left" ? "right" : finalFacing(a);
  if (lies) kinds.push(`lies/${facing}`);
  else if (upsideDown) kinds.push(`upside down/${facing}`);
  else kinds.push(`${finalPose(a)}/${facing}`);
  if (!lies && !upsideDown && tilt) kinds.push("tilted a little");
  if (a.lean || a.leans) kinds.push("leans");
  if (a.reach) kinds.push(a.reach.free ? "reaches, free paw" : "reaches out");
  if (a.has)
    kinds.push(a.has.tucked ? "holds, under its arm" : "holds, before it");
  if (a.legs?.some((l) => l.gait) || a.walkIn) kinds.push("walks or runs");
  for (const b of a.beats ?? []) kinds.push(`beat: ${b.pose}`);
  for (const h of a.holds ?? []) kinds.push(`changes to: ${h.pose}`);
  if (a.pounds) kinds.push("pounds");
  return kinds;
}

interface Tally {
  count: number;
  champions: number;
  /** Percent of the panel's height, as near as its camera comes. */
  heights: number[];
  who: Map<string, number>;
  where: string[];
}
const tallies = new Map<string, Tally>();
let panels = 0,
  figures = 0;
for (const comic of COMICS)
  for (const page of comic.pages)
    for (const panel of page.panels) {
      panels++;
      const camera = panel.camera as
        { from?: { zoom?: number }; to?: { zoom?: number } } | undefined;
      const zoom = Math.max(1, camera?.from?.zoom ?? 1, camera?.to?.zoom ?? 1);
      for (const a of panel.actors ?? []) {
        figures++;
        for (const kind of kindsOf(a)) {
          const t = tallies.get(kind) ?? {
            count: 0,
            champions: 0,
            heights: [],
            who: new Map(),
            where: [],
          };
          t.count++;
          if (CHAMPIONS.has(a.who)) t.champions++;
          t.heights.push(a.spot.height * (a.layer ? 0.5 : zoom));
          t.who.set(a.who, (t.who.get(a.who) ?? 0) + 1);
          t.where.push(
            `${comic.id} / ${page.id ?? "?"}: ${a.who} ${a.spot.height}%`,
          );
          tallies.set(kind, t);
        }
      }
    }
if (asked) {
  console.log(
    (
      tallies.get(asked)?.where ?? [`none: ${[...tallies.keys()].join(", ")}`]
    ).join("\n"),
  );
} else {
  console.log(`${COMICS.length} comics, ${panels} panels, ${figures} figures`);
  const middle = (h: number[]) =>
    [...h].sort((a, b) => a - b)[Math.floor(h.length / 2)];
  for (const [kind, t] of [...tallies].sort(
    (a, b) => b[1].count - a[1].count,
  )) {
    const who = [...t.who]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([w, n]) => `${w} ${n}`)
      .join(", ");
    console.log(
      `${String(t.count).padStart(5)} ${String(t.champions).padStart(5)} champions, height ${middle(t.heights).toFixed(0)}% (most ${Math.max(...t.heights).toFixed(0)}%)  ${kind}  [${who}]`,
    );
  }
}
