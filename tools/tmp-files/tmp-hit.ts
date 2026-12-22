import { FIGHTER_IDS } from "../packages/shared/src/index.ts";
import { STORY_CHAPTERS } from "../packages/shared/src/story/catalog.ts";
import { storyRoomPlan } from "../packages/shared/src/story/room-plan.ts";
import { BotBrain } from "../apps/server/src/bot.ts";
import { createStoryRoom, seatStory } from "../apps/server/src/story/story-room.ts";
const chapter = STORY_CHAPTERS.find((c) => c.id === "c2")!, stage = chapter.stages.find((s) => s.id === "c2-t8")!;
const all: number[] = []; const BIG = 1e6, encore = process.argv[2] !== "trail";
const worst: any = {}, tide: any = {}, warn: any = {}; const knock: any = {}; let games = 0, hits = 0, ends: any = {};
const bots = (process.argv[3] ?? "easy,human").split(",");
for (const level of bots) for (const idle of [false]) for (const champion of FIGHTER_IDS) for (let g = 0; g < 2; g++) {
  const seed = 500 + g * 131, plan = storyRoomPlan(stage, encore, seed, champion);
  const a: any = createStoryRoom("h" + seed, plan); a.add("P", "P", champion);
  seatStory(a, { accountId: "b", playerId: "P", chapter, stage, plan } as any, seed);
  if (!idle) a.bots.set("P", new BotBrain("P", level as any, seed)); a.start(); a.acknowledgeInstructions("P");
  const p = a.players.find((x: any) => x.id === "P"); const full = p.hp; games++;
  let flood = 0, wet = 0, last = 0;
  const old = a.damage.bind(a);
  a.damage = (t: any, amount: number, owner: string, ab: any) => {
    if (t !== p || !a.players.find((x: any) => x.id === owner)?.raidBoss) return old(t, amount, owner, ab);
    const move = a.hitBy ?? ab?.id ?? "?";
    if (amount >= 900) { const k = (knock[`${move} ${idle ? "idle" : "easy bot"}`] ??= {n:0, who: new Set()}); k.n++; k.who.add(champion); return; }
    t.hp = BIG; old(t, amount, owner, ab); const d = BIG - t.hp; t.hp = full; hits++;
    if (move === "hightide") { wet += d; return; }
    const w = (worst[move] ??= {}); const c = (w[champion] ??= { d: 0, full }); if (d > c.d) Object.assign(c, { d, enrage: a.raid.enrage ?? 0 });
  };
  for (let t = 0; t < 30 * 480 && a.phase !== "finished"; t++) {
    p.hp = full; a.tick(1 / 30);
    for (const w of a.raid.warnings ?? []) { const at = w.at ?? w.until ?? w.resolveAt, s = w.startedAt ?? w.createdAt; if (at && s !== undefined) { const v = warn[w.kind] ??= [9, 0]; v[0] = Math.min(v[0], at - s); v[1] = Math.max(v[1], at - s); } }
    const until = a.raid.floodUntil ?? 0, f = until > a.time; if (flood && (!f || until !== last)) { const c = tide[champion] ??= { d: 0, full }; all.push(wet / full); if (wet > c.d) Object.assign(c, { d: wet, idle: level, enrage: a.raid.enrage ?? 0 }); wet = 0; } flood = f ? 1 : 0; last = until;
  }
  const e = `${level} ${a.raid.result ?? a.phase}`; ends[e] = (ends[e] ?? 0) + 1;
}
console.log("games", games, "boss hits on the player", hits, ends);
for (const [m, w] of Object.entries<any>(worst)) { const r = Object.entries<any>(w).sort((x, y) => y[1].d / y[1].full - x[1].d / x[1].full); const [c, v] = r[0]; console.log(m.padEnd(12), "max", v.d.toFixed(1), (100 * v.d / v.full).toFixed(0) + "%", c, "of", v.full, "rage", v.enrage, "| champions", r.length); }
const r = Object.entries<any>(tide).sort((x, y) => y[1].d / y[1].full - x[1].d / x[1].full).slice(0, 4); console.log("whole high tide:", r.map(([c, v]) => `${c} ${v.d.toFixed(0)}/${v.full} ${(100 * v.d / v.full).toFixed(0)}% ${v.idle} rage ${v.enrage}`).join("; "));
console.log("full-health knockouts", Object.entries<any>(knock).map(([k, v]) => `${k}: ${v.n} (${v.who.size} champions)`)); all.sort((x, y) => x - y); console.log("tides", all.length, "median", (100 * all[all.length >> 1]).toFixed(0) + "%", "p95", (100 * all[Math.floor(all.length * 0.95)]).toFixed(0) + "%", "over 100%:", all.filter((x) => x >= 1).length);
