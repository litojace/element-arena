/**
 * The lantern of "Lights On" as a thing to carry (docs/story/chapter-3.md,
 * section 8): it is in someone's hands, on the ground burning down, or hung
 * on its post. Its light is one of the raid's own (`raid.lights`), moved
 * with it, so the raid's shadow, curse and light rules read it unchanged.
 */
import {
  RULES,
  type Fighter,
} from "../../../../../../packages/shared/src/index.js";
import type { StoryLantern } from "../../../../../../packages/shared/src/story/lantern.js";
import type { RaidArena } from "../../../raid.js";
import type { Point } from "../../../court-route.js";
import { LIGHTS_ON } from "./numbers.js";

const EDGE = 80;
const onCourt = (p: Point): Point => ({
  x: Math.max(EDGE, Math.min(RULES.width - EDGE, p.x)),
  y: Math.max(EDGE, Math.min(RULES.height - EDGE, p.y)),
});

export class CarriedLantern {
  readonly state: StoryLantern;
  private takenAt: number;

  /** Lit in `holder`'s hands. */
  constructor(
    private readonly arena: RaidArena,
    holder: Fighter,
    /** Seconds it burns on the ground. */
    private readonly fallen: number,
  ) {
    this.state = { x: holder.x, y: holder.y, held: holder.id };
    this.takenAt = arena.time;
    arena.raid.story!.lantern = this.state;
    this.shine();
  }

  /** It hangs: nothing knocks it down any more. */
  get hung() {
    return !!this.state.hung;
  }
  /** Who carries it, if anyone does. */
  get bearer(): Fighter | undefined {
    const { held } = this.state;
    return held === undefined
      ? undefined
      : this.arena.heroes().find((p) => p.id === held);
  }
  /** Whether a spot stands in its light. */
  lights(p: Point) {
    return Math.hypot(p.x - this.state.x, p.y - this.state.y) < LIGHTS_ON.light;
  }

  /** It is in `p`'s hands now. */
  take(p: Fighter) {
    Object.assign(this.state, { held: p.id, x: p.x, y: p.y });
    delete this.state.outAt;
    delete this.state.lasts;
    this.takenAt = this.arena.time;
  }
  /** A swipe from `from` knocks it out of its bearer's hands. */
  knock(from: Point) {
    const p = this.bearer;
    if (!p || this.arena.time - this.takenAt < LIGHTS_ON.grip) return;
    const far = Math.hypot(p.x - from.x, p.y - from.y) || 1;
    this.fall({
      x: p.x + ((p.x - from.x) / far) * LIGHTS_ON.knock,
      y: p.y + ((p.y - from.y) / far) * LIGHTS_ON.knock,
    });
  }
  private fall(at: Point) {
    Object.assign(this.state, onCourt(at), {
      outAt: this.arena.time + this.fallen,
      lasts: this.fallen,
    });
    delete this.state.held;
  }
  hang(post: Point) {
    Object.assign(this.state, post, { hung: true });
    delete this.state.held;
  }

  /** This tick: it goes with its bearer, or falls with them. False once it is out. */
  step(): boolean {
    const p = this.bearer;
    if (p && p.hp > 0) Object.assign(this.state, { x: p.x, y: p.y });
    else if (this.state.held !== undefined) this.fall(this.state);
    if (this.state.outAt !== undefined && this.arena.time >= this.state.outAt) {
      this.putOut();
      return false;
    }
    this.shine();
    return true;
  }
  /** Its light, where it is now. */
  private shine() {
    const { raid, time } = this.arena;
    raid.lights = [
      ...(raid.lights ?? []).filter((l) => !l.carried && l.until > time),
      {
        x: this.state.x,
        y: this.state.y,
        radius: LIGHTS_ON.light,
        // Renewed each tick, for as long as it burns.
        until: time + 1,
        carried: true,
      },
    ];
  }
  /** Gone, and its light with it. */
  putOut() {
    const { raid } = this.arena;
    raid.lights = (raid.lights ?? []).filter((l) => !l.carried);
    delete raid.story!.lantern;
  }
}
