/**
 * What each raider does in a raid their party won: their share of the damage,
 * their revives and the boss's chores. It backs the "took part" rule of a win
 * with a friend (packages/shared/src/party-wins.ts): every raider who plays
 * should pass it, and one who stands idle should not.
 *
 *   npx tsx scripts/balance/raid-work.ts [runs=20] [bosses=all] [sizes=2,4]
 *
 * Each cell runs twice: everyone plays (a human-like bot), then the last
 * raider stands still. Those who play are counted in wins; the idle one in
 * every raid, won or lost, since a party carrying one rarely wins.
 */
import {
  FIGHTER_IDS,
  type CharacterId,
} from "../../packages/shared/src/index.ts";
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../packages/shared/src/raid.ts";
import { createRaidArena } from "../../apps/server/src/raid-bosses.ts";

const [runsArg = "20", bossArg = "all", sizeArg = "2,4"] =
  process.argv.slice(2);
const bosses = (
  bossArg === "all" ? Object.keys(RAID_BOSSES) : bossArg.split(",")
) as RaidBossId[];

type Row = { share: number; revives: number; pillars: number };

/** One raid: how it ended, and each raider's work in the party's order. */
function play(
  boss: RaidBossId,
  size: number,
  idle: boolean,
): { won: boolean; rows: Row[] } {
  const team: CharacterId[] = [];
  while (team.length < size) {
    const c = FIGHTER_IDS[Math.floor(Math.random() * FIGHTER_IDS.length)];
    if (!team.includes(c)) team.push(c);
  }
  const a = createRaidArena("WORK", boss);
  team.forEach((c, i) => a.add(`b${i}`, `Bot ${i}`, c));
  a.configure(3);
  a.start();
  const players = a.heroes().slice(0, idle ? size - 1 : size);
  for (const p of players) a.standIn(p.id, "human");
  a.phase = "playing";
  a.deadline = a.time + 600;
  for (let i = 0; i < 600 * 30 && a.phase === "playing"; i++) a.tick();
  const scores = Object.values(a.raid.contributions!);
  const party = scores.reduce((n, c) => n + c.damage, 0);
  return {
    won: a.raid.result === "victory",
    rows: scores.map((c) => ({
      share: (c.damage / party) * size,
      revives: c.revives,
      pillars: c.pillars,
    })),
  };
}

const spread = (list: number[]) => {
  const s = [...list].sort((x, y) => x - y);
  const at = (q: number) => s[Math.min(s.length - 1, Math.floor(q * s.length))];
  return s.length
    ? [0, 0.05, 0.5, 0.95].map((q) => at(q).toFixed(2)).join(" ") +
        ` max ${s[s.length - 1].toFixed(2)}`
    : "-";
};
console.log("min, 5%, median, 95%, max; share 1.00 = a fair share");
for (const boss of bosses)
  for (const size of sizeArg.split(",").map(Number))
    for (const idle of [false, true]) {
      const rows: Row[] = [];
      let wins = 0;
      for (let i = 0; i < Number(runsArg); i++) {
        const raid = play(boss, size, idle);
        if (raid.won) wins++;
        if (idle) rows.push(...raid.rows.slice(-1));
        else if (raid.won) rows.push(...raid.rows);
      }
      console.log(
        `${boss} x${size} ${idle ? "idle " : "plays"} wins ${wins}/${runsArg}` +
          ` | share ${spread(rows.map((r) => r.share))}` +
          ` | revives ${spread(rows.map((r) => r.revives))}` +
          ` | chores ${spread(rows.map((r) => r.pillars))}`,
      );
    }
