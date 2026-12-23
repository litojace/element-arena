import { writeFileSync } from "node:fs";
import { BossStage } from "./boss-stage";
import { put } from "./stage";
const OUT = "/tmp/claude-0/s/503295132965/scratchpad/scenes/";
const save = (name: string, stage: BossStage) =>
  writeFileSync(OUT + name + ".json", JSON.stringify(stage.made()));

for (const chapter of [1, 2, 3]) {
  const stage = new BossStage("grumblecrag");
  const { arena, me, mate } = stage;
  const home = stage.by(0, 0);
  if (chapter > 1) {
    stage.hold();
    stage.wound(chapter === 2 ? 0.6 : 0.3);
    stage.wait(3);
    arena.raid.warnings = [];
  }
  console.log("chapter", chapter, "phase", arena.raid.phase);
  stage.blow("slam", "Slam", {
    place: () => { put(me, stage.by(-50, 195)); put(mate, stage.by(250, -140)); },
    meanwhile: () => {},
    after: () => stage.wait(1.7),
  });
  for (const [id, off] of [["charge", 110], ["skid", 0]] as const) {
    stage.hold();
    if (id === "charge") {
      const pillar = arena.raid.pillars.find((p: any) => !p.broken);
      const far = Math.hypot(pillar.x - home.x, pillar.y - home.y);
      put(me, { x: pillar.x + ((pillar.x - home.x) / far) * off, y: pillar.y + ((pillar.y - home.y) / far) * off });
    } else put(me, stage.by(-420, 20));
    stage.scene(id, id, () => {
      stage.attack("charge");
      stage.wait(1.8);
    });
    put(stage.boss, home);
  }
  save("crag-" + chapter, stage);
}
{
  const stage = new BossStage("tidewyrm", 3);
  const { arena, me, mate } = stage;
  const settle = () => {
    Object.assign(arena, { returning: false, strandedOn: -1, lingerUntil: 0 });
    Object.assign(arena.raid, { submerged: false, bubbles: [], waves: [] });
  };
  console.log(JSON.stringify(arena.raid.islands.map((i: any) => [i.x, i.y, i.radius])));
  stage.hold();
  const sea = stage.by(-20, 200);
  put(me, sea);
  put(mate, stage.by(260, 120));
  stage.scene("dive", "Dive, in open water", () => {
    stage.attack("dive", () => {
      const w = arena.raid.warnings[0];
      if (w && arena.time > w.lockAt + 0.1) put(me, { x: Math.max(sea.x - 190, me.x - 9), y: sea.y + 10 });
    });
    stage.wait(1.9);
  });
  settle();
  for (const [id, set] of [
    ["wave-down", { x: 800, y: 0, tx: 800, ty: 900, high: false }],
    ["wave-up", { x: 800, y: 900, tx: 800, ty: 0, high: false }],
    ["wave-across", { x: 0, y: 450, tx: 1600, ty: 450, high: true }],
    ["wave-down-high", { x: 800, y: 0, tx: 800, ty: 900, high: true }],
  ] as const) {
    stage.hold();
    settle();
    stage.scene(id, id, () => {
      let first = true;
      const real = arena.startAttack.bind(arena);
      arena.startAttack = (...a: unknown[]) => { real(...a); Object.assign(arena.raid.warnings[0], set); };
      stage.attack("wave");
      arena.startAttack = real;
      stage.until(() => !arena.raid.waves.length, 5);
    });
  }
  save("tide", stage);
}
