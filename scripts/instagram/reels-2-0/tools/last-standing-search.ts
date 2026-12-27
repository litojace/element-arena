/**
 * Looks through real free-for-alls between four of the game's own bots for the
 * last seconds worth a Reel (owner: "Làm trận thật giữa 4 bot đi, ko có người
 * chơi"). Nobody is placed or told what to do: random champions start on their
 * court's own corners and fight till one is left (battle-sim.ts), and a seed
 * plays the same round again to the hair.
 *
 *   MINUTES=20 npx tsx scripts/instagram/reels-2-0/tools/last-standing-search.ts <first seed> <file.json>
 */
import { writeFileSync } from "node:fs";
import {
  CHARACTERS,
  FIGHTER_IDS,
  RULES,
  fullHealthOf,
  type ArenaId,
  type CharacterId,
  type GameEvent,
} from "../../../../packages/shared/src/index";
import {
  SEATS,
  buildBattle,
  type Battle,
} from "../../../app-store/preview/battle-sim";
import { seedRolls } from "../boss";
import { best, type Moment, type Round, type Stretch } from "./last-standing";

/** The courts with traps or orbs of their own. */
const COURTS: ArenaId[] = [
  "tide-pools",
  "ember-forge",
  "shifting-ruins",
  "neon-rooftop",
  "frostbite-lake",
  "sandstorm-canyon",
];
/** Two ultimates that are being drawn again: not in a film yet. */
const NOT_NOW = ["sunfire-pillar", "overgrowth"];
/** A round that is not over by then has no stretch of three knock-outs (s). */
const LONGEST = 75;
const KEEPS = 60;
/** One hit that takes this much is news, though nobody falls. */
const HEAVY = 30;

export type Found = Stretch & {
  seed: number;
  court: ArenaId;
  fighters: CharacterId[];
  winner: CharacterId;
  left: number;
  won: number;
};

/** The round of a seed: its court and its four, drawn from it. */
export function roundOf(
  seed: number,
): Battle & { fighters: [string, CharacterId][] } {
  let state = Math.imul(seed, 2654435761) >>> 0;
  const draw = (n: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 2 ** 32) * n);
  };
  const pool = [...FIGHTER_IDS];
  return {
    kind: "pvp",
    mode: "ffa",
    arena: COURTS[draw(COURTS.length)],
    fighters: SEATS.map((seat) => [seat, pool.splice(draw(pool.length), 1)[0]]),
    // Anybody can fall.
    floors: SEATS.map(() => 0),
  };
}

/** Plays it to its end; undefined if it has none in time. */
function playOut(seed: number, battle: Battle): Round | undefined {
  seedRolls(seed);
  const { arena, tick } = buildBattle(battle, seed);
  const ults = new Set(
    battle.fighters.map(
      ([, id]) => CHARACTERS[id as CharacterId].skills.at(-1)!.id,
    ),
  );
  const moments: Moment[] = [],
    standing: Round["standing"] = [];
  for (let i = 0; i < LONGEST * RULES.tick; i++) {
    const seen = arena.serial;
    tick();
    const t = i / RULES.tick;
    for (const e of arena.events as GameEvent[])
      if (e.id > seen) {
        const m = momentOf(e, t, ults);
        if (m) moments.push(m);
      }
    standing.push(
      arena.players
        .filter((p: any) => p.hp > 0 && !p.out)
        .map(({ id, x, y, hp }: any) => ({ id, x, y, hp })),
    );
    const up = standing.at(-1)!;
    if (up.length <= 1) {
      if (!up.length) return undefined;
      const winner = arena.players.find((p: any) => p.id === up[0].id);
      return {
        won: t,
        winner: winner.id,
        left: winner.hp / fullHealthOf(winner, arena.mode, SEATS.length),
        moments,
        standing,
      };
    }
  }
  return undefined;
}

function momentOf(
  e: GameEvent,
  t: number,
  ults: Set<string>,
): Moment | undefined {
  const by = e.abilityId ?? "",
    of = { t: +t.toFixed(2), by, value: e.value };
  if (e.kind === "hit" && e.ko)
    return { ...of, what: "ko", who: e.source, whom: e.target };
  if (e.kind === "hit" && by.startsWith("hazard"))
    return { ...of, what: "trap", whom: e.target };
  if (e.kind === "cast" && ults.has(by))
    return { ...of, what: "ult", who: e.owner };
  // An energy orb says so; what a healing orb gives has no ability at all.
  if (e.kind === "heal" && (by === "energy-orb" || !by))
    return { ...of, what: "orb", by: by || "healing-orb", who: e.owner };
  if (e.kind === "hit" && (e.value ?? 0) >= HEAVY)
    return { ...of, what: "combo", who: e.source, whom: e.target };
  return undefined;
}

export const told = (f: Found) => {
  const name = (seat?: string) =>
    seat ? (f.fighters[SEATS.indexOf(seat)] ?? "?") : "";
  return `${f.worth.toFixed(1)} seed ${f.seed} ${f.court}: ${f.winner} wins on ${Math.round(100 * f.left)}%, ${(f.won - f.from).toFixed(1)} s, longest wait ${f.longest.toFixed(1)}, off ${Math.round(100 * f.off)}%\n   ${f.moments
    .map(
      (m) =>
        `${(m.t - f.from).toFixed(1)} ${m.what} ${[name(m.who), m.by, m.whom && "> " + name(m.whom)].filter(Boolean).join(" ")}`,
    )
    .join("; ")}`;
};

if (process.argv[1]?.endsWith("last-standing-search.ts")) {
  const first = Number(process.argv[2] ?? 1),
    file = process.argv[3],
    until = Date.now() + Number(process.env.MINUTES ?? 3) * 60_000;
  let found: Found[] = [],
    seed = first,
    ended = 0;
  const save = () =>
    file &&
    writeFileSync(file, JSON.stringify({ first, seeds: seed - first, found }));
  for (; Date.now() < until; seed++) {
    const battle = roundOf(seed),
      round = playOut(seed, battle);
    if (round) ended++;
    const top = round && best(round, RULES.tick);
    if (top && !top.moments.some((m) => NOT_NOW.includes(m.by))) {
      const { won, left, winner } = round;
      const fighters = battle.fighters.map(([, id]) => id);
      found.push({
        ...top,
        seed,
        court: battle.arena as ArenaId,
        fighters,
        winner: fighters[SEATS.indexOf(winner)],
        left,
        won,
      });
      found = found.sort((a, b) => b.worth - a.worth).slice(0, KEEPS);
    }
    if (seed % 200 === 0) save();
  }
  save();
  console.log(`${seed - first} rounds, ${ended} won in time`);
  for (const f of found.slice(0, 10)) console.log(told(f));
}
