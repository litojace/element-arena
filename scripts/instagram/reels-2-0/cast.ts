/**
 * Casts the 2.0 Reels' fights (README.md here): each scene of scenes.ts is
 * played (play.ts) with many bot seeds and scored on what an upright picture
 * shows. The best is dumped to <OUT>/dumps/: every tick's snapshot, which the
 * recorder replays, and the same as the Reel hears it (quiet.ts).
 *
 *   npx tsx scripts/instagram/reels-2-0/cast.ts [seeds=60] [scene,scene]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { BUSY, atIt } from "./busy";
import { LULL, type Lulls } from "./lull";
import { play } from "./play";
import { OUT } from "./plan";
import { quiet } from "./quiet";
import type { Scene } from "./scene";
import { SCENES } from "./scenes";
import { calm } from "./turns";

/** What a point of damage a second adds: some fight, but not a pile-up. */
const FIGHT = 0.3;
/** The same in a Reel about one champion, for each point the others take more
 * than it does: it is there to win. */
const WINS = 4;
/**
 * Score lost for a whole shot with one fighter out of good sight, for one with
 * two lost to the eye, when the scene's own hit misses its time, for each
 * fighter that turns too much, for a real fight where somebody idles, and for a
 * champion's fight that goes quiet, has the words over a head or somebody over
 * the champion's face, or for a real one that hides somebody behind its boss:
 * none of the last seven is ever kept.
 */
const COSTS = {
  unseen: 500,
  lost: 600,
  missed: 10_000,
  jerky: 10_000,
  idle: 10_000,
  dull: 10_000,
  covered: 10_000,
  hidden: 10_000,
  behind: 10_000,
};
/** The longest the words may lie over a head in a champion's fight (s). */
const COVERED = 0.1;
/** The longest somebody may stand over the champion's face (s): as long as it
 * takes to walk past. */
const HIDDEN = 0.3;

/** The longest a real fight may have somebody out of sight behind the boss (s). */
const BEHIND = 0.5;

const dull = ({ all, one }: Lulls) => all > LULL.all || one > LULL.one;

type Take = { seed: number; score: number; damage: number } & Pick<
  ReturnType<typeof play>,
  | "hurt"
  | "unseen"
  | "covered"
  | "hidden"
  | "behind"
  | "lands"
  | "lost"
  | "lull"
> & {
    /** Fighters that do not turn calmly (turns.ts). */ jerky: number;
    /** Whether somebody idles in a real fight (busy.ts). */ idle: boolean;
  };

function take(name: string, seed: number): Take {
  const {
    damage,
    hurt,
    unseen,
    covered,
    hidden,
    behind,
    lands,
    lost,
    turns,
    lull,
    busy,
  } = play(name, seed);
  const jerky = [...turns.values()].filter((t) => !calm(t)).length;
  const { seconds, lands: own, hero, live } = SCENES[name];
  const idle = !!live && !atIt(busy);
  const score =
    (hero ? WINS * (damage - 2 * hurt) : FIGHT * damage) / seconds -
    COSTS.unseen * unseen -
    COSTS.lost * lost -
    COSTS.jerky * jerky -
    (idle ? COSTS.idle : 0) -
    (hero && dull(lull) ? COSTS.dull : 0) -
    (hero && covered > COVERED ? COSTS.covered : 0) -
    (hero && hidden > HIDDEN ? COSTS.hidden : 0) -
    (live && behind > BEHIND ? COSTS.behind : 0) -
    (own && lands === null ? COSTS.missed : 0);
  return {
    seed,
    jerky,
    idle,
    score: Math.round(score),
    damage,
    hurt,
    unseen,
    covered,
    hidden,
    behind,
    lands,
    lost,
    lull,
  };
}

/** Stops at a fight that breaks a rule, even the best of its takes. */
function mustHold(name: string, scene: Scene, takes: Take[]) {
  const [kept] = takes;
  if (scene.lands && kept.lands === null)
    throw new Error(
      `${name}: ${scene.lands.ability} never lands in its time in ${takes.length} fights`,
    );
  if (kept.jerky)
    throw new Error(
      `${name}: ${kept.jerky} fighters turn too much in the calmest of ${takes.length} fights: ${JSON.stringify([...play(name, kept.seed).turns])}`,
    );
  if (kept.idle) {
    const { idle, basics } = play(name, kept.seed).busy;
    throw new Error(
      `${name}: not a real fight, even the busiest of ${takes.length}: ${basics} s without a basic attack (${BUSY.basics} at most), idling ${JSON.stringify([...idle])} (under ${BUSY.idle} of the time)`,
    );
  }
  if (scene.hero && dull(kept.lull))
    throw new Error(
      `${name}: too quiet, even the liveliest of ${takes.length} fights: nobody strikes for ${kept.lull.all} s, one only stands for ${kept.lull.one} s`,
    );
  if (scene.hero && kept.covered > COVERED)
    throw new Error(
      `${name}: the words lie over a head for ${kept.covered} s in the best of ${takes.length} fights: move its camera up the court`,
    );
  if (scene.hero && kept.hidden > HIDDEN)
    throw new Error(
      `${name}: somebody stands over its champion's face for ${kept.hidden} s in the best of ${takes.length} fights: start them further apart`,
    );
  if (scene.live && kept.behind > BEHIND)
    throw new Error(
      `${name}: its boss hides somebody for ${kept.behind} s in the best of ${takes.length} fights: give them ground beside it or in front`,
    );
}

const seeds = Number(process.argv[2]) || 60;
const only = process.argv[3]?.split(",") ?? Object.keys(SCENES);
mkdirSync(`${OUT}/dumps`, { recursive: true });
for (const name of only) {
  const scene = SCENES[name];
  if (!scene)
    throw new Error(
      `no scene "${name}": one of ${Object.keys(SCENES).join(", ")}`,
    );
  const takes = (
    scene.seed ? [scene.seed] : Array.from({ length: seeds }, (_, i) => i + 1)
  )
    .map((seed) => take(name, seed))
    .sort((a, b) => b.score - a.score);
  const [kept] = takes;
  if (!scene.round) mustHold(name, scene, takes);
  const dump = (suffix: string, what: unknown) =>
    writeFileSync(`${OUT}/dumps/${name}${suffix}.json`, JSON.stringify(what));
  const { snaps, where, blows } = play(name, kept.seed);
  dump("", snaps);
  dump("-spots", where);
  dump("-pick", { battle: scene.battle, take: kept, blows });
  dump("-quiet", quiet(snaps, scene));
  console.log(
    `${name}: kept ${JSON.stringify(kept)}, of ${JSON.stringify(takes.slice(1, 4))}`,
  );
}
