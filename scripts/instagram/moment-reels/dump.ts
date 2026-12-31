/**
 * Plays a Reel's round again (reels.ts) and saves what its film and its sound
 * are made from, to OUT/dumps/:
 *
 *   npx tsx scripts/instagram/moment-reels/dump.ts <reel>
 *
 * <reel>.json, -spots, -pick: for openFight (../launch-reel/open-fight.ts),
 * seen by nobody in the fight. -heard: the same as the hero hears it.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { RULES, packSnapshot } from "../../../packages/shared/src/index";
import type { Battle } from "../../app-store/preview/battle-sim";
import { playDuel } from "../../pvp-video/cast-moments";
import { promoTick } from "../../pvp-video/match";
import { promoTimeline, swapIds } from "../../pvp-video/timeline";
import { restAfter, stillMoving } from "./after-end";
import { liftOf, type Seen } from "./clear";
import { AFTER, FPS, OUT, WARM_UP } from "./plan";
import { reelOf } from "./reels";

type Snap = Record<string, any>;
/** Off the court: whoever stands there sees everything and is never seen. */
const NOWHERE = { x: -4000, y: -4000 };

const name = process.argv[2];
const { take } = reelOf(name);
if (RULES.tick !== FPS)
  throw new Error(`dump: ${RULES.tick} ticks a second, ${FPS} frames`);

/** A round and the break after it. */
const ROUND = ["playing", "intermission"];

/** The take's round, a snapshot a tick, from its warm-up to after its end. */
function played(): Snap[] {
  const arena = playDuel(take.of);
  while (!(arena.phase === "playing" && arena.round === take.round)) {
    if (arena.phase === "finished")
      throw new Error(
        `dump: ${name}: the match ends before round ${take.round}`,
      );
    promoTick(arena);
  }
  const snaps: Snap[] = [];
  const keep = () =>
    snaps.push(JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))));
  // The tick that turned the round to play is its tick 0 (cast-moments.ts).
  for (let tick = 0; ROUND.includes(arena.phase); tick++) {
    if (tick >= take.from - WARM_UP) keep();
    promoTick(arena);
  }
  if ((arena.phase as string) === "finished") {
    // A match's last round has no break after it: promoTimeline holds it.
    keep();
    return snaps;
  }
  // The next round would put both back where they started: the last of this
  // one stands on, its clock running, for as long as the end card needs.
  const end = snaps.findIndex((s) => s.phase !== "playing");
  const last = snaps[snaps.length - 1];
  for (let k = 1; snaps.length < end + AFTER * FPS; k++)
    snaps.push({ ...last, time: last.time + k / RULES.tick });
  return snaps;
}

/** The two under their film names, and a third who only looks on, on the
 * hero's side: the hero's bar is a friend's, the rival's a rival's. */
function watched(snap: Snap): Snap {
  const named = {
    ...snap,
    players: snap.players.map((p: Snap, i: number) => ({
      ...p,
      name: take.names[i],
    })),
  };
  const s = swapIds(named, "me", "p1") as Snap;
  s.players.push({
    ...s.players[take.hero],
    id: "me",
    name: "",
    hp: 100,
    out: false,
    statuses: [],
    stats: {},
    rites: [],
    riteOffer: undefined,
    ult: 0,
    vx: 0,
    vy: 0,
    ...NOWHERE,
  });
  return s;
}

if (take.from < WARM_UP)
  throw new Error(`dump: ${name} starts at ${take.from}, before ${WARM_UP}`);
const snaps = played();
const end = snaps.findIndex((s) => s.phase !== "playing");
if (end < 0) throw new Error(`dump: ${name}: the round never ends`);
// The last blow and what follows are shown as play.
const shown = restAfter(
  promoTimeline({ snaps, tick: RULES.tick }, { beat: AFTER, hold: AFTER }),
  end,
);
const moving = stillMoving(shown, end);
if (moving.length)
  throw new Error(`dump: ${name}: moves after the end: ${moving[0]}`);
const odd = shown.findIndex((s) => s.phase !== "playing");
if (odd >= 0)
  throw new Error(`dump: ${name}: snapshot ${odd} is "${shown[odd].phase}"`);

const spots: Seen[][] = shown.map((s) =>
  s.players.map((p: Snap, i: number) => ({
    id: `p${i + 1}`,
    x: Math.round(p.x),
    y: Math.round(p.y),
    up: liftOf(p.jumpUntil - s.time),
    alive: p.hp > 0 && !p.out,
    boss: false,
  })),
);
const battle: Battle = {
  kind: "pvp",
  mode: "duel",
  arena: take.of.arena,
  fighters: take.of.picks.map((c, i) => [take.names[i], c]),
};
mkdirSync(`${OUT}/dumps`, { recursive: true });
const save = (suffix: string, what: unknown) =>
  writeFileSync(`${OUT}/dumps/${name}${suffix}.json`, JSON.stringify(what));
save("", shown.map(watched));
save("-heard", take.hero ? shown.map((s) => swapIds(s, "me", "p2")) : shown);
save("-spots", spots);
save("-pick", { battle });
console.log(`${name}: ${shown.length} frames from tick ${take.from - WARM_UP}`);
