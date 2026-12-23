// What the heaviest frame of each attack is made of: every picture on it by
// name, and its glow and smoke, in screens. For making an attack lighter. The
// fight is the budget test's (tests/visual/boss-effect-budget.spec.ts).
//   VISUAL_PORT=4296 npx tsx scripts/boss-skills/heaviest.ts <boss id> <skills|all> [level]
import type { RaidBossId } from "@arena/shared";
import { bossFight } from "../../tests/visual/boss-attack-fights";
import { FPS, RaidPlayer, type FrameCost, type Level } from "./raid-player";

const [boss, asked = "all", level = "low"] = process.argv.slice(2);
const recording = bossFight(boss as RaidBossId, {
    variant: "ascendant",
    size: 4,
    chapter: 3,
  }),
  { skills } = recording,
  wanted = (id: string) => asked === "all" || asked.split(",").includes(id);
const cover = (f: FrameCost) => f.glow + f.smoke + f.pictures;

await RaidPlayer.open(
  recording,
  level as Level,
  { width: 844, height: 390, scale: 1 },
  true,
  true,
  async (raid) => {
    for (const { id, from, to } of skills) {
      let worst = { cost: 0, line: "" };
      for (let f = Math.round(from * FPS); f < Math.round(to * FPS); f++) {
        // The ones not asked for are played too: jumping in, everything of
        // theirs that is still about would come up again and count.
        const cost = await raid.step(f);
        if (!wanted(id)) continue;
        if (cover(cost) <= worst.cost) continue;
        const parts = (await raid.parts())
          .map(([name, size]) => `${name} ${size.toFixed(3)}`)
          .join(", ");
        worst = {
          cost: cover(cost),
          line: `${cover(cost).toFixed(3)} at ${(f / FPS - from).toFixed(2)} s: glow ${cost.glow.toFixed(3)} (warnings ${cost.essential.toFixed(3)}), smoke ${cost.smoke.toFixed(3)}, pictures ${cost.pictures.toFixed(3)}: ${parts}`,
        };
      }
      if (wanted(id)) console.log(`${id} ${worst.line}`);
    }
  },
);
