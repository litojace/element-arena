import { writeFileSync } from "node:fs";
import { RULES } from "../../packages/shared/src/index";
import { BossStage } from "./boss-stage";
import { put } from "./stage";
// Four raiders, all casting, as each signature lands: the heaviest moment.
const OUT = "/tmp/claude-0/s/503295132965/scratchpad/scenes/";
for (const [boss, kind, name] of [
  ["grumblecrag", "slam", "crag-party"],
  ["tidewyrm", "dive", "tide-party"],
] as const) {
  const stage = new BossStage(boss, 1, undefined, [], ["cindrake", "tidefin"]);
  const { arena, me, mate } = stage;
  const [p3, p4] = stage.others;
  const all = [me, mate, p3, p4];
  if (boss === "grumblecrag") {
    stage.hold();
    stage.wound(0.3);
    stage.wait(3);
    arena.raid.warnings = [];
  }
  const full = all.map((p) => RULES.maxHp ?? p.hp);
  let n = 0;
  const spots = [[-310, 120], [300, 110], [-300, -110], [310, -120]];
  stage.hold();
  all.forEach((p, i) => { put(p, stage.by(spots[i][0], spots[i][1])); stage.held.set(p, p.hp || full[i]); });
  stage.scene(kind, "Party", () => {
    const cast = () => {
      n++;
      all.forEach((p, i) => {
        if (kind === "slam") put(p, stage.by(spots[i][0], spots[i][1]));
        p.ult = RULES.ultMax;
        const slot = [3, 0, 1, 2][Math.floor((n + i * 5) / 12) % 4];
        stage.presses.set(p, { aim: stage.boss, basic: n % 3 === 0, skill: slot } as never);
      });
    };
    stage.attack(kind, cast);
    for (let i = 0; i < 50; i++) { cast(); stage.tick(); }
  });
  console.log(name, stage.snaps.length, arena.players.map((p: any) => [p.id, p.character, p.ult]));
  writeFileSync(OUT + name + ".json", JSON.stringify(stage.made()));
}
