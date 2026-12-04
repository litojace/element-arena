/**
 * Plays one cast round again and saves what the client needs to draw it
 * (scripts/pvp-video/README.md): every tick's snapshot, from a little before
 * the round's first playing tick to a little after its end.
 *
 *   npx tsx scripts/pvp-video/dump.ts <cast.json> [rank] [out.json]
 *
 * rank 0 (default) is the best round in cast.json. It checks the replay
 * against the casting (the same knockouts at the same seconds): a match that
 * does not play the same twice stops here.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { RULES, packSnapshot } from "../../packages/shared/src/index.ts";
import type { RoundScore } from "./cast.ts";
import { promoArena } from "./match.ts";

const [file, rankArg, outArg] = process.argv.slice(2);
const rounds: RoundScore[] = JSON.parse(readFileSync(file, "utf8"));
rounds.sort((a, b) => b.score - a.score);
const r = rounds[+(rankArg ?? 0)];
const out = outArg ?? "pvp-video/round.json";
/** Ticks kept before the round (its countdown) and after it (the knockout). */
const BEFORE = RULES.tick * 2;
const AFTER = RULES.tick * 3;

const arena = promoArena(r.seed, r.match, r.picks, r.arena as never);
const snaps: unknown[] = [];
const kos: [number, number][] = [];
const gone = [false, false, false, false];
const end = r.endTick < 0 ? Infinity : r.endTick;
for (let t = 0; t <= end + AFTER && arena.phase !== "finished"; t++) {
  arena.tick();
  if (t >= r.startTick && t < end)
    arena.players.forEach((p, i) => {
      if ((p.out || p.hp <= 0) && !gone[i]) {
        gone[i] = true;
        kos.push([+((t - r.startTick) / RULES.tick).toFixed(2), i]);
      }
    });
  if (t >= r.startTick - BEFORE)
    snaps.push(JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))));
}
const same =
  kos.length === r.kos.length &&
  kos.every(
    ([s, i], k) => i === r.kos[k][1] && Math.abs(s - r.kos[k][0]) < 0.05,
  );
if (!same) {
  console.error("The replay is not the cast match:", {
    cast: r.kos,
    replay: kos,
  });
  process.exit(1);
}
writeFileSync(
  out,
  JSON.stringify({ round: r, before: BEFORE, tick: RULES.tick, snaps }),
);
console.log(
  `m${r.match} r${r.round} ${r.arena} ${r.picks.join(",")}: ${snaps.length} snapshots, replay matches the casting -> ${out}`,
);
