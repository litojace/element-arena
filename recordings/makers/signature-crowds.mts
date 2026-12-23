// Four raiders, all casting, through two signatures: Lumiwick's Flame Ring and Prismell's relay.
import { writeFileSync } from "node:fs";
import { RULES } from "./wt-sounds/packages/shared/src/index";
import { BossStage } from "./wt-sounds/scripts/game-sfx/boss-stage";
import { put, seeded } from "./wt-sounds/scripts/game-sfx/stage";
const OUT = "/tmp/claude-0/s/503295132965/scratchpad/scenes/";
const SPOTS = [[-310, 120], [300, 110], [-300, -110], [310, -120]];
/** Four raiders who all cast, in turn, whenever `cast` is called. */
function party(boss: string) {
  const s: any = new BossStage(boss as never, 3, undefined, [], ["cindrake", "tidefin"]),
    all = [s.me, s.mate, ...s.others],
    full = all.map((p: any) => p.hp);
  let n = 0;
  const cast = (at: (i: number) => { x: number; y: number }) => {
    n++;
    all.forEach((p: any, i: number) => {
      put(p, at(i));
      s.held.set(p, full[i]);
      p.ult = RULES.ultMax;
      s.presses.set(p, { aim: s.boss, basic: n % 3 === 0, skill: [3, 0, 1, 2][Math.floor((n + i * 5) / 12) % 4] });
    });
  };
  return { s, cast, spot: (i: number) => s.by(SPOTS[i][0], SPOTS[i][1]) };
}
const FIGHTS: Record<string, () => any> = {
  "ring-crowd": () => {
    const { s, cast, spot } = party("emberwing");
    s.hold();
    s.scene("flame-ring", "Flame ring", () => {
      s.attack("flame-ring", () => cast(spot));
      for (let i = 0; i < 95; i++) { cast(spot); s.tick(); }
    });
    return s.made();
  },
  "relay-crowd": () => {
    const { s, cast, spot } = party("prismatail"), { arena } = s;
    arena.relayAt = Infinity; arena.raid.lightLinks = [];
    s.hold();
    s.scene("relay", "Carry the light", () => {
      let me = { x: 480, y: 520 };
      const at = (i: number) => (i ? spot(i) : me),
        go = (ticks: number) => { for (let i = 0; i < ticks; i++) { cast(at); s.tick(); } };
      cast(at);
      arena.relayAt = arena.time;
      go(27);
      for (let i = 0; i < 2; i++) { arena.turn(2); go(15); }
      me = { x: 615, y: 375 };
      for (let i = 0; i < 180 && !(arena.raid.shieldBreaks > 0); i++) go(1);
      console.log("shield broken", arena.raid.shieldBreaks);
      go(36);
      arena.raid.exposedUntil = arena.time + 0.1;
      go(72);
    });
    return s.made();
  },
};
for (const [name, fight] of Object.entries(FIGHTS)) {
  const made: any = seeded(fight as never), last = made.snaps.at(-1);
  console.log(name, made.snaps.length, JSON.stringify(made.skills), last.raid.result);
  writeFileSync(OUT + name + ".json", JSON.stringify(made));
}
