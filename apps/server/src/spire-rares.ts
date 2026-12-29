/**
 * What the Spire's rare blessings and their pairs do in a fight (their
 * numbers and words: packages/shared/src/spire-rares.ts). The climb's room
 * (spire.ts) tells this at each moment that matters, and nothing else in the
 * game knows about them. All of it ends with the climb.
 */
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
  fullHealthOf,
  type Ability,
  type Fighter,
  type Vec,
} from "../../../packages/shared/src/index.js";
import { isRaider } from "../../../packages/shared/src/raid.js";
import {
  spireBlessingValue,
  type SpireBlessings,
} from "../../../packages/shared/src/spire.js";
import {
  SPIRE_PAIR,
  SPIRE_RARE,
  holdsPair,
  type SpirePairId,
  type SpireRareId,
  type SpireRareState,
} from "../../../packages/shared/src/spire-rares.js";
import type { Arena } from "./simulation.js";

const WARD_COLOR = 0xffd65b,
  DOMINO_COLOR = 0xb79bff;

/** What the rares need of the room. */
type Room = Pick<
  Arena,
  "time" | "players" | "mode" | "damage" | "chargeUlt" | "event" | "kit"
>;
/** Health that is lost first: Big Finish's and Overflow's shield. */
interface Ward {
  amount: number;
  until: number;
  /** Big Finish made it, so breaking it is Encore's moment. */
  finish: boolean;
}
interface Blast extends Vec {
  at: number;
  owner: string;
  /** Who it came from: the fallen Echo, or the boss that was hit. */
  from: string;
}

export class SpireRares {
  private wards = new Map<string, Ward>();
  private streaks = new Map<string, { hits: number; counted: number }>();
  /** Dash Dancer: ready until, and the skill it was spent on. */
  private dashed = new Map<string, number>();
  private danced = new Map<string, { ability: string; until: number }>();
  private bossHits = new Map<string, number>();
  private blasts: Blast[] = [];

  constructor(
    private readonly room: Room,
    private readonly handOf: (id: string) => SpireBlessings | undefined,
  ) {}

  private has(p: Fighter, id: SpireRareId) {
    return isRaider(p) && !!this.handOf(p.id)?.[id];
  }
  private pair(p: Fighter, id: SpirePairId) {
    return isRaider(p) && holdsPair(this.handOf(p.id), id);
  }
  private full(p: Fighter) {
    return fullHealthOf(p, this.room.mode, this.room.players.length);
  }

  /** A floor starts (or starts over): nothing carries over but the cards. */
  reset() {
    this.wards.clear();
    this.streaks.clear();
    this.dashed.clear();
    this.danced.clear();
    this.bossHits.clear();
    this.blasts = [];
  }

  // ------------------------------------------------------------ What they do
  dash(p: Fighter) {
    if (this.has(p, "dancer"))
      this.dashed.set(p.id, this.room.time + SPIRE_RARE.dancer.window);
  }
  /** A skill leaves this fighter's hands. */
  cast(p: Fighter, a: Ability) {
    if (a.id === CHARACTERS[p.character].basic.id) return;
    if (this.room.time < (this.dashed.get(p.id) ?? 0)) {
      this.dashed.delete(p.id);
      this.danced.set(p.id, {
        ability: a.id,
        until: this.room.time + SPIRE_RARE.dancer.lasts,
      });
    }
    if (this.has(p, "finish") && a.id === this.room.kit(p).skills[ULT_SLOT].id)
      this.raiseWard(
        p,
        this.full(p) * SPIRE_RARE.finish.share,
        SPIRE_RARE.finish.seconds,
        true,
      );
  }
  /** A climber's hit on a foe, × this. */
  power(source: Fighter, ability: Ability | undefined) {
    let scale = 1;
    const streak = this.streaks.get(source.id);
    if (streak && this.has(source, "streak"))
      scale += SPIRE_RARE.streak.step * streak.hits;
    const danced = this.danced.get(source.id);
    if (
      ability &&
      danced?.ability === ability.id &&
      this.room.time < danced.until
    )
      scale += SPIRE_RARE.dancer.bonus;
    return scale;
  }
  /** A climber's hit landed: `fell` when it was the foe's last. */
  landed(source: Fighter, target: Fighter, ability?: Ability, fell = false) {
    if (ability && this.has(source, "streak")) {
      const s = this.streaks.get(source.id) ?? { hits: 0, counted: -Infinity };
      if (this.room.time - s.counted >= SPIRE_RARE.streak.beat)
        this.streaks.set(source.id, {
          hits: Math.min(SPIRE_RARE.streak.most, s.hits + 1),
          counted: this.room.time,
        });
    }
    if (target.raidBoss) {
      if (ability) this.bossHit(source, target);
    } else if (fell && this.has(source, "domino")) this.blast(source, target);
  }
  /** What a foe's fall gives, a boss gives every so many hits. */
  private bossHit(source: Fighter, boss: Fighter) {
    const hits = (this.bossHits.get(source.id) ?? 0) + 1;
    this.bossHits.set(source.id, hits);
    if (this.has(source, "domino") && hits % SPIRE_RARE.domino.bossEvery === 0)
      this.blast(source, boss);
    if (this.pair(source, "feast") && hits % SPIRE_PAIR.feast.bossEvery === 0)
      this.fill(
        source,
        this.full(source) *
          spireBlessingValue("harvest", this.handOf(source.id)?.harvest),
      );
  }
  /** A foe's hit got through to this climber's health. */
  hurt(p: Fighter) {
    this.streaks.delete(p.id);
  }
  /** Healing that found no health to restore. */
  spilled(p: Fighter, amount: number) {
    if (this.has(p, "overflow")) this.fill(p, amount);
  }
  /** Harvest healed this much (All You Can Eat). */
  harvested(p: Fighter, amount: number) {
    if (this.pair(p, "feast")) this.fill(p, amount);
  }
  /** What is left of a hit once the shield has taken its part. */
  soak(p: Fighter, dealt: number) {
    const ward = this.wards.get(p.id);
    if (!ward || dealt <= 0) return dealt;
    const taken = Math.min(ward.amount, dealt);
    ward.amount -= taken;
    if (ward.amount <= 0) {
      this.wards.delete(p.id);
      this.room.event("burst", p, WARD_COLOR, undefined, p.id, "spire-ward");
      if (ward.finish && this.pair(p, "encore"))
        this.room.chargeUlt(p, RULES.ultMax * SPIRE_PAIR.encore.refund);
    }
    return dealt - taken;
  }
  /** Electric Slide: how a dash's trail is laid, or undefined for the usual one. */
  trail(p: Fighter) {
    return this.pair(p, "livewire") ? SPIRE_PAIR.livewire : undefined;
  }
  /** Buddy System: the pet's own chance and rest, × these. */
  pet(p: Fighter) {
    return this.has(p, "buddy") ? SPIRE_RARE.buddy : { chance: 1, rest: 1 };
  }

