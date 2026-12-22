import { FIGHTER_IDS } from "../packages/shared/src/index.ts";
import { STORY_CHAPTERS } from "../packages/shared/src/story/catalog.ts";
import { storyRoomPlan } from "../packages/shared/src/story/room-plan.ts";
import { BotBrain } from "../apps/server/src/bot.ts";
import { createStoryRoom, seatStory } from "../apps/server/src/story/story-room.ts";
const chapter = STORY_CHAPTERS.find((c) => c.id === "c2")!, stage = chapter.stages.find((s) => s.id === "c2-t8")!;
for (const encore of [false, true]) for (const level of ["easy", "human"]) for (const still of [true, false]) {
  let sealed = 0, out = 0, ko = 0, end = 0; const secs: number[] = [];
  for (const champion of FIGHTER_IDS) for (let g = 0; g < 2; g++) {
    const seed = 300 + g * 131, plan = storyRoomPlan(stage, encore, seed, champion), a: any = createStoryRoom("s" + seed, plan); a.add("P", "P", champion);
    seatStory(a, { accountId: "b", playerId: "P", chapter, stage, plan } as any, seed); a.bots.set("P", new BotBrain("P", level as any, seed)); a.start(); a.acknowledgeInstructions("P");
    const p = a.players.find((x: any) => x.id === "P"); let since = -1;
    for (let t = 0; t < 30 * 480 && a.phase !== "finished"; t++) {
      a.tick(1 / 30); const q = a.raid.prisons?.find((x: any) => x.playerId === "P");
      if (q && still) q.presses = 0;
      if (q && since < 0) { since = a.time; sealed++; }
      if (!q && since >= 0) { if (p.hp <= 0) ko++; else { out++; secs.push(a.time - since); } since = -1; }
    }
    if (since >= 0) end++;
  }
  secs.sort((x, y) => x - y);
  console.log(encore ? "encore" : "trail", level, still ? "holds still" : "keeps pressing", "sealed", sealed, "out", out, "knocked out", ko, "ended", end, "median s", secs[secs.length >> 1]?.toFixed(1), "p95", secs[Math.floor(secs.length * 0.95)]?.toFixed(1));
}
