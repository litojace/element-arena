import { Arena } from "./simulation.js";
import {
  ARCADE_EVENTS,
  arcadeCourtFor,
  type ArcadeCourt,
  type ArcadeId,
  type ArcadeState,
} from "../../../packages/shared/src/arcade.js";
import {
  CROWN,
  RULES,
  normalize,
  type ArenaId,
  type Fighter,
  type Input,
  type MatchMode,
  type MutatorId,
} from "../../../packages/shared/src/index.js";

/**
 * An arcade room off the weekly event (a story stage: 04-systems.md,
 * section 3): its own court, which must carry the rule's court data
 * (ARCADE_COURTS), and its own match rules instead of the event's.
 */
export interface ArcadeOptions {
  court?: ArenaId;
  mutators?: readonly MutatorId[];
}

/** Weekly rules are fixed by the server, including during retries. */
export class ArcadeArena extends Arena {
  override arcade: ArcadeState;
  private nextMeteor = 0;
  /** The court it plays: the Conductor Ring, unless a story stage names one. */
  protected readonly court: ArenaId;
  private readonly courtData: ArcadeCourt;
  constructor(
    code: string,
    id: ArcadeId,
    week: string,
    mode: MatchMode = "duel",
    options: ArcadeOptions = {},
  ) {
    super(code, mode);
    this.arcade = { id, week };
    this.mutators = new Set(options.mutators ?? ARCADE_EVENTS[id].mutators);
    this.court = options.court ?? "conductor-ring";
    const data = arcadeCourtFor(id, this.court);
    if (!data)
      throw new Error(
        `Arcade ${id}: the court ${this.court} has no court data for it`,
      );
    this.courtData = data;
  }
  override start() {
    // The weekly event: the Ring, sent as no PvP court. A story stage's
    // court plays as in a PvP match, its hazards and walls sent.
    if (this.court === "conductor-ring") {
      this.rotateArenas = false;
      this.arenaId = this.court;
    } else this.fixedCourt = this.court;
    this.arcade.meteors = [];
    this.nextMeteor = 0;
    super.start();
  }
  override get crownZone() {
    const path = this.courtData.hillPath;
    if (this.arcade.id !== "crown-chase" || !path) return super.crownZone;
    const t = Math.max(0, this.time - this.hazardClock),
      p = path[Math.floor(t / 15) % path.length];
    return { ...p, radius: CROWN.radius, holdSeconds: 18 };
  }
  override chargeUlt(p: Fighter, amount: number) {
    super.chargeUlt(
      p,
      amount * (this.arcade.id === "ultimate-overload" ? 4 : 1),
    );
  }
  override resetRound() {
    this.arcade.meteors = [];
    this.nextMeteor = 0;
    super.resetRound();
  }
  override botInput(bot: Fighter, input: Input) {
    const danger = this.arcade.meteors?.find(
      (m) =>
        Math.hypot(bot.x - m.x, bot.y - m.y) < m.radius + RULES.radius + 30,
    );
    if (danger) {
      const d = normalize(bot.x - danger.x || 1, bot.y - danger.y);
      input.dx = d.x;
      input.dy = d.y;
      return input;
    }
    if (this.arcade.id === "crown-chase") {
      const h = this.crownZone;
      const d = normalize(h.x - bot.x, h.y - bot.y);
      const inside = Math.hypot(bot.x - h.x, bot.y - h.y) < h.radius * 0.6;
      input.dx = inside ? 0 : d.x;
      input.dy = inside ? 0 : d.y;
    }
    return input;
  }
  override tick(dt = 1 / RULES.tick) {
    if (this.phase === "playing" && this.arcade.id === "meteor-mayhem") {
      if (this.time >= this.nextMeteor) {
        this.nextMeteor = this.time + 3.2;
        const targets = this.players.filter((p) => p.hp > 0 && !p.out);
        const target = targets[Math.floor(this.random() * targets.length)];
        const box = this.courtData.meteorBox!;
        const spots = [
          {
            x: box.x + this.random() * box.w,
            y: box.y + this.random() * box.h,
          },
          ...(target ? [target] : []),
        ];
        for (const p of spots)
          this.arcade.meteors!.push({
            id: ++this.serial,
            x: p.x,
            y: p.y,
            radius: 95,
            at: this.time + 1.3,
          });
      }
      this.arcade.meteors = this.arcade.meteors!.filter((m) => {
        if (m.at > this.time + dt) return true;
        for (const p of this.players)
          if (
            p.hp > 0 &&
            !p.out &&
            p.jumpUntil <= this.time &&
            Math.hypot(p.x - m.x, p.y - m.y) <= m.radius + RULES.radius
          )
            this.meteorStrike(p);
        this.event("raid-impact", m, 0xffa17c);
        this.events[this.events.length - 1].raidRadius = m.radius;
        return false;
      });
    }
    super.tick(dt);
  }
  /** A meteor lands on someone (nobody is credited with it). */
  meteorStrike(p: Fighter) {
    this.damage(p, 28, "");
  }
  override snapshot(remaining = 0) {
    if (this.arcade.id === "crown-chase")
      this.arcade.hill = {
        ...this.crownZone,
        target: 18,
        movesIn: 15 - (Math.max(0, this.time - this.hazardClock) % 15),
      };
    return { ...super.snapshot(remaining), arcade: this.arcade };
  }
}
