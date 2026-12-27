/**
 * Plays the chosen duel (plan.ts) once more and keeps every snapshot of its
 * last round, which shoot.spec.ts shows in the real client.
 *
 *   npx tsx scripts/instagram/first-match/dump.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { play } from "./duel";
import { DUEL, OUT } from "./plan";

let round: unknown[] = [];
let from = 0;
const arena = play(DUEL.us, DUEL.foe, DUEL.seed, DUEL.level, (a, tick) => {
  if (a.phase === "countdown" && a.deadline - a.time > 2.9 && round.length) {
    round = [];
    from = tick;
  }
  round.push(structuredClone(a.snapshot()));
});
if (arena.winner !== "me")
  throw new Error("the chosen duel is lost now: search again");
mkdirSync(`${OUT}/dumps`, { recursive: true });
writeFileSync(`${OUT}/dumps/duel.json`, JSON.stringify(round));
writeFileSync(`${OUT}/dumps/duel-from.json`, String(from));
console.log(
  `${round.length} snapshots from tick ${from}, ${arena.arenaId}, ${JSON.stringify(arena.scores)}`,
);
