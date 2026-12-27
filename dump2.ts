// find: bath-dump.ts find <from> <to>  -> per seed, round-1 baths of Sunbara (tick, inside share, hp share)
// dump: bath-dump.ts dump <seed> <foe> <startTick> <seconds> <out.json>
import { writeFileSync } from "node:fs";
import { RULES, packSnapshot, FIGHTER_IDS, fullHealthOf } from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import { BotBrain } from "../../apps/server/src/bot.ts";
const FOES = ["voltkit","halcyra","lumoth","mystowl","duskveil","mossloth","glacelle"];
function make(seed: number, foe: string) {
  const a = new Arena(`BATH${seed}`, "duel");
  a.rotateArenas = true; a.serial = 100_000;
  a.add("me","me","sunbara"); a.add("p2","p2",foe as never);
  a.bots.set("me", new BotBrain("me","hard",seed*31)); a.bots.set("p2", new BotBrain("p2","hard",seed*31+7));
  a.start(); a.acknowledgeInstructions("me");
  return a;
}
const [cmd, ...r] = process.argv.slice(2);
if (cmd === "find") {
  for (let s = +r[0]; s < +r[1]; s++) {
    const foe = FOES[s % FOES.length]; const a = make(s, foe); const me = a.players[0];
    const baths: any[] = []; let cur: any; let sig = 0;
    for (let t = 0; t < 30*200; t++) {
      a.tick();
      if (a.phase === "intermission" || a.phase === "finished") { baths.push({ end: t, won: me.hp > 0 }); break; }
      const z = a.zones.find((z) => z.ability.heal && z.owner === "me");
      if (!z) { cur = undefined; }
      else {
        if (!cur || cur.id !== z.id) { cur = { id: z.id, t, hp: +(me.hp/fullHealthOf(me,"duel",2)).toFixed(2), n: 0, in: 0, sig: Math.round(me.x*7+me.y*13+a.players[1].x*3+a.players[1].y) }; baths.push(cur); }
        cur.n++; if (Math.hypot(me.x-z.x, me.y-z.y) < z.radius + RULES.radius) cur.in++;
      }
    }
    console.log(JSON.stringify({ s, foe, court: a.arenaId, baths }));
  }
} else {
  const [seed, foe, start, secs, out] = r; const a = make(+seed, foe); const snaps: unknown[] = []; const br: any = a.bots.get("me"); const know = (v: number) => { br.profile = { ...br.profile, healingZones: v }; }; know(0); const castAt = +process.env.CAST!;
  for (let t = 0; t < +start + +secs*30; t++) { a.tick(); if (t === castAt && process.env.KNOW === '1') know(1); if (t >= +start) snaps.push(JSON.parse(JSON.stringify(packSnapshot(a.snapshot())))); }
  writeFileSync(out, JSON.stringify({ match: { seed: +seed, match: 0, mode: "duel", picks: ["sunbara", foe], arena: a.arenaId, rounds: [] }, partial: true, before: 0, tick: 30, snaps }));
  console.log(foe, a.arenaId, snaps.length);
}
