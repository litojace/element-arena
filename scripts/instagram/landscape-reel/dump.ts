/**
 * Plays a take's match again (takes.ts) and saves what its film, its panel
 * and its sound are made from, to OUT/dumps/:
 *
 *   npx tsx scripts/instagram/landscape-reel/dump.ts <take>
 *
 * <take>.json, -spots, -pick: for openFight (../launch-reel/open-fight.ts),
 * seen by nobody in the fight. -quiet: the same as heard from the court's
 * middle. -match: the real numbers for the panel, one entry a frame.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import {
  CHARACTERS,
  RULES,
  packSnapshot,
  type CharacterId,
} from "../../../packages/shared/src/index";
import type { Battle, Spot } from "../../app-store/preview/battle-sim";
import { promoTimeline, swapIds } from "../../pvp-video/timeline";
import { WARM_UP } from "../reels-2-0/scene";
import { playMatch } from "./bots";
import type { MatchLog } from "./match-log";
import { AFTER, FPS, OUT } from "./plan";
import { steadyLooks } from "./steady-look";
import { TAKES } from "./takes";

const name = process.argv[2];
const take = TAKES[name];
if (!take)
  throw new Error(`dump: no take "${name}": ${Object.keys(TAKES).join(", ")}`);
if (RULES.tick !== FPS)
  throw new Error(`dump: ${RULES.tick} ticks a second, ${FPS} frames`);

const arena = playMatch(take.of);
const snaps: any[] = [];
let full: number[] = [];
let scores: number[] = [];
for (let t = 0; t <= take.to; t++) {
  const phase = arena.phase;
  arena.tick();
  if (phase !== "playing" && arena.phase === "playing") {
    full = arena.players.map((p) => p.hp);
    scores = [...arena.teamScores];
  }
  if (t >= take.from - WARM_UP)
    snaps.push(JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))));
}
if (arena.phase !== "finished")
  throw new Error(
    `dump: ${name}: the match is still "${arena.phase}" at tick ${take.to}`,
  );

// The last blow is shown as play, and held.
const shown: any[] = promoTimeline(
  { snaps, tick: RULES.tick },
  { beat: AFTER, hold: AFTER },
);
if (shown.some((s) => s.phase !== "playing"))
  throw new Error(`dump: ${name}: a snapshot of the take is not play`);

/** The four as themselves, and a fifth who only looks on, at `x`, `y`. */
const watched = (snap: any, x: number, y: number) => {
  const named = {
    ...snap,
    players: snap.players.map((p: any, i: number) => ({
      ...p,
      name: take.names[i],
    })),
  };
  const s = swapIds(named, "me", "p1") as any;
  s.players.push({
    ...s.players[0],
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
    x,
    y,
  });
  return s;
};

const spots: Spot[][] = shown.map((s) =>
  s.players.map((p: any) => ({
    id: p.id === "me" ? "p1" : p.id,
    x: Math.round(p.x),
    y: Math.round(p.y),
    alive: p.hp > 0 && !p.out,
    boss: false,
  })),
);
const battle: Battle = {
  kind: "pvp",
  mode: "ffa",
  arena: take.of.arena,
  fighters: take.of.picks.map((c, i) => [take.names[i], c]),
};
const log: MatchLog = {
  round: arena.round,
  toWin: arena.roundsToWin,
  winner: arena.winnerTeam!,
  fighters: take.of.picks.map((id: CharacterId, i) => ({
    name: take.names[i],
    champion: id,
    element: CHARACTERS[id].element,
    full: Math.ceil(full[i]),
    wins: scores[i],
  })),
  frames: shown.slice(WARM_UP).map((s) => ({
    left: s.remaining,
    hp: s.players.map((p: any) => (p.out ? 0 : Math.max(0, p.hp))),
  })),
};

mkdirSync(`${OUT}/dumps`, { recursive: true });
const save = (suffix: string, what: unknown) =>
  writeFileSync(`${OUT}/dumps/${name}${suffix}.json`, JSON.stringify(what));
const seen = shown.map((s) => watched(s, -4000, -4000));
steadyLooks(seen);
save("", seen);
save(
  "-quiet",
  shown.map((s) => watched(s, 800, 450)),
);
save("-spots", spots);
save("-pick", { battle });
save("-match", log);
console.log(
  `${name}: ${log.frames.length} frames, wins ${scores.join("-")}, winner ${take.names[log.winner]}`,
);
