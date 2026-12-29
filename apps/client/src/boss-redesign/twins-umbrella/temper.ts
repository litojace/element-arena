// The umbrellas' anger is the one the twins have had (../twins/temper.ts), and
// how each stands: Fizz hops on her crook, Crackle keeps his in his puddle.
import { twinIdle, type TwinCue, type TwinPose } from "../../boss-vector-twins";
import { smooth } from "../kit/color";
import { TEMPER as KEPT, type TwinTemper } from "../twins/temper";
import type { JoinCue } from "../twins/skeleton";
import { act, caughtOut, dartAlong } from "./attacks";
import { leanTogether } from "./finale";
import { hookInto, leanIn, standOn, type Umbrella } from "./stance";

const WHITE = 0xffffff,
  /** Honey under gold turns deeper, for the gold to stand out on it. */
  AMBER = 0xffc987;
/** A twin that is down is half gone; a solid thing would show its pole, so it is whole by then. */
const WHOLE = 0.5;
/** How high Fizz hops, how often (rad/s), and how much higher in the last chapter, as it turns. */
const HOPS = { high: 9, pace: 4.2, angry: 0.25 };
/** How far into reaching for her he snaps shut. */
const SHUTS = 0.3;

const holdOf = (c: TwinCue): Umbrella["hold"] =>
  c.dead || c.down ? "folded" : c.exposed || c.stagger ? "blown" : "own";
/** Are they holding on to each other for an attack? */
export const linking = (c: JoinCue) =>
  !c.dead && !c.down && !c.exposed && !c.stagger && (c.tied ?? 0) > 0;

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
      pulses: !c.reduced,
      hop: 0,
      quiver: 0,
      charged: 0,
      dart: 0,
      splash: Infinity,
      puddle: c.twin ? 1 - (c.stance?.sunk ?? (c.dead || c.down ? 1 : 0)) : 0,
    };
    q.umbrella = u;
    q.alpha = Math.min(1, q.alpha / WHOLE);
    if (u.hold === "blown" && q.look !== "hurt")
      [q.look, q.mouth] = ["dizzy", "pout"];
    act(q, u, c);
    caughtOut(q, u, c);
    lift(q, u, c);
    if (c.partner && linking(c))
      leanIn(q, u, c.twin, c.partner, smooth(0, 1, c.tied ?? 0));
    standOn(q, c.twin);
    dartAlong(q, u, c);
    const k = smooth(0, 1, c.tied ?? 0);
    if (c.partner && linking(c) && hookInto(q, u, c.partner, k)) {
      // Crackle shuts for it: two open cloths would lie on each other.
      if (c.twin && k > SHUTS) u.hold = "folded";
    }
    leanTogether(q, u, c);
  },
};
/** Off the floor by its own hop and its attack's leap, never into it. */
function lift(q: TwinPose, u: Umbrella, c: TwinCue) {
  // Up in the air it only bobs: there is no floor to hop on.
  if (q.aloft) return;
  const sunk = c.stance?.sunk ?? 0,
    bob = twinIdle(c.twin, c.clock, c.phase, c.reduced).dy,
    leap = Math.max(0, q.dy + (c.stance?.depth ?? 0) * sunk - bob * (1 - sunk)),
    awake = q.gray < 0.5 && !c.exposed && !c.stagger,
    hop =
      c.twin || c.reduced || !awake
        ? 0
        : HOPS.high *
          (1 + (q.phase === 3 ? HOPS.angry * q.turned! : 0)) *
          Math.abs(Math.sin(c.clock * HOPS.pace));
  u.hop = hop;
  q.dy = q.gray > 0.5 ? 0 : leap + hop;
}
