/**
 * How often does a newcomer win their first match? The stand-in newcomer
 * (`newcomer` in BALANCE_PROFILES) plays one-round matches with every
 * champion against every other at <foe>, and it prints the newcomer's win
 * rate, its best and worst champions, and how long a match takes.
 *
 *   npx tsx scripts/balance/first-match.ts <games> [foe=easy] [me=newcomer]
 *
 * FIRST_EVERY=2 plays every second pairing, for a quick look.
 * BOT_OVERRIDE works as in round-robin.ts.
 */
import { FIGHTER_IDS } from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import {
  BALANCE_PROFILES,
  BotBrain,
  type BotLevel,
} from "../../apps/server/src/bot.ts";

const [games = "1", foe = "easy", me = "newcomer"] = process.argv.slice(2);
for (const [level, over] of Object.entries(
  JSON.parse(process.env.BOT_OVERRIDE ?? "{}") as Record<string, object>,
))
  Object.assign(BALANCE_PROFILES[level as BotLevel], over);

const every = +(process.env.FIRST_EVERY ?? 1);
const TICKS = 30 * 60 * 6;
const won: Record<string, number> = {},
  lost: Record<string, number> = {},
  seconds: number[] = [];
for (const [i, mine] of FIGHTER_IDS.entries())
  for (const [j, theirs] of FIGHTER_IDS.entries()) {
    if (i === j || (i * 17 + j) % every) continue;
    for (let g = 0; g < +games; g++) {
      const seed = 9000 + i * 977 + j * 53 + g;
      const arena = new Arena(`first${seed}`);
      arena.add("A", "A", mine);
      arena.add("B", "B", theirs);
      arena.introWins = 0;
      arena.bots.set("A", new BotBrain("A", me as BotLevel, seed));
      arena.bots.set("B", new BotBrain("B", foe as BotLevel, seed * 7 + 3));
      arena.start();
      arena.acknowledgeInstructions("A");
      let t = 0;
      for (; t < TICKS && arena.phase !== "finished"; t++) arena.tick();
      seconds.push(t / 30);
      const tally = arena.winner === "A" ? won : lost;
      tally[mine] = (tally[mine] ?? 0) + 1;
    }
  }
const sum = (of: Record<string, number>) =>
  Object.values(of).reduce((a, b) => a + b, 0);
const rate = (id: string) =>
  (won[id] ?? 0) / ((won[id] ?? 0) + (lost[id] ?? 0));
const ranked = [...FIGHTER_IDS].sort((a, b) => rate(b) - rate(a));
const show = (id: string) => `${id} ${(rate(id) * 100).toFixed(0)}%`;
seconds.sort((a, b) => a - b);
console.log(
  `${me} against ${foe}: ${((sum(won) / seconds.length) * 100).toFixed(1)}% of ${seconds.length} first matches won, ` +
    `a match ${seconds[seconds.length >> 1].toFixed(0)} s; ` +
    `best ${ranked.slice(0, 3).map(show).join(", ")}; worst ${ranked.slice(-3).map(show).join(", ")}`,
);
