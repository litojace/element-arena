import { createStoryKeeperDemo } from "../tests/visual/harness/story-keeper-demo.ts";
import { BotBrain } from "../apps/server/src/bot.ts";
(globalThis as any).window = {};
const d = createStoryKeeperDemo(0, "c2-t8"); const a: any = d.arena;
a.bots.set("me", new BotBrain("me", "normal", 1));
d.hold();
for (let t = 0; t < 30 * 40 && a.phase === "playing"; t++) {
  a.tick(1 / 30);
  if (t % 13 === 0) { const k = a.raid.story.rescue?.king;
    console.log(a.time.toFixed(1), a.raid.story.tries, a.raid.submerged ? "sub" : "up ", k ? `king ${Math.round(k.x)},${Math.round(k.y)} ${JSON.stringify(k.pips)}` : "", "pr", a.raid.prisons.map((q: any) => q.playerId.slice(-9, -8) + q.hits).join(","), "b", a.raid.bubbles.length, "w", a.raid.warnings.map((w: any) => w.kind).join(), a.heroes().map((p: any) => `${p.character}:${Math.round(p.x)},${Math.round(p.y)} hp${Math.round(p.hp)} in${p.lastInput.dx.toFixed(1)},${p.lastInput.dy.toFixed(1)} b${p.lastInput.basic?1:0} st${p.statuses.map((s:any)=>s.kind??s.type??JSON.stringify(s)).join("+")} r${a.raid.rooted?.[p.id]?.toFixed(1)}${p.lastInput.basic ? "*" : ""}`).join(" | "), "boss", Math.round(a.boss().x), Math.round(a.boss().y)); }
}