  // ------------------------------------------------------------- Each tick
  step() {
    const now = this.room.time;
    for (const [id, ward] of this.wards)
      if (now >= ward.until) this.wards.delete(id);
    const due = this.blasts.filter((b) => now >= b.at);
    if (!due.length) return;
    this.blasts = this.blasts.filter((b) => now < b.at);
    for (const b of due) this.explode(b);
  }
  /** What the screen shows of them; nothing when nobody has any going. */
  shown(): Record<string, SpireRareState> | undefined {
    const out: Record<string, SpireRareState> = {};
    for (const p of this.room.players) {
      const ward = this.wards.get(p.id),
        hits = this.streaks.get(p.id)?.hits;
      if (ward)
        (out[p.id] ??= {}).ward =
          Math.round((100 * ward.amount) / this.full(p)) / 100;
      if (hits) (out[p.id] ??= {}).streak = hits;
      if (this.room.time < (this.dashed.get(p.id) ?? 0))
        (out[p.id] ??= {}).dash = true;
    }
    return Object.keys(out).length ? out : undefined;
  }

  // ---------------------------------------------------------------- Shield
  private fill(p: Fighter, amount: number) {
    if (amount <= 0 || p.hp <= 0) return;
    const most =
        this.full(p) *
        (this.pair(p, "feast")
          ? SPIRE_PAIR.feast.share
          : SPIRE_RARE.overflow.share),
      held = this.wards.get(p.id)?.amount ?? 0;
    // Never a smaller shield than the one already up (Big Finish's).
    this.raiseWard(
      p,
      Math.max(held, Math.min(most, held + amount)),
      SPIRE_RARE.overflow.seconds,
      false,
    );
  }
  private raiseWard(
    p: Fighter,
    amount: number,
    seconds: number,
    finish: boolean,
  ) {
    const old = this.wards.get(p.id);
    this.wards.set(p.id, {
      amount: Math.max(old?.amount ?? 0, amount),
      until: Math.max(old?.until ?? 0, this.room.time + seconds),
      finish: finish || !!old?.finish,
    });
  }

  // ---------------------------------------------------------------- Domino
  private blast(owner: Fighter, at: Fighter) {
    this.blasts.push({
      x: at.x,
      y: at.y,
      at: this.room.time + SPIRE_RARE.domino.delay,
      owner: owner.id,
      from: at.id,
    });
  }
  private explode(b: Blast) {
    const { damage, radius } = SPIRE_RARE.domino;
    this.room.event(
      "burst",
      b,
      DOMINO_COLOR,
      undefined,
      b.owner,
      "spire-domino",
    );
    for (const foe of [...this.room.players])
      if (
        !isRaider(foe) &&
        !foe.body &&
        foe.hp > 0 &&
        Math.hypot(foe.x - b.x, foe.y - b.y) <= radius
      )
        this.room.damage(foe, damage, b.owner);
  }
}
