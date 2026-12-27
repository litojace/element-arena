/**
 * The picture for an Orb Ball take (plaza-direct.ts): one slow, eased move
 * at a time (the owner, 26 Dec: "nhanh quá nên bị rối"). Our player and the
 * ball together; a little closer while they carry it; and, well before the
 * kick, out to the span from them to past the goal, where the shot, a save,
 * the net and the GOAL! sign all happen in one still picture.
 */
import { PAGE, PART } from "./plan";
import type { OrbPlayer, P } from "./tools/orb-player";

/** A move settles in about three of these (s). */
const EASE = 0.36;
/** The move to the goal starts this long before the kick (s). */
const EARLY = 0.8;
const MOUTH_Y = 900;

/** One value on its way to another, starting and stopping gently. */
export class Eased {
  private speed = 0;
  constructor(
    public at: number,
    /** Settles in about three of these (s). */
    private ease = EASE,
  ) {}
  /** Already on its way: here, and this fast (px/s). */
  enter(at: number, speed: number) {
    this.at = at;
    this.speed = speed;
  }
  to(goal: number, dt: number) {
    const w = 2 / this.ease,
      x = w * dt,
      k = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x),
      off = this.at - goal,
      push = (this.speed + w * off) * dt;
    this.speed = (this.speed - w * push) * k;
    this.at = goal + (off + push) * k;
    return this.at;
  }
}

export class OrbCamera {
  private x?: Eased;
  private y?: Eased;
  private zoom = new Eased(1);
  constructor(
    private player: OrbPlayer,
    private closer: number,
    private below: number,
    /** From `at` (s, the player's clock) the picture is of the cheer. */
    private cheer?: { at: number; on: P; zoom: number },
    /** Till then the picture is this far out. */
    private wide?: { until: number; zoom: number },
  ) {
    if (wide) this.zoom.at = wide.zoom;
  }
  /** `viewW`: the page's width in the world at zoom 1 (px). */
  look(t: number, dt: number, me: P, ball: P, mine: boolean, viewW: number) {
    const { aim, carry } = this.player.shot,
      right = aim[0] > 2280,
      dir = right ? 1 : -1,
      line = right ? 2580 : 1980,
      { since, kicks } = this.player,
      shooting =
        kicks.length > 0 || (since !== null && t - since >= carry - EARLY);
    let want = {
      x: (me[0] + ball[0]) / 2 + (mine ? dir * 45 : 0),
      y: (me[1] + ball[1]) / 2,
      zoom: mine ? this.closer : 1,
    };
    if (shooting) {
      const from = me[0] - dir * 105,
        to = line + dir * 95,
        shown = (viewW * PART.width) / PAGE.width;
      want = {
        x: (from + to) / 2,
        y: (me[1] + MOUTH_Y) / 2,
        zoom: Math.min(1, shown / Math.abs(to - from)),
      };
    }
    const { cheer, wide } = this;
    if (wide && t < wide.until) want.zoom = wide.zoom;
    if (cheer && t >= cheer.at)
      want = { x: cheer.on[0], y: cheer.on[1], zoom: cheer.zoom };
    this.x ??= new Eased(want.x);
    this.y ??= new Eased(want.y + this.below);
    return {
      over: [this.x.to(want.x, dt), this.y.to(want.y + this.below, dt)] as P,
      zoom: this.zoom.to(want.zoom, dt),
    };
  }
}
