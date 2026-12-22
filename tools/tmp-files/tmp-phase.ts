import { storyStage } from "../packages/shared/src/story/catalog.ts";
import { storyRoomPlan } from "../packages/shared/src/story/room-plan.ts";
import { createStoryRoom, seatStory } from "../apps/server/src/story/story-room.ts";
import { BotBrain } from "../apps/server/src/bot.ts";
import { FIGHTER_IDS } from "../packages/shared/src/index.ts";
const encore = process.argv[3] === "encore", level = (process.argv[2] ?? "normal") as any, games = +(process.argv[4] ?? 8);
const { chapter, stage } = storyStage("c2-t8")!;
for (let g = 0; g < games; g++) {
  const pick = FIGHTER_IDS[(g * 5) % FIGHTER_IDS.length];
  const plan = storyRoomPlan(stage, encore, 9000 + g, pick);
  const a: any = createStoryRoom("R" + g, plan);
  const me = a.add("me", "Ana", pick);
  seatStory(a, { accountId: "a", playerId: "me", chapter, stage, plan }, 9000 + g);
  a.start(); a.acknowledgeInstructions("me");
  a.bots.set("me", new BotBrain("me", level, g + 1));
  let last = "", hold = 0; const seen: Record<string, number> = {}, lines: string[] = []; const phases = [0, 0, 0, 0];
  let lastPhase = 0;
  for (let t = 0; t < 30 * 600 && a.phase !== "finished"; t++) {
    a.tick(1 / 30);
    const r = a.raid;
    if (a.phase === "playing") phases[r.story?.holding ? 3 : r.phase - 1] += 1 / 30;
    if (r.message !== last) { last = r.message; if (/^(Tidefin|Glacelle): |tide went|Tidelotl lets/.test(last)) lines.push(`${Math.round(a.time)}s ${last}`); }
  }
  console.log(g, pick, a.raid.result, "s/phase", phases.map((x) => Math.round(x)).join("/"), "strands", a.raid.strands, "mine", a.raid.contributions?.me?.pillars, "sealed", a.sealed.join(","), "tries", a.raid.story?.tries, "downs", a.raid.downs);
  if (g < 2) console.log(lines.join("\n"));
}
