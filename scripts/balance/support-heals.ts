/**
 * Where a support's healing goes in 2v2 bot matches: Sunbara and a random
 * teammate against two random champions, and for each healing skill the
 * health a match it gave Sunbara itself and its teammate. Written for the
 * Sunbara rework (30 Nov 2026): a zone at its feet healed mostly itself.
 *
 *   npx tsx scripts/balance/support-heals.ts <matches> <expert|hard|normal|easy>
 *
 * Measure main the same way (a worktree of origin/main) to compare.
 */
import {
  CHARACTERS,
  FIGHTER_IDS,
  type CharacterId,
} from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import { BotBrain, type BotLevel } from "../../apps/server/src/bot.ts";

const matches = +(process.argv[2] ?? 40);
const level = (process.argv[3] ?? "expert") as BotLevel;
const SUPPORT: CharacterId = "sunbara";
const healing = new Set(
  CHARACTERS[SUPPORT].skills.filter((a) => a.heal || a.drain).map((a) => a.id),
);
let seed = 77;
const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const total: Record<string, number> = {};
let wins = 0,
  seconds = 0;
for (let m = 0; m < matches; m++) {
  const pool = FIGHTER_IDS.filter((id) => id !== SUPPORT);
  const pick: CharacterId[] = [SUPPORT];
  for (let i = 0; i < 3; i++)
    pick.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  // Join order alternates teams: P0 (the support) and P2 blue, P1 and P3 red.
  const arena = new Arena(`heals-${m}`, "teams");
  pick.forEach((c, i) => {
    arena.add(`P${i}`, `P${i}`, c);
    arena.bots.set(`P${i}`, new BotBrain(`P${i}`, level, 500 + m * 7 + i));
  });
  const event = arena.event.bind(arena);
  arena.event = (kind, p, color, value, owner, abilityId) => {
    // A heal event's owner is the fighter healed.
    if (kind === "heal" && value && abilityId && healing.has(abilityId)) {
      const who = owner === "P0" ? "itself" : owner === "P2" ? "ally" : "";
      if (who)
        total[`${abilityId} → ${who}`] =
          (total[`${abilityId} → ${who}`] ?? 0) + value;
    }
    return event(kind, p, color, value, owner, abilityId);
  };
  arena.start();
  arena.acknowledgeInstructions("P0");
  let t = 0;
  for (; t < 30 * 60 * 12 && arena.phase !== "finished"; t++) arena.tick();
  seconds += t / 30;
  if (arena.winnerTeam === arena.teamOf(arena.players[0])) wins++;
}
console.log(
  `${level}: ${matches} matches, ${SUPPORT}'s team won ${((100 * wins) / matches).toFixed(1)}%, ${(seconds / matches).toFixed(0)} s a match`,
);
for (const [k, v] of Object.entries(total).sort())
  console.log(`  ${k.padEnd(24)} ${(v / matches).toFixed(1)} HP a match`);
