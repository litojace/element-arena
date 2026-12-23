import type { Fighter } from "../../packages/shared/src/index";
import type { RaidAttack, RaidBossId } from "../../packages/shared/src/raid";
import type { RaidVariant } from "../../packages/shared/src/raid-ascendant";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { Stage, add, put, type Point } from "./stage";

/** A boss that does what it is told, for the scenes of boss-scenes.ts. */

/** One warning: when it starts and when its blow lands (warning-row.ts). */
interface Warned {
  attack: RaidAttack;
  from: number;
  at: number;
}

export class BossStage extends Stage {
  me: Fighter;
  mate: Fighter;
  boss: Fighter;
  warnings: Warned[] = [];
  private home: Point;
  private full: [number, number];

  constructor(
    public bossId: RaidBossId,
    peril = 1,
    variant?: RaidVariant,
    public others: Fighter[] = [],
    champions: string[] = [],
  ) {
    super(createRaidArena("SOUND1", bossId, { variant }));
    const { arena } = this;
    arena.serial = 100_000;
    this.me = add(this, "me", "pyranda");
    this.mate = add(this, "p2", "voltkit");
    for (const [i, c] of champions.entries())
      this.others.push(add(this, `p${i + 3}`, c as never));
    arena.configure(peril);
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
  attack(kind: RaidAttack, meanwhile?: () => void, target = this.me) {
    const { arena } = this;
    arena.startAttack(kind, target);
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
   * each tick of it; `after` is what it leaves; aimed at you, or `target`. */
  blow(
    kind: RaidAttack,
    name: string,
    {
      place,
      meanwhile,
      after,
      target,
    }: {
      place?: () => void;
      meanwhile?: () => void;
      after?: () => void;
      target?: Fighter;
    } = {},
  ) {
    this.hold();
    place?.();
    this.scene(kind, name, () => {
      this.attack(kind, meanwhile, target);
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
