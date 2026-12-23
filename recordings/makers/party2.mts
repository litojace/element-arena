// Four raiders, all casting, through ordinary attacks: party2.mts writes one recording per boss.
import { writeFileSync } from "node:fs";
import { RULES } from "./wt-sounds/packages/shared/src/index";
import { BossStage } from "./wt-sounds/scripts/game-sfx/boss-stage";
import { put, seeded } from "./wt-sounds/scripts/game-sfx/stage";
const OUT = "/tmp/claude-0/s/503295132965/scratchpad/scenes/";
const PLAN = [
  ["grumblecrag", undefined, "crag-crowd", ["volley", "debris", "eruption", "share"]],
  ["grumblecrag", "ascendant", "asc-crag-crowd", ["avalanche", "twin-slam"]],
  ["tidewyrm", undefined, "tide-crowd", ["bubbles", "hightide", "undertow"]],
  ["tidewyrm", "ascendant", "asc-tide-crowd", ["breaker", "geyser"]],
] as const;
const spots = [[-310, 120], [300, 110], [-300, -110], [310, -120]];
for (const [boss, variant, name, kinds] of PLAN) {
  const made: any = seeded((() => {
    const s: any = new BossStage(boss as never, 3, variant as never, [], ["cindrake", "tidefin"]);
    const all = [s.me, s.mate, ...s.others];
    const full = all.map((p: any) => p.hp);
    let n = 0;
    for (const kind of kinds) {
      s.hold();
      all.forEach((p: any, i: number) => { put(p, s.by(spots[i][0], spots[i][1])); s.held.set(p, full[i]); });
      const cast = () => {
        n++;
        all.forEach((p: any, i: number) => {
          put(p, s.by(spots[i][0], spots[i][1]));
          p.ult = RULES.ultMax;
          s.presses.set(p, { aim: s.boss, basic: n % 3 === 0, skill: [3, 0, 1, 2][Math.floor((n + i * 5) / 12) % 4] });
        });
      };
      s.scene(kind, kind, () => { s.attack(kind, cast); for (let i = 0; i < 70; i++) { cast(); s.tick(); } });
      s.wait(1.5);
    }
    return s.made();
  }) as never);
  console.log(name, made.snaps.length, made.skills.map((k: any) => [k.id, Math.round(k.from * 30), Math.round(k.to * 30)]).join(" | "), made.snaps.at(-1).raid.result);
  writeFileSync(OUT + name + ".json", JSON.stringify(made));
}
