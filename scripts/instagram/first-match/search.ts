/**
 * Finds the duel for the post "Your first match in 5 swipes": whole matches
 * between two of the game's own bots, nobody's health touched and nothing
 * cast on cue. Kept are those whose last round tells the post's story, in
 * this order: we land a hit, dodge a shot while badly hurt, take the green
 * orb, land the ultimate, and win the match.
 *
 *   npx tsx scripts/instagram/first-match/search.ts <shard> <shards> <games> <out.json> [level]
 */
import { writeFileSync } from "node:fs";
import {
  CHARACTERS,
  FIGHTER_IDS,
  RULES,
  ULT_SLOT,
  type GameEvent,
} from "../../../packages/shared/src/index";
import type { BotLevel } from "../../../apps/server/src/bot";
import { fullHealthOf } from "../../../packages/shared/src/index";
import { play, US } from "./duel";

const [shard, shards, games] = process.argv.slice(2, 5).map(Number);
const out = process.argv[5];
const level = (process.argv[6] ?? "normal") as BotLevel;
/** A shot this near is seen in the same picture as the dash away from it. */
const NEAR = 260;
/** Left alone, a shot passing this near our middle would have hit. */
const HITS = 45;
/** Hurt enough to be worried for us, as a share of full health. */
const HURT = 0.5;
/** And this low at some time in the round. */
const LOW = 0.3;

/** Would the shot have hit us where we stood, and does the dash leave its line? */
function dodged(shot: any, me: any) {
  const speed = Math.hypot(shot.vx, shot.vy) || 1,
    [ux, uy] = [shot.vx / speed, shot.vy / speed],
    [rx, ry] = [me.x - shot.x, me.y - shot.y],
    along = rx * ux + ry * uy,
    aside = Math.abs(rx * uy - ry * ux);
  const dash = Math.hypot(me.dashX, me.dashY) || 1;
  const across = Math.abs((me.dashX * uy - me.dashY * ux) / dash);
  return along > 40 && along < NEAR && aside < HITS && across > 0.7;
}

type Beat = { tick: number; hp: number; foeHp: number };
type Found = {
  us: string;
  foe: string;
  seed: number;
  court: string;
  score: string;
  lowest: number;
  beats: Record<"hit" | "dodge" | "orb" | "ult" | "win", Beat>;
};
const full = (p: any) => fullHealthOf(p, "duel", 2);
/** Another FIRST_SEED plays other duels. */
const FIRST = Number(process.env.FIRST_SEED ?? 1_000_000);
const found: Found[] = [];

let pair = 0;
for (const us of FIGHTER_IDS)
  for (const foe of FIGHTER_IDS) {
    if (us === foe || pair++ % shards !== shard) continue;
    for (let g = 0; g < games; g++) {
      const ultimate = CHARACTERS[us].skills[ULT_SLOT].id;
      const seed = FIRST + pair * 1000 + g;
      let beats: Partial<Found["beats"]> = {},
        lowest = 1,
        dash: Beat | null = null,
        cast: Beat | null = null;
      const arena = play(us, foe, seed, level, (a, tick, events) => {
        const me = a.players[0],
          you = a.players[1];
        const now = {
          tick,
          hp: me.hp / full(me),
          foeHp: you.hp / full(you),
        };
        if (a.phase === "countdown") {
          beats = {};
          lowest = 1;
          dash = cast = null;
        }
        if (a.phase === "playing") lowest = Math.min(lowest, now.hp);
        const mine = (e: GameEvent) => e.owner === US;
        for (const e of events) {
          if (e.kind === "hit" && e.source === US && e.value) {
            beats.hit ??= now;
            if (cast && tick - cast.tick < 75 && beats.orb) beats.ult ??= cast;
          }
          // Hit all the same: that was no dodge.
          if (e.kind === "hit" && e.target === US && e.value && dash)
            dash = null;
          if (e.kind === "dash" && mine(e) && now.hp <= HURT && !beats.dodge) {
            const shot = a.projectiles.some(
              (p: any) => p.owner !== US && dodged(p, me),
            );
            if (shot) dash = now;
          }
          if (e.kind === "heal" && mine(e) && !e.abilityId && beats.dodge)
            if (e.color === 0x7dffb0) beats.orb ??= now;
          if (e.kind === "cast" && mine(e) && e.abilityId === ultimate)
            cast = now;
        }
        if (dash && tick - dash.tick > 15) {
          beats.dodge ??= dash;
          dash = null;
        }
        if (a.phase === "finished" && a.winner === US) beats.win ??= now;
      });
      const { hit, dodge, orb, ult, win } = beats;
      if (hit && dodge && orb && ult && win && lowest <= LOW)
        found.push({
          us,
          foe,
          seed,
          court: arena.arenaId,
          score: arena.players.map((p: any) => arena.scores[p.id]).join("-"),
          lowest,
          beats: { hit, dodge, orb, ult, win },
        });
    }
  }
writeFileSync(out, JSON.stringify(found, null, 1));
console.log(
  `${found.length} duels of ${RULES.roundsToWin} rounds won, shard ${shard}`,
);
