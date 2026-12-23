import { writeFileSync } from "node:fs";
import { BossStage } from "./boss-stage";
import { put } from "./stage";
// Four raiders inside each of Lumiwick's marks: can everyone be seen?
const OUT = "/tmp/claude-0/s/503295132965/scratchpad/scenes/";
const crowd = (variant?: "ascendant") => {
  const stage = new BossStage("emberwing", 3, variant, [], ["cindrake", "tidefin"]);
  const { me, mate } = stage;
  return { stage, all: [me, mate, ...stage.others] };
};
const ring = (at: { x: number; y: number }, r: number, i: number) => ({
  x: at.x + Math.cos(i * 1.571 + 0.6) * r,
  y: at.y + Math.sin(i * 1.571 + 0.6) * r,
});
{
  const { stage, all } = crowd();
  const { arena } = stage;
  for (const kind of ["heat-mark", "scorched-earth", "dive-bomb", "wing-gust"] as const) {
    const gather = () => {
      const w = arena.raid.warnings[0];
      if (!w) return;
      const lane = kind === "dive-bomb" || kind === "wing-gust";
      all.forEach((p, i) => {
        stage.held.set(p, p.hp);
        if (kind === "heat-mark") put(p, i ? ring(all[0], 70, i) : p);
        else if (lane) {
          const a = Math.atan2(w.ty - w.y, w.tx - w.x), d = 150 + i * 70, o = i % 2 ? 24 : -24;
          put(p, { x: w.x + Math.cos(a) * d - Math.sin(a) * o, y: w.y + Math.sin(a) * d + Math.cos(a) * o });
        } else put(p, ring(w, 100, i));
      });
    };
    stage.blow(kind, kind, { meanwhile: gather, after: () => stage.wait(1.2) });
    Object.assign(arena.raid, { emberPatches: [], emberTrails: [], flameRings: [] });
  }
  writeFileSync(OUT + "lumi-crowd.json", JSON.stringify(stage.made()));
  console.log("lumi-crowd", stage.snaps.length);
}
{
  const { stage, all } = crowd("ascendant");
  const { arena } = stage;
  arena.takeoff();
  stage.blow("snuff-gale", "Snuffing Gale", {
    meanwhile: () => {
      const w = arena.raid.warnings.find((x: any) => x.kind === "snuff-gale");
      if (!w) return;
      const a = Math.atan2(w.ty - w.y, w.tx - w.x);
      all.forEach((p, i) => {
        const d = 140 + i * 90, o = i % 2 ? 30 : -30;
        stage.held.set(p, p.hp);
        put(p, { x: w.x + Math.cos(a) * d - Math.sin(a) * o, y: w.y + Math.sin(a) * d + Math.cos(a) * o });
      });
    },
    after: () => stage.wait(1.2),
  });
  writeFileSync(OUT + "asc-lumi-crowd.json", JSON.stringify(stage.made()));
  console.log("asc-lumi-crowd", stage.snaps.length);
}
