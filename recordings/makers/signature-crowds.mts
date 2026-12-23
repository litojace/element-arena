// Four raiders, all casting, through the signatures of Lumiwick, Prismell and the Storm Twins, and the twins' Overload.
import { writeFileSync } from "node:fs";
import { RULES } from "./wt-sounds/packages/shared/src/index";
import { BossStage } from "./wt-sounds/scripts/game-sfx/boss-stage";
import { put, seeded } from "./wt-sounds/scripts/game-sfx/stage";
const OUT = "/tmp/claude-0/s/503295132965/scratchpad/scenes/";
const SPOTS = [[-310, 120], [300, 110], [-300, -110], [310, -120]];
/** Four raiders who all cast, in turn, whenever `cast` is called. */
function party(boss: string, variant?: string) {
  const s: any = new BossStage(boss as never, 3, variant as never, [], ["cindrake", "tidefin"]),
    all = [s.me, s.mate, ...s.others],
    full = all.map((p: any) => p.hp);
  // A point straight away from the boss: for a puzzle that a hit would solve.
  const out = (p: { x: number; y: number }) => ({ x: 2 * p.x - s.boss.x, y: 2 * p.y - s.boss.y });
  let n = 0;
  const cast = (at: (i: number) => { x: number; y: number }, away = false) => {
    n++;
    all.forEach((p: any, i: number) => {
      put(p, at(i));
      s.held.set(p, full[i]);
      p.ult = RULES.ultMax;
      s.presses.set(p, { aim: away ? out(at(i)) : s.boss, basic: n % 3 === 0, skill: [3, 0, 1, 2][Math.floor((n + i * 5) / 12) % 4] });
    });
  };
  return { s, cast, spot: (i: number) => s.by(SPOTS[i][0], SPOTS[i][1]) };
}
const FIGHTS: Record<string, () => any> = {
  "rope-crowd": () => {
    const { s, cast, spot } = party("storm-twins");
    s.hold();
    s.scene("link-beam", "Link beam", () => {
      s.attack("link-beam", () => cast(spot));
      for (let i = 0; i < 105; i++) { cast(spot); s.tick(); }
    });
    return s.made();
  },
  "overload-crowd": () => {
    const { s, cast, spot } = party("storm-twins", "ascendant"), { arena } = s;
    const bursts = () => arena.raid.warnings.some((w: any) => w.overload);
    s.hold();
    s.scene("mirror-charge", "Mirror Charge, and the twins overload", () => {
      cast(spot, true);
      arena.startAttack("mirror-charge", s.me);
      const go = (until: () => boolean, most: number) => { for (let i = 0; i < most * 30 && !until(); i++) { cast(spot, true); s.tick(); } };
      go(bursts, 9);
      console.log("overload warned", bursts());
      go(() => !bursts(), 3);
      go(() => false, 1.5);
    });
    return s.made();
  },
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
