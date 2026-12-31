/**
 * Plays each bot fight (bot-fight.ts) with several seeds and records the
 * moment two Cindrakes hit side by side in the thickest crowd:
 *   npx tsx scripts/basic-attacks/record.ts <out folder> [seeds] [fight]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  CHARACTERS,
  RULES,
  packSnapshot,
} from "../../packages/shared/src/index";
import { Arena } from "../../apps/server/src/simulation";
import { BotBrain } from "../../apps/server/src/bot";
import { FIGHTS, type BotFight, type Recording } from "./bot-fight";

const [out = "basic-attacks", seeds = "10", only] = process.argv.slice(2),
  /** Seconds of a fight looked through, and kept before and after. */
  LONG = 45,
  BEFORE = 4,
  AFTER = 3,
  /** Attacks this close in time are one crowd's (ticks). */
  TOGETHER = 12,
  /** Fighters this close to the player are in the crowd (world px). */
  CROWD = 300;
const BASICS = new Set(Object.values(CHARACTERS).map((c) => c.basic.id));

interface Cast {
  tick: number;
  owner: string;
  id: string;
  crowd: number;
}
function play(fight: BotFight, seed: number) {
  const a: any = new Arena(`BASIC${seed}`, fight.mode);
  a.arenaId = fight.court;
  a.serial = 100_000;
  fight.picks.forEach((champion, i) => {
    const id = i ? `p${i + 1}` : "me";
    a.add(id, i ? `Player ${i + 1}` : "You", champion);
    a.bots.set(id, new BotBrain(id, "hard", seed * 1000 + i));
  });
  a.start();
  a.acknowledgeInstructions("me");
  const snaps: unknown[] = [],
    casts: Cast[] = [];
  let heard = 0;
  for (let tick = 0; tick < LONG * RULES.tick; tick++) {
    a.tick();
    const snap = a.snapshot();
    snaps.push(structuredClone(packSnapshot(snap)));
    const me = a.players[0],
      near = a.players.filter(
        (p: any) => p.hp > 0 && Math.hypot(p.x - me.x, p.y - me.y) < CROWD,
      );
    for (const e of snap.events) {
      if (e.id <= heard) continue;
      heard = e.id;
      if (
        a.phase === "playing" &&
        me.hp > 0 &&
        e.kind === "cast" &&
        BASICS.has(e.abilityId) &&
        near.some((p: any) => p.id === e.owner)
      )
        casts.push({
          tick,
          owner: e.owner,
          id: e.abilityId,
          crowd: near.length,
        });
    }
  }
  return { snaps, casts };
}

mkdirSync(out, { recursive: true });
for (const fight of FIGHTS.filter((f) => !only || f.name === only)) {
  let best: (Recording & { score: number }) | undefined;
  for (let seed = 1; seed <= Number(seeds); seed++) {
    const { snaps, casts } = play(fight, seed);
    for (const { tick, crowd } of casts) {
      const together = casts.filter(
          (c) => c.tick >= tick && c.tick < tick + TOGETHER,
        ),
        snappers = new Set(
          together.filter((c) => c.id === "cinder-snap").map((c) => c.owner),
        ).size,
        score = snappers * 4 + crowd * 2 + together.length;
      if (snappers < 2 || tick < BEFORE * RULES.tick) continue;
      if (best && best.score >= score) continue;
      const from = tick - BEFORE * RULES.tick;
      best = {
        fight,
        seed,
        score,
        at: tick - from,
        snaps: snaps.slice(from, tick + AFTER * RULES.tick),
      };
      console.log(fight.name, { seed, tick, crowd, casts: together.length });
    }
  }
  if (!best)
    throw new Error(
      `record: two Cindrakes never hit together in ${fight.name}`,
    );
  writeFileSync(join(out, `${fight.name}.json`), JSON.stringify(best));
}
