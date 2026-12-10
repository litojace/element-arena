// h2h.ts <level> <games/pair> <shard> <shards> : bot with disengage vs same bot without (each side half the games)
import { FIGHTER_IDS } from "/tmp/claude-0/s/532987454544/scratchpad/wt-v5/packages/shared/src/index.ts";
import { Arena } from "/tmp/claude-0/s/532987454544/scratchpad/wt-v5/apps/server/src/simulation.ts";
import { BALANCE_PROFILES, BotBrain, EXPERT_FLAGS } from "/tmp/claude-0/s/532987454544/scratchpad/wt-v5/apps/server/src/bot.ts";
const [level, games, shard, shards] = [process.argv[2] as any, +process.argv[3], +process.argv[4], +process.argv[5]];
BALANCE_PROFILES.expert.expert!.lookAhead = false;
const ids = [...FIGHTER_IDS]; let k = 0, newWins = 0, n = 0;
for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++, k++) {
  if (k % shards !== shard) continue;
  for (let g = 0; g < games; g++) {
    const [a, b] = g % 2 ? [ids[j], ids[i]] : [ids[i], ids[j]];
    const seed = 7000 + k * 97 + g;
    const arena = new Arena(`h2h${seed}`); arena.rotateArenas = true;
    arena.add("A", "A", a as never); arena.add("B", "B", b as never);
    const A = new BotBrain("A", level, seed), B = new BotBrain("B", level, seed * 7 + 3);
    // the new bot plays A in even pairs of games, B in odd ones (by g>>1)
    const newIsA = ((g >> 1) % 2) === 0;
    const old = newIsA ? B : A; old.profile = { ...old.profile, disengage: false };
    arena.bots.set("A", A); arena.bots.set("B", B);
    arena.start(); arena.acknowledgeInstructions("A");
    for (let t = 0; t < 30 * 60 * 12 && arena.phase !== "finished"; t++) arena.tick();
    if (arena.phase !== "finished") continue;
    n++; if ((arena.winner === "A") === newIsA) newWins++;
  }
}
console.log(JSON.stringify({ n, newWins }));
