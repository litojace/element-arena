import type { Fighter } from "../../packages/shared/src/index";
import type { RaidAttack } from "../../packages/shared/src/raid";
import { Arena } from "../../apps/server/src/simulation";
import { BossStage } from "./boss-stage";
import { Stage, add, put, type Point } from "./stage";

/** Moments a whole fight seldom has, each on its own; and two ladders whole. */

const ARENA = "frostbite-lake";

/** You are Shadopus: a blinded miss, a hit out of the ink, the EX armed. */
function rareHits() {
  const arena = new Arena("SOUND-RARE", "duel") as any;
  arena.arenaId = ARENA;
  arena.serial = 100_000;
  const stage = new Stage(arena);
  const me = add(stage, "me", "shadopus"),
    rival = add(stage, "p2", "shadopus");
  arena.start();
  for (const p of [me, rival]) arena.acknowledgeInstructions(p.id);
  stage.until(() => arena.phase === "playing", 20);
  arena.nextOrb = Infinity;
  const full = [me.hp, rival.hp];
  const hold = () => {
    stage.held.set(me, full[0]);
    stage.held.set(rival, full[1]);
    arena.deadline = arena.time + 90;
    put(me, { x: 420, y: 400 });
    put(rival, { x: 520, y: 400 });
  };
  const until = () => arena.time + 1.2;
  hold();
  stage.wait(1.2);
  stage.scene("miss", "1. Your shot misses: ink in your eyes", () => {
    me.statuses.push({ kind: "blind", until: until(), by: rival.id } as never);
    stage.presses.set(me, { basic: true, aim: rival });
    stage.wait(0.5);
  });
  hold();
  me.statuses = [];
  stage.scene("ambush", "2. Ambush: you hit from hiding", () => {
    me.statuses.push({ kind: "stealth", until: until() } as never);
    stage.presses.set(me, { basic: true, aim: rival });
    stage.wait(0.5);
  });
  hold();
  stage.scene("ex", "3. Your EX is ready to go", () => {
    me.ult = 60;
    stage.cue("ex-armed");
    stage.wait(0.4);
  });
  return {
    snaps: stage.snaps,
    skills: stage.scenes,
    cues: stage.cues,
    meta: { mode: "duel", arena: ARENA },
  };
}

/** A mate falls, the last chapter's ring, a charge that turns back. */
function rareCragmuff() {
  const stage = new BossStage("grumblecrag", 3);
  const { arena, me, mate } = stage;
  stage.hold();
  stage.scene("down-mate", "4. A teammate goes down", () => {
    stage.held.delete(mate);
    mate.hp = 1;
    arena.damage(mate, 5, stage.boss.id);
    stage.wait(0.6);
  });
  arena.raid.downed = {};
  mate.hp = 1;
  // Its second chapter, whose charges turn.
  stage.hold();
  stage.wound(0.6);
  stage.wait(3);
  charges(stage, me);
  stage.hold();
  stage.wound(0.3);
  stage.scene("ring", "5. The floor starts to close in", () => {
    stage.until(() => arena.raid.closingRadius !== undefined, 4);
    stage.wait(0.9);
  });
  return stage.made();
}
/** Down an open lane to the wall, then back at you. */
function charges(stage: BossStage, me: Fighter) {
  const { arena } = stage;
  arena.raid.pillars.forEach((p: { broken: boolean }) => (p.broken = true));
  stage.wait(1);
  stage.hold();
  put(me, stage.by(20, 200));
  stage.scene("charge", "8. Cragmuff charges, then turns back", () => {
    arena.startAttack("charge", me);
    // You step out of each lane once it is locked.
    for (const aside of [stage.by(-200, 200), stage.by(20, 60)]) {
      stage.until(() => arena.raid.warnings[0]?.lockAt <= arena.time, 4);
      stage.wait(0.1);
      put(me, aside);
      stage.until(() => !!arena.charging, 4);
      stage.until(() => !arena.charging, 4);
    }
  });
}

/** A lantern's long warning, then the last chapter's short one. */
function rareInkpurr() {
  const stage = new BossStage("gloomshade", 3);
  const snuff = (name: string) => stage.blow("snuff" as RaidAttack, name);
  snuff("9. Inkpurr's lantern: the long warning");
  stage.hold();
  stage.wound(0.3);
  stage.wait(4);
  snuff("9. The last chapter's: the short warning");
  return stage.made();
}

