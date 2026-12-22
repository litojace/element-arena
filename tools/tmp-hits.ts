import { FIGHTER_IDS } from "../packages/shared/src/index.ts";
import { STORY_CHAPTERS } from "../packages/shared/src/story/catalog.ts";
import { storyRoomPlan } from "../packages/shared/src/story/room-plan.ts";
import { BotBrain } from "../apps/server/src/bot.ts";
import { createStoryRoom, seatStory } from "../apps/server/src/story/story-room.ts";
const chapter = STORY_CHAPTERS.find((c) => c.id === "c2")!, BIG = 1e6;
for (const id of ["c2-t1","c2-t2","c2-t3","c2-t4","c2-t5","c2-s1","c2-s2"]) {
  const stage = chapter.stages.find((s) => s.id === id)!; const top: any[] = []; let n = 0; let half: Record<string, number> = {}, multi = 0;
  for (const level of ["easy", "human"]) for (const champion of FIGHTER_IDS) for (let g = 0; g < 3; g++) {
    const seed = 700 + g * 131, plan = storyRoomPlan(stage, true, seed, champion), a: any = createStoryRoom("h" + seed, plan); a.add("P", "P", champion);
    seatStory(a, { accountId: "b", playerId: "P", chapter, stage, plan } as any, seed); a.bots.set("P", new BotBrain("P", level as any, seed)); a.start(); a.acknowledgeInstructions("P");
    const p = a.players.find((x: any) => x.id === "P"), full = p.maxHp ?? p.hp, old = a.damage.bind(a);
    let now = -1, sum = 0;
    a.damage = (t: any, amount: number, owner: string, ab: any, ...rest: any[]) => {
      if (t !== p || owner === "P" || p.hp <= 0) return old(t, amount, owner, ab, ...rest);
      const had = t.hp; t.hp = BIG; const r = old(t, amount, owner, ab, ...rest); const d = BIG - t.hp; n++;
      if (d > 0) top.push([d / full, d, full, champion, a.players.find((x: any) => x.id === owner)?.character, ab?.id ?? "?"]);
      if (a.time !== now) { now = a.time; sum = 0; } sum += d; multi = Math.max(multi, sum / full);
      // back to what it was, the hit's own knockout run by the game
      t.hp = had; if (d > 0) old(t, 0, owner, ab, ...rest); t.hp = had - d; if (t.hp <= 0) { t.hp = 1; old(t, 50, owner, ab, ...rest); }
      return r;
    };
    for (let t = 0; t < 30 * 300 && a.phase !== "finished"; t++) a.tick(1 / 30);
  }
  top.sort((x, y) => y[0] - x[0]); const [m] = top; console.log(id, "hits", n, "| hardest", (100 * m[0]).toFixed(0) + "%", m[1].toFixed(1), "of", m[2], m[3], "by", m[4], m[5], "| most in one tick", (100 * multi).toFixed(0) + "%");
}
