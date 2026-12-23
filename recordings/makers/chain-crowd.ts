import { writeFileSync } from "node:fs";
import { BossStage } from "./boss-stage";
import { put } from "./stage";
// Chain Lightning with four raiders: three near enough to each other, one not.
const OUT = "/tmp/claude-0/s/503295132965/scratchpad/scenes/";
const stage = new BossStage("storm-twins", 1, undefined, [], ["cindrake", "tidefin"]);
const { me, mate, arena } = stage;
// Voltkit grounds it (the game's own rule), so that one is the one too far off.
const grounds = (p: any) => Number(p.character === "voltkit");
const all = [me, mate, ...stage.others];
const from = [[0, 0], [-150, 50], [-290, -40], [215, 95]];
stage.blow("chain-lightning", "Chain Lightning", {
  meanwhile: () => {
    const w = arena.raid.warnings.find((x: any) => x.kind === "chain-lightning");
    if (!w) return;
    // The one it is aimed at first, wherever that is.
    const order = [...all].sort((a, b) => Number(b.id === w.targetId) - Number(a.id === w.targetId) || grounds(a) - grounds(b));
    order.forEach((p, i) => {
      stage.held.set(p, p.hp);
      put(p, { x: w.tx + from[i][0], y: w.ty + from[i][1] });
    });
  },
  after: () => { console.log(JSON.stringify(arena.raid.stormChain)); stage.wait(1.2); },
});
writeFileSync(OUT + "chain-crowd.json", JSON.stringify(stage.made()));
console.log(stage.snaps.length);
