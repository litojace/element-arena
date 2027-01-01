/** What everybody does whatever the shot: breathe, blink, move their tail a
 *  little, and speak their lines with mouth, head and body. */
import type { CharacterId } from "@arena/shared";
import { alive, blinks } from "../../../engine/acting";
import { atLeastShut } from "../../../engine/held-lids";
import { inMood } from "../../../engine/mood-mouths";
import type { Mouth } from "../../../engine/talking-heads";
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import type { Actor } from "../cast/actors";
import { DRAWN_SHUT } from "./eyes-shut";
import type { Moment } from "./moment";
import { goneBefore } from "./uncut";

/** Each one's own breath: how quick, how deep, and how far its tail goes. */
const OWN: Partial<
  Record<
    CharacterId,
    { pace: number; deep: number; tail: number; low?: number }
  >
> = {
  voltkit: { pace: 2.6, deep: 0.9, tail: 6 },
  pyranda: { pace: 3, deep: 0.8, tail: 5 },
  mossloth: { pace: 1.3, deep: 1, tail: 0 },
  // (Its tail only goes outward: its light must not go behind its body.)
  cindrake: { pace: 2.8, deep: 1, tail: 3, low: 3 },
};
/** Between two blinks, in seconds. */
const BLINKS = { least: 1.7, most: 3.6 } as const;
/** When somebody blinks in a shot: always the same. (Where a
 *  look tells something they stare instead: look-lost.ts sees to it.) */
function blinksOf(id: CharacterId, shot: number, lasts: number) {
  const luck = rng(shot * 31 + id.length * 7 + id.charCodeAt(0)),
    at: number[] = [];
  let t = 0.5 + 1.6 * luck();
  while (t < lasts - 0.25) {
    at.push(t);
    t += BLINKS.least + (BLINKS.most - BLINKS.least) * luck();
  }
  return at;
}
/** Mouths that say something: a still has them, one who is quiet hasn't. */
const SPEAKING: ReadonlySet<NonNullable<Actor["mouth"]>> = new Set<Mouth>([
  "open",
  "small",
  "agape",
]);
/** The mouth of what it says just now, in its mood; none while it is quiet. */
export function saidBy(it: Actor, { t, speaks }: Moment) {
  const said = speaks(t, it.id);
  return said && inMood(said, it.mood ?? "normal");
}

export function lives(it: Actor, shot: number, moment: Moment): Actor {
  const { t, lasts, lines } = moment,
    breathes = goneBefore(shot) + t,
    own = OWN[it.id];
  if (!own) throw new Error(`Shot ${shot}: nobody told how ${it.id} breathes`);
  const hasLine = lines.some(({ who }) => who === it.id),
    talks = moment.effort(it.id),
    quiet =
      hasLine && it.mouth && it.mouth !== "own" && SPEAKING.has(it.mouth)
        ? (it.whenQuiet ?? "shut")
        : it.mouth;
  const shuts = blinks(t, blinksOf(it.id, shot, lasts), 0.18);
  return {
    ...it,
    mouth: saidBy(it, moment) ?? quiet,
    sways: it.sways ?? {
      ...{
        t: breathes,
        by: (then) =>
          own.tail * Math.sin(then * 1.7 + it.id.length) - (own.low ?? 0),
      },
    },
    act(s) {
      const { stage, lids } = atLeastShut(s, 0);
      it.act?.(stage);
      alive(s, breathes + it.id.length, own.pace, own.deep);
      s.p.head.y -= 1.3 * talks;
      s.p.head.rotation += s.side * 0.025 * talks * Math.sin(t * 7.3);
      s.squash(1 - 0.012 * talks, 1 + 0.016 * talks);
      if (shuts && !it.stares && !DRAWN_SHUT.has(it.mood))
        s.shut(Math.max(shuts, lids()));
    },
  };
}
