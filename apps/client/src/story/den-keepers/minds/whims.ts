/**
 * What one does where it is (docs/den-keepers.md, "Never still for long"):
 * something new a few seconds after the last, never the same twice running,
 * and only what it has the room for; or what something else calls for.
 */
import { lasts, momentsOf, type KeeperAct } from "../habits";
import { overlap } from "../rooms/fits";
import { restingView, type Slot } from "../rooms/slots";
import type { Box } from "../rooms/types";
import { turnsIn } from "../moves/gaits";
import { roomFor, type Sight } from "../sight";
import type { BodyId } from "../who";
import { between, cueSoon, isFree, type Life, type Random } from "./life";
import { NATURES } from "./natures";

/** It does something with what is at hand, or by itself. */
export interface Doing {
  kind: "act";
  id: BodyId;
  does: string;
  /** What it turns to first. */
  x?: number;
  /** The object it plays with. */
  with?: string;
}
/** A cue nobody could take in time is let go, ms. */
const TOO_LATE = 2600;
/** So long a whim waits for the others to be done, ms. */
const PATIENT = 800;
/** How many of its last acts it doesn't repeat. */
const REMEMBERS = 2;

const viewOf = (life: Life) => restingView(life.at, life.home?.id);
/** How long an act of its takes where it is, ms. */
export const takes = (life: Life, does: string) => lasts(actsOf(life)[does]);
const actsOf = (life: Life) => momentsOf(life.id, viewOf(life)).acts;
export const greetingOf = (life: Life) =>
  momentsOf(life.id, viewOf(life)).greets;

/** How far out of its place an act goes. */
const reached = ({ box }: Slot, { reach }: KeeperAct): Box =>
  reach
    ? [box[0] - reach.side, box[1] - reach.up, box[2] + reach.side, box[3]]
    : box;

/** Begin an act: it is busy with it, and quiet a while after. */
export function begin(
  life: Life,
  does: string,
  now: number,
  random: Random,
  more: { x?: number; with?: string } = {},
): Doing {
  const act = actsOf(life)[does];
  if (!act)
    throw new Error(
      `den keepers: ${life.id} can't "${does}" as ${viewOf(life)}`,
    );
  life.busy = now + lasts(act) + (more.x === undefined ? 0 : turnsIn(life.id));
  quiet(life, life.busy, random);
  life.did = [does, ...life.did].slice(0, REMEMBERS);
  return { kind: "act", id: life.id, does, ...more };
}
/** Quiet for a while from `from`. */
export const quiet = (life: Life, from: number, random: Random) => {
  life.stirs = from + between(NATURES[life.id].quiet, random) * 1000;
};
export const can = (life: Life, does: string) => does in actsOf(life);

/** Its next act of its own will, with room for it among `others`. */
function whim(
  life: Life,
  sight: Sight,
  others: readonly Box[],
  random: Random,
): string {
  const able = Object.entries(actsOf(life)).filter(
      ([, act]) =>
        !act.cue &&
        (!act.reach ||
          (roomFor(sight, reached(life.at, act)) &&
            !others.some((o) => overlap(o, reached(life.at, act))))),
    ),
    names = able.map(([name]) => name),
    fresh = names.filter((n) => !life.did.includes(n)),
    another = names.filter((n) => n !== life.did[0]),
    from = [fresh, another, names].find((list) => list.length);
  return from ? from[Math.floor(random() * from.length)] : greetingOf(life);
}

/**
 * What it does now, if it is time: its cue first, else a whim, which waits a
 * little while the den is `full` of doings.
 */
export function doing(
  life: Life,
  now: number,
  sight: Sight,
  others: () => readonly Box[],
  random: Random,
  full: boolean,
  /** It waits till the others are done, and lets a cue go that can't wait. */
  strict: boolean,
): Doing | undefined {
  life.cues = life.cues.filter((c) => now - c.at < TOO_LATE);
  if (!isFree(life, now) || (full && strict)) return undefined;
  const cue = life.cues.find((c) => c.at <= now && can(life, c.does));
  if (cue) {
    life.cues = life.cues.filter((c) => c !== cue);
    return begin(life, cue.does, now, random, { x: cue.x });
  }
  // One that is coming up isn't spoilt by a whim.
  if (now < life.stirs || cueSoon(life, now)) return undefined;
  if (full && now < life.stirs + PATIENT) return undefined;
  return begin(life, whim(life, sight, others(), random), now, random);
}
