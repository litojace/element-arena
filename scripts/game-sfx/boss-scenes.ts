import type { Fighter } from "../../packages/shared/src/index";
import type { RaidAttack } from "../../packages/shared/src/raid";
import {
  SPIRE_ELITE_MECHANICS,
  SPIRE_FLOORS,
  SPIRE_ZONES,
  spireEliteFloor,
} from "../../packages/shared/src/spire";
import { quietZoneAt } from "../../packages/shared/src/raid-somnara";
import { createSpireArena } from "../../apps/server/src/spire";
import { BossStage } from "./boss-stage";
import { ascendant } from "./scenes-ascendant";
import { inkpurr } from "./scenes-inkpurr";
import { lumiwick } from "./scenes-lumiwick";
import { prismell } from "./scenes-prismell";
import { tidelotl } from "./scenes-tidelotl";
import { Stage, add, put } from "./stage";

/** A boss's attacks one by one, then what else happens in its raid. */

function cragmuff() {
  const stage = new BossStage("grumblecrag");
  const { arena, me, mate } = stage;
  const home = stage.by(0, 0);
  stage.blow("charge", "Charge, into a pillar", {
    place: () => {
      const pillar = arena.raid.pillars[0];
      const far = Math.hypot(pillar.x - home.x, pillar.y - home.y);
      put(me, {
        x: pillar.x + ((pillar.x - home.x) / far) * 110,
        y: pillar.y + ((pillar.y - home.y) / far) * 110,
      });
    },
  });
  stage.blow("slam", "Slam: jump");
  stage.blow("volley", "Rock volley");
  stage.blow("debris", "Falling rocks");
  stage.blow("eruption", "Eruptions");
  stage.blow("share", "Share it");
  stage.chapter();
  stage.hold();
  stage.scene("down", "You are down, and helped up", () => {
    stage.held.delete(me);
    me.hp = 1;
    put(me, stage.by(-60, 90));
    arena.startAttack("slam", me);
    stage.until(() => !!arena.raid.downed.me, 4);
    stage.wait(0.6);
    stage.until(() => {
      put(mate, { x: me.x + 45, y: me.y + 10 });
      return !arena.raid.downed.me;
    }, 9);
  });
  stage.beaten();
  return stage.made();
}

function snoozaku() {
  const stage = new BossStage("somnara");
  const { arena, me } = stage;
  // It dreams only in its own scenes.
  const beginDream = arena.beginDream.bind(arena);
  arena.beginDream = () => {};
  const clear = () => {
    arena.raid.dreamRings = [];
  };
  stage.blow("lullaby", "Lullaby rings: jump", {
    after: () => stage.wait(3.4),
  });
  clear();
  stage.blow("tail-splash", "Trunk slam");
  stage.blow("dream-bubbles", "Dream bubbles", {
    after: () => {
      // Popped, one after the other.
      while (arena.raid.dreamBubbles.length) {
        stage.wait(0.6);
        arena.raid.dreamBubbles.shift();
      }
      stage.wait(0.4);
    },
  });
  clear();
  stage.blow("falling-stars", "Falling stars");
  // You stand in the quiet zone, wherever it drifts: the snore alone is heard.
  stage.blow("whale-song", "Thunder snore: find the quiet", {
    meanwhile: () => {
      const { quietZone } = arena.raid;
      if (!quietZone) return;
      const quiet = quietZoneAt(quietZone, arena.time);
      put(me, quiet);
      put(stage.mate, { x: quiet.x + 50, y: quiet.y });
    },
  });
  stage.hold();
  /** Right steps, `n` of them (all, unless said), then a wrong one if asked. */
  const dream = (id: string, name: string, n: number, wrong: boolean) =>
    stage.scene(id, name, () => {
      beginDream();
      stage.wait(1.2);
      const { length } = arena.raid.dream;
      const steps = Math.min(n, length);
      for (let i = 0; i < steps; i++) {
        arena.enterPad(me.id, me, arena.sequence[arena.raid.dream.step]);
        stage.wait(0.55);
      }
      if (wrong) {
        arena.nightmare();
        arena.raid.dream = undefined;
      }
      stage.wait(1.2);
    });
  dream("solved", "The dream, solved", 9, false);
  stage.hold();
  dream("nightmare", "A wrong step", 2, true);
  stage.chapter();
  stage.beaten();
  return stage.made();
}

