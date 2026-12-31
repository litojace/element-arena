import { heardAt } from "../battle-sounds";
import type { GameAudio } from "./game-audio";
import type { PitchSoundId } from "./pitch-sounds";
import { PitchTracker, type BallMoment, type PitchCue } from "./pitch-tracker";

/**
 * Orb Ball on the Plaza, as you hear it: yours first, the bots' under it, and
 * all of it only from the pitch or right beside it.
 */

export const PITCH_MIX = {
  /** As it is this near (px), gone at this far, evenly in dB between: half
   * the pitch away is about 10 dB down, the Plaza beyond it hears nothing. */
  near: 90,
  far: 640,
  /** How far down the farthest is before it is nothing (dB). */
  drop: 22,
  /** Somebody else's touch, and a pitch bot's, against yours. (A bot that
   * keeps goal is heard as somebody: a shot it stops is news.) */
  others: 0.65,
  bots: 0.45,
  /** From this speed on (px/s) a kick is a shot; a dribble's push is under
   * it, a bot's shot 600 and yours 860. */
  hard: 450,
  /** The full weight of a shot (px/s). */
  full: 860,
  /** At most this many of others' in this long (s). */
  most: 2,
  within: 0.25,
  /** A sound of others' again, no sooner than this (s). */
  gap: 0.09,
} as const;

export interface PitchEar {
  x: number;
  y: number;
  /** Your walker's id. */
  me: number | null;
  isBot(id: number): boolean;
}

export class PitchAudio {
  private tracker = new PitchTracker();
  private clock = 0;
  /** When others' last few were heard. */
  private recent: number[] = [];

  constructor(private game: GameAudio) {}

  /** The ball `dt` seconds on (null: you are away from it). */
  observe(ball: BallMoment | null, dt: number, ear: PitchEar) {
    this.clock += dt;
    const cue = this.tracker.observe(ball, dt);
    if (cue) this.play(cue, ear);
  }
  /** A goal, as the server says it (with the GOAL! sign). */
  goal(at: { x: number; y: number }, ear: { x: number; y: number }) {
    const near = nearness(at, ear);
    if (near > 0) this.start("goal", at, ear, near, 3);
  }
  /** Out of the Plaza, or it is covered. */
  quiet() {
    this.tracker.reset();
    this.recent = [];
  }

  private play(cue: PitchCue, ear: PitchEar) {
    const near = nearness(cue.at, ear);
    if (near <= 0) return;
    const yours = cue.by !== null && cue.by === ear.me;
    if (!yours && !this.room()) return;
    const { part, force } = partOf(cue),
      whose = yours || cue.what === "post" ? 1 : othersLevel(cue, ear);
    this.start(part, cue.at, ear, near * whose * force, yours ? 2 : 1);
  }
  /** Is there room for one more of others'? Then it is taken. */
  private room() {
    this.recent = this.recent.filter((t) => this.clock - t < PITCH_MIX.within);
    if (this.recent.length >= PITCH_MIX.most) return false;
    this.recent.push(this.clock);
    return true;
  }
  private start(
    part: PitchSoundId,
    at: { x: number; y: number },
    ear: { x: number; y: number },
    volume: number,
    priority: 1 | 2 | 3,
  ) {
    this.game.play(
      { sheet: "pitch", part },
      {
        key: priority === 1 ? "pitch:others" : `pitch:${part}`,
        gap: PITCH_MIX.gap,
        priority,
        pan: heardAt(at, ear).pan,
        volume,
      },
    );
  }
}

const othersLevel = ({ what, by }: PitchCue, ear: PitchEar) =>
  what === "kick" && ear.isBot(by!) ? PITCH_MIX.bots : PITCH_MIX.others;

/** 1 beside you, down evenly in dB, 0 out of earshot. */
export function nearness(
  at: { x: number; y: number },
  ear: { x: number; y: number },
) {
  const { near, far, drop } = PITCH_MIX,
    way = Math.hypot(at.x - ear.x, at.y - ear.y);
  if (way >= far) return 0;
  const k = Math.max(0, (way - near) / (far - near));
  return 10 ** ((-drop * k) / 20);
}

/** Which sound, and how much of it for how fast the ball went. */
export function partOf({ what, speed }: PitchCue): {
  part: PitchSoundId;
  force: number;
} {
  const { hard, full } = PITCH_MIX;
  if (what !== "kick")
    return { part: what, force: 0.5 + 0.5 * Math.min(1, speed / hard) };
  if (speed < hard)
    return { part: "kick-light", force: 0.45 + 0.55 * (speed / hard) };
  const more = Math.min(1, (speed - hard) / (full - hard));
  return { part: "kick-hard", force: 0.7 + 0.3 * more };
}
