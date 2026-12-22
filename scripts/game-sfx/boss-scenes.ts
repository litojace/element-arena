import type { Fighter } from "../../packages/shared/src/index";
import type { RaidAttack, RaidBossId } from "../../packages/shared/src/raid";
import {
  SPIRE_ELITE_MECHANICS,
  SPIRE_FLOORS,
  SPIRE_ZONES,
  spireEliteFloor,
} from "../../packages/shared/src/spire";
import { quietZoneAt } from "../../packages/shared/src/raid-somnara";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { createSpireArena } from "../../apps/server/src/spire";
import { Stage, add, put, type Point } from "./stage";

/** A boss's attacks one by one, then what else happens in its raid. */

/** One warning: when it starts and when its blow lands (warning-row.ts). */
interface Warned {
  attack: RaidAttack;
  from: number;
  at: number;
}

class BossStage extends Stage {
  me: Fighter;
  mate: Fighter;
  boss: Fighter;
  warnings: Warned[] = [];
  private home: Point;
  private full: [number, number];

  constructor(public bossId: RaidBossId) {
    super(createRaidArena("SOUND1", bossId));
    const { arena } = this;
    arena.serial = 100_000;
    this.me = add(this, "me", "pyranda");
    this.mate = add(this, "p2", "voltkit");
    arena.configure(1);
    arena.start();
    arena.phase = "playing";
    arena.raid.gilded = false;
    this.boss = arena.boss();
    this.home = { x: this.boss.x, y: this.boss.y };
    this.full = [this.me.hp, this.mate.hp];
  }
  /** It attacks only when it is told to. */
  tick() {
    this.arena.nextAttack = Infinity;
    super.tick();
  }
  /** Near the boss, `dx`, `dy` from where it stands. */
  by(dx: number, dy: number): Point {
    return { x: this.home.x + dx, y: this.home.y + dy };
  }
  /** Everyone in their place, whole, and the boss waiting. */
  hold() {
    const { arena } = this;
    this.held.set(this.me, this.full[0]);
    this.held.set(this.mate, this.full[1]);
    arena.raid.stagger = 0;
    arena.raid.staggerUntil = arena.raid.exposedUntil = 0;
    put(this.boss, this.home);
    put(this.me, this.by(-330, 170));
    put(this.mate, this.by(330, 170));
  }
  /** `kind`, from its warning until it has landed. */
  attack(kind: RaidAttack, meanwhile?: () => void) {
    const { arena } = this;
    arena.startAttack(kind, this.me);
    const lands = Math.min(...arena.raid.warnings.map((w: any) => w.at));
    this.warnings.push({
      attack: kind,
      from: this.now,
      at: this.now + lands - arena.time,
    });
    this.until(() => {
      meanwhile?.();
      return !arena.raid.warnings.length && !arena.charging;
    });
  }
  /** A scene of one attack; `place` moves people before it, `meanwhile`
   * each tick of it; `after` is what it leaves. */
  blow(
    kind: RaidAttack,
    name: string,
    {
      place,
      meanwhile,
      after,
    }: { place?: () => void; meanwhile?: () => void; after?: () => void } = {},
  ) {
    this.hold();
    place?.();
    this.scene(kind, name, () => {
      this.attack(kind, meanwhile);
      after?.();
    });
  }
  /** The boss (both of them) down to this share of its health. */
  wound(share: number) {
    const bosses = this.arena.players.filter((p: Fighter) => p.raidBoss);
    for (const p of bosses)
      p.hp = Math.round((this.arena.raid.maxHp * share) / bosses.length);
  }
  chapter() {
    this.hold();
    this.scene("chapter", "The next chapter", () => {
      // Its last one at once: only there can a twin fall.
      this.wound(0.3);
      this.wait(1.4);
    });
  }
  beaten(name = "Boss beaten") {
    this.hold();
    this.scene("beaten", name, () => {
      this.boss.hp = 1;
      put(this.me, this.by(-200, 40));
      for (let i = 0; i < 60 && !this.arena.raid.result; i++) {
        this.boss.hp = Math.min(this.boss.hp, 1);
        this.presses.set(this.me, { basic: i % 20 === 0, aim: this.boss });
        this.tick();
      }
      this.wait(1.5);
    });
  }
  made() {
    return {
      snaps: this.snaps,
      skills: this.scenes,
      warnings: this.warnings,
      meta: { mode: "raid", boss: this.bossId },
    };
  }
}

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
  snoozaku,
  twins,
  "captain-1": () => captain(1),
  "captain-2": () => captain(2),
  "captain-3": () => captain(3),
  "captain-4": () => captain(4),
  "captain-5": () => captain(5),
  "captain-6": () => captain(6),
  "captain-7": () => captain(7),
};