function twins() {
  const stage = new BossStage("storm-twins");
  const { arena, me, mate } = stage;
  const [fizz, crackle] = arena.twins() as Fighter[];
  const apart = () => {
    put(fizz, stage.by(-220, -60));
    put(crackle, stage.by(220, -60));
  };
  const blow = (kind: RaidAttack, name: string, after = 0) =>
    stage.blow(kind, name, { place: apart, after: () => stage.wait(after) });
  blow("link-beam", "Link beam", 2.5);
  blow("twin-rush", "Twin rush", 0.7);
  blow("chain-lightning", "Chain lightning");
  blow("static-field", "Static field");
  blow("thunderclap", "Thunderclap: jump");
  arena.raid.stormFields = [];
  stage.hold();
  apart();
  put(me, stage.by(-330, 200));
  stage.scene("polarity", "You are marked + , then \u2212", () => {
    for (const seed of [1, 0]) {
      put(me, stage.by(-330, 200));
      put(mate, stage.by(330, 200));
      // Which sign is yours comes from the raid's seed.
      const { seed: own } = arena.raid;
      arena.raid.seed = seed;
      arena.startAttack("polarity", me);
      arena.raid.seed = own;
      stage.wait(1.4);
      put(me, { x: mate.x - 60, y: mate.y });
      stage.wait(0.9);
      arena.raid.polarities = [];
      stage.wait(0.1);
    }
  });
  stage.chapter();
  stage.hold();
  apart();
  stage.scene("falls", "Fizz falls, and gets up", () => {
    fizz.hp = 1;
    arena.damage(fizz, 5, me.id);
    stage.wait(1.3);
    const twin = arena.raid.twins[0];
    if (twin.reviveAt === undefined) throw new Error("Fizz never fell");
    // The middle of its wait, left out.
    twin.reviveAt = arena.time + 3.3;
    stage.wait(4.2);
  });
  stage.hold();
  stage.scene("beaten", "Both beaten", () => {
    for (const p of [fizz, crackle]) {
      p.hp = 1;
      arena.damage(p, 5, me.id);
      stage.wait(0.2);
    }
    stage.wait(2);
  });
  return stage.made();
}

/** The attack a zone's captain borrows, on its own floor. */
function captain(zone: number) {
  const floor = spireEliteFloor(zone)!;
  const { mechanic, name } = SPIRE_FLOORS[floor].elite!;
  const { attack } = SPIRE_ELITE_MECHANICS[mechanic];
  const stage = new Stage(createSpireArena("SOUND1", zone));
  const { arena } = stage;
  arena.serial = 100_000;
  const me = add(stage, "me", "pyranda"),
    mate = add(stage, "p2", "voltkit");
  arena.configureSpire({ startFloor: floor, ceiling: floor });
  arena.start();
  for (const p of [me, mate]) arena.acknowledgeInstructions(p.id);
  const passes = (done: () => boolean) => {
    for (let i = 0; i < 90 * 30 && !done(); i++) {
      for (const [id, offer] of Object.entries(arena.raid.spire.offers ?? {}))
        if ((offer as unknown[])?.[0]) arena.pickRite(id, (offer as any)[0]);
      stage.tick();
    }
    if (!done()) throw new Error(`the captain of floor ${floor} never came`);
  };
  passes(() => arena.phase === "playing" && !!arena.boss());
  stage.wait(1);
  const captain: Fighter = arena.boss();
  // Only its borrowed attack: it neither fights nor falls.
  arena.bots.delete(captain.id);
  stage.held.set(captain, captain.hp);
  for (const p of [me, mate]) stage.held.set(p, p.hp);
  arena.nextAttack = Infinity;
  put(captain, { x: 800, y: 330 });
  put(me, { x: 620, y: 520 });
  put(mate, { x: 1000, y: 540 });
  stage.snaps.length = 0;
  stage.scene(
    `captain-${zone}`,
    `${name}: ${SPIRE_ELITE_MECHANICS[mechanic].name}`,
    () => {
      arena.startAttack(attack, me);
      stage.until(() => !arena.raid.warnings.length);
      arena.nextAttack = Infinity;
      stage.wait(0.8);
    },
  );
  return {
    snaps: stage.snaps,
    skills: stage.scenes,
    meta: { mode: "spire", floor, boss: SPIRE_ZONES[zone].boss },
  };
}

export const BOSS_SCENES = {
  cragmuff,
  tidelotl,
  inkpurr,
  prismell,
  lumiwick,
  snoozaku,
  twins,
  "captain-1": () => captain(1),
  "captain-2": () => captain(2),
  "captain-3": () => captain(3),
  "captain-4": () => captain(4),
  "captain-5": () => captain(5),
  "captain-6": () => captain(6),
  "captain-7": () => captain(7),
  "ascendant-1": () => ascendant("grumblecrag"),
  "ascendant-2": () => ascendant("tidewyrm"),
  "ascendant-3": () => ascendant("gloomshade"),
  "ascendant-4": () => ascendant("somnara"),
  "ascendant-5": () => ascendant("prismatail"),
  "ascendant-6": () => ascendant("emberwing"),
  "ascendant-7": () => ascendant("storm-twins"),
};
