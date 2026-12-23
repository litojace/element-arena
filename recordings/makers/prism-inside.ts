import { writeFileSync } from "node:fs";
import { BossStage } from "./boss-stage";
import { put } from "./stage";
// Prismell's things in the air over four raiders, all standing inside: Halo
// Crush's hanging gems (and one who steps out by the gap), the Eclipse's moon.
const OUT = "/tmp/claude-0/s/503295132965/scratchpad/scenes/";
const PLAN = [
  ["halo-crush", undefined, "halo-inside"],
  ["eclipse", "ascendant", "moon-inside"],
] as const;
/** Where each stands, in parts of the circle's radius. */
const places = [[0, 0.1], [-0.55, -0.35], [0.5, -0.45], [0.1, 0.62]];
for (const [kind, variant, name] of PLAN) {
  const stage: any = new BossStage("prismatail" as never, 3, variant as never, [], ["cindrake", "tidefin"]);
  const { me, mate, arena } = stage;
  const all = [me, mate, ...stage.others];
  let seen: any;
  stage.blow(kind, name, {
    place: () => { arena.relayAt = Infinity; arena.raid.lightLinks = []; },
    meanwhile: () => {
      const w = arena.raid.warnings.find((x: any) => x.kind === kind);
      if (!w) return;
      if (!seen) console.log(kind, JSON.stringify(w));
      seen ??= { x: w.x, y: w.y, r: w.radius };
      all.forEach((p: any, i: number) => {
        stage.held.set(p, p.hp);
        put(p, { x: seen.x + places[i][0] * seen.r, y: seen.y + places[i][1] * seen.r });
      });
    },
    after: () => stage.wait(1.6),
  });
  writeFileSync(OUT + name + ".json", JSON.stringify(stage.made()));
  console.log(name, stage.snaps.length, stage.made().skills.map((k: any) => [k.id, k.from, k.to]).join());
}
