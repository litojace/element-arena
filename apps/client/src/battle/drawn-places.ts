import {
  type Fighter,
  RULES,
  type Snapshot,
  type Vec,
} from "../../../../packages/shared/src/index";
import { local, myId, state } from "../app/app-state";
import { EndSlides } from "./end-slide";
import { PredictedDraw } from "./predicted-draw";
import { drawnSelf, remoteFrames } from "./scene-deps";

/**
 * Where each fighter is drawn, frame by frame: yours between its prediction
 * steps, the others played back a little behind the server, and whoever the
 * round's last blow knocked away sliding to where it lands. Moved out of
 * arena-scene.ts as it was.
 */
export class DrawnPlaces {
  /** Where this frame draws everyone, by id. */
  readonly at = new Map<string, Vec>();
  /** Your own fighter drawn between its prediction steps (predicted-draw.ts). */
  readonly self = new PredictedDraw(1000 / RULES.tick);
  /** The bodies knocked away by the blow that ended the round (end-slide.ts). */
  private endSlides = new EndSlides();

  /** A round ended, or began: `pushes`, whom its last hits knocked away. */
  endPushes(next: Snapshot, pushes?: ReadonlyMap<string, unknown>) {
    this.endSlides.clear();
    for (const p of next.players) {
      const slides = pushes?.has(p.id) || remoteFrames.pending(p.id),
        drawn = slides && this.at.get(p.id);
      if (drawn) this.endSlides.begin(p.id, drawn, p);
    }
  }
  /** How far a pushed fighter's body has slid, for what rides on it. */
  slidBy(id: string) {
    return state?.phase === "playing"
      ? remoteFrames.slid(id)
      : this.endSlides.slid(id);
  }
  /** What `slidBy` reads once its body is where a new hit struck, at `spot`. */
  slidAt(id: string, spot: Vec) {
    return state?.phase === "playing"
      ? remoteFrames.slidAt(id, spot)
      : this.endSlides.slidAt(id, spot);
  }
  /** Is a push of this fighter being drawn now? */
  beingPushed(id: string) {
    return state?.phase === "playing"
      ? remoteFrames.sliding(id)
      : this.endSlides.sliding(id);
  }
  /** The room's time everyone but you is drawn at (s). */
  othersTime() {
    return state!.phase === "playing"
      ? remoteFrames.lastSampleTime
      : state!.time;
  }
  /** Moves a fighter to where this frame draws it (`at`). `clock`: the
   * fight's own, which a hit-stop holds; `sampledAt`: the page's. */
  place(
    p: Fighter,
    stopped: boolean,
    delta: number,
    sampledAt: number,
    clock: number,
  ) {
    const live = state!.phase === "playing";
    let pos = this.at.get(p.id);
    if (!live) pos = this.endSlides.drawn(p.id, p, clock);
    else if (!pos) pos = { x: p.x, y: p.y };
    const interpolated =
      p.id !== myId && live ? remoteFrames.sample(p.id, sampledAt) : undefined;
    const predicted =
      p === local && live ? this.self.sample(sampledAt) : undefined;
    if (stopped || !live) {
      // Hit-stop: hold everyone in place for a few frames. Out of play:
      // where the snapshot has them, or sliding there.
    } else if (interpolated) {
      pos.x = interpolated.x;
      pos.y = interpolated.y;
      p.angle = interpolated.angle;
    } else if (predicted) {
      pos.x = predicted.x;
      pos.y = predicted.y;
    } else {
      const factor = 1 - Math.exp(-delta / 30);
      pos.x += (p.x - pos.x) * factor;
      pos.y += (p.y - pos.y) * factor;
    }
    this.at.set(p.id, pos);
    if (p.id === myId && live) {
      drawnSelf.push({ t: sampledAt, x: pos.x, y: pos.y });
      if (drawnSelf.length > 150) drawnSelf.splice(0, 30);
    }
  }
}
