import { RULES, fullHealthOf } from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import { BotBrain } from "../../apps/server/src/bot.ts";
const FOES = ["voltkit","halcyra","lumoth","mystowl","duskveil","mossloth","glacelle"];
const [a0, b0] = process.argv.slice(2);
for (let s = +a0; s < +b0; s++) {
  const foe = FOES[s % 7]; const a = new Arena(`BATH${s}`, "duel");
  a.rotateArenas = true; a.serial = 100_000;
  a.add("me","me","sunbara"); a.add("p2","p2",foe as never);
  a.bots.set("me", new BotBrain("me","hard",s*31)); a.bots.set("p2", new BotBrain("p2","hard",s*31+7));
  a.start(); a.acknowledgeInstructions("me");
  const me = a.players[0], full = fullHealthOf(me,"duel",2); let c: any, last = me.hp;
  for (let t = 0; t < 30*120; t++) {
    a.tick(); if (a.phase === "intermission" || a.phase === "finished") break;
    const z = a.zones.find((z) => z.ability.heal && z.owner === "me");
    if (!c && z && me.hp/full < 0.65) c = { s, foe, court: a.arenaId, t, hp: +(me.hp/full).toFixed(2), sig: Math.round(me.x*7+me.y*13+a.players[1].x*3+a.players[1].y), id: z.id, n: 0, in: 0, orb: 0, healed: 0 };
    if (c) { if (t > c.t + 210) break;
      if (me.hp > last + 20) c.orb++; else if (me.hp > last) c.healed += me.hp - last;
      if (z?.id === c.id) { c.n++; if (Math.hypot(me.x-z!.x,me.y-z!.y) < z!.radius+RULES.radius) c.in++; c.end = +(me.hp/full).toFixed(2);} 
      c.after = +(me.hp/full).toFixed(2); }
    last = me.hp;
  }
  if (c) console.log(JSON.stringify(c));
}