function rareTwins() {
  const stage = new BossStage("storm-twins");
  const { arena, me } = stage;
  const [fizz, crackle] = arena.twins() as Fighter[];
  stage.hold();
  stage.wound(0.3);
  stage.wait(3);
  stage.hold();
  put(fizz, stage.by(-220, -60));
  put(crackle, stage.by(220, -60));
  stage.scene("falls", "6. Storm Twins: Crackle falls", () => {
    crackle.hp = 1;
    arena.damage(crackle, 5, me.id);
    stage.wait(0.8);
  });
  const twin = arena.raid.twins[1];
  if (twin.reviveAt === undefined) throw new Error("Crackle never fell");
  twin.reviveAt = arena.time + 0.5;
  stage.scene("up", "7. Storm Twins: Crackle gets up", () => {
    stage.until(() => twin.fallenAt === undefined, 3);
    stage.wait(0.6);
  });
  return stage.made();
}

/** Two beams through two mirrors, the light let through a step at a time. */
function rarePrismell() {
  const stage = new BossStage("prismatail", 3);
  const { arena, me, mate } = stage;
  arena.relayAt = Infinity;
  stage.hold();
  stage.wound(0.3);
  stage.wait(3);
  stage.hold();
  carry(stage, me, mate);
  // Hardly any light is let through at first; the rest is the raid's own.
  let through = 0;
  const relay = arena.relay.bind(arena);
  arena.relay = (dt: number, boss: Fighter) => {
    relay(dt, boss);
    arena.raid.lightLinks = arena.raid.lightLinks.slice(0, through);
    arena.held = 0;
    // Its burn on whoever carries it is another sound.
    arena.burnAt.clear();
  };
  arena.relayAt = 0;
  ladder(stage, "links", "10. Prismell: the light goes on, 1 to 6", 6, () => {
    through++;
  });
  return stage.made();
}
/** Both raiders and mirrors where each beam goes raider, mirror, heart. */
function carry(stage: BossStage, me: Fighter, mate: Fighter) {
  const { arena, boss } = stage;
  arena.relayAt = 0;
  [me, mate].forEach((who, i) => {
    const source = arena.relaySources()[i];
    // The mirror on its row that reaches the heart.
    const mirror = arena.raid.mirrors
      .filter((m: Point) => m.y === source.y)
      .sort((a: Point, b: Point) => b.x - a.x)[0];
    // Beside the nearer mirror, not under it.
    put(who, { x: (source.x + mirror.x) / 2, y: source.y + (i ? 60 : -60) });
    mirror.angle = Math.atan2(boss.y - mirror.y, boss.x - mirror.x);
  });
  arena.relay(0, boss);
  const { length } = arena.raid.lightLinks;
  arena.raid.lightLinks = [];
  arena.relayAt = Infinity;
  if (length !== 6)
    throw new Error(`Prismell's light goes ${length} steps, not 6`);
}
/** The longest dream there is, solved. */
function rareSnoozaku() {
  const stage = new BossStage("somnara", 4);
  const { arena, me } = stage;
  const begin = arena.beginDream.bind(arena);
  arena.beginDream = () => {};
  stage.hold();
  stage.wound(0.6);
  stage.wait(3);
  stage.hold();
  begin();
  const { length } = arena.raid.dream;
  if (length !== 6) throw new Error(`the dream has ${length} steps, not 6`);
  stage.wait(1.2);
  ladder(stage, "dream", "11. Snoozaku's dream: right steps, 1 to 6", 6, () =>
    arena.enterPad(me.id, me, arena.sequence[arena.raid.dream.step]),
  );
  return stage.made();
}
/** Each step `n` of them once, evenly, so the notes climb. */
function ladder(
  stage: BossStage,
  id: string,
  name: string,
  n: number,
  step: () => void,
) {
  stage.scene(id, name, () => {
    for (let i = 0; i < n; i++) {
      step();
      stage.wait(STEP);
    }
  });
}
const STEP = 0.5;

export const RARE_SCENES = {
  "rare-hits": rareHits,
  "rare-cragmuff": rareCragmuff,
  "rare-inkpurr": rareInkpurr,
  "rare-twins": rareTwins,
  "rare-prismell": rarePrismell,
  "rare-snoozaku": rareSnoozaku,
};
