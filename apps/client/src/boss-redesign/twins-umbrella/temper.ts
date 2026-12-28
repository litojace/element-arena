// The umbrellas' anger is the one the twins have had (../twins/temper.ts), and
// how each stands: Fizz hops on her crook, Crackle keeps his in his puddle.
import {
  twinIdle,
  TWINS_SCALE,
  type TwinCue,
  type TwinPose,
} from "../../boss-vector-twins";
import { clamp } from "../kit/color";
import { TEMPER as KEPT, type TwinTemper } from "../twins/temper";
import { leanTogether } from "./finale";
import { hookInto, standOn, type Umbrella } from "./stance";

const WHITE = 0xffffff,
  /** Honey under gold turns deeper, for the gold to stand out on it. */
  AMBER = 0xffc987;
/** A twin that is down is half gone; a solid thing would show its pole, so it is whole by then. */
const WHOLE = 0.5;
/** How high Fizz hops, how often (rad/s), and what an angry one adds. */
const HOPS = { high: 9, pace: 4.2, angry: 1.25 };
/** The attacks that go from one of them to the other. */
const LINKS = new Set(["link-beam", "short-circuit"]);
/** How far into reaching for her he snaps shut. */
const SHUTS = 0.3;
/** Seconds after the cast that they still hang on to each other. */
const LETS_GO = 0.8;

const holdOf = (c: TwinCue): Umbrella["hold"] =>
  c.dead || c.down ? "folded" : c.exposed || c.stagger ? "blown" : "own";
const linking = (c: TwinCue) =>
  !c.dead &&
  !c.down &&
  !c.exposed &&
  !c.stagger &&
  ((!!c.windKind && LINKS.has(c.windKind)) ||
    (!!c.castKind && LINKS.has(c.castKind) && c.castAge < LETS_GO));

export const TEMPER: TwinTemper = {
  ...KEPT,
  // Each chapter has its own cloth.
  tint: () => WHITE,
  gilt: (piece) => (/^fz_cloth_(?!.*gilt)/.test(piece) ? AMBER : WHITE),
  settle(q, c) {
    KEPT.settle(q, c);
    const u: Umbrella = {
      hold: holdOf(c),
      strapped: c.dead,
      puddle: c.twin ? 1 - (c.stance?.sunk ?? (c.dead || c.down ? 1 : 0)) : 0,
    };
    q.umbrella = u;
    q.alpha = Math.min(1, q.alpha / WHOLE);
    if (u.hold === "blown" && q.look !== "hurt")
      [q.look, q.mouth] = ["dizzy", "pout"];
    lift(q, c);
    if (c.partner && linking(c)) {
      const apart = c.partner.x / TWINS_SCALE;
      const k = clamp(c.windup || 1);
      if (hookInto(q, u, apart, k)) {
        // Crackle shuts for it: two open cloths would lie on each other.
        if (c.twin && k > SHUTS) u.hold = "folded";
        return;
      }
    }
    standOn(q, c.twin);
    leanTogether(q, u, c);
  },
};
/** Off the floor by its own hop and its attack's leap, never into it. */
function lift(q: TwinPose, c: TwinCue) {
  const sunk = c.stance?.sunk ?? 0,
    bob = twinIdle(c.twin, c.clock, c.phase, c.reduced).dy,
    leap = Math.max(0, q.dy + (c.stance?.depth ?? 0) * sunk - bob * (1 - sunk)),
    awake = q.gray < 0.5 && !c.exposed && !c.stagger,
    hop =
      c.twin || c.reduced || !awake
        ? 0
        : HOPS.high *
          (q.phase === 3 ? HOPS.angry : 1) *
          Math.abs(Math.sin(c.clock * HOPS.pace));
  q.dy = q.gray > 0.5 ? 0 : leap + hop;
}
