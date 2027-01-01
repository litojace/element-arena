/**
 * What the film really stages at its cuts: where everybody and everything was
 * when last seen, against where it is when seen again. Whoever isn't staged in
 * a shot has the time of that shot to get somewhere else.
 */
export interface Spot {
  x: number;
  y: number;
  up: number;
}
/** One of the cast, or a thing, at one moment. Ways are the room's, not the
 *  picture's, so that two cameras can be compared. */
export interface Standing {
  who: string;
  /** None while somebody holds it. */
  at?: Spot;
  heldBy?: string;
  /** In degrees on the map: 0 is right, 90 toward us, 180 left. */
  faces?: number;
  /** Anything else that may not change over a cut: sits, a lamp's state. What
   *  only one of two shots tells isn't held to anything. */
  is?: Readonly<Record<string, string>>;
  /** What there may be more or less of, 0 to 1. */
  much?: Readonly<Record<string, number>>;
  /** The side it is drawn from, and how shut its eyes are, 0 to 1. */
  side?: string;
  shut?: number;
  /** Its eyes, in words: told, not held to anything. */
  eyes?: string;
  /** Its bent arms, in degrees from straight down: held to each other only at
   *  a cut, from the same side. */
  arms?: Readonly<Record<string, { upper: number; fore: number }>>;
}
export interface StagedShot {
  shot: string;
  /** In seconds of the film. */
  from: number;
  to: number;
  start: readonly Standing[];
  end: readonly Standing[];
}
export interface Jump {
  who: string;
  from: string;
  to: string;
  /** Seconds in which nobody saw it; 0 at a cut from one to the other. */
  unseen: number;
  what: string;
  /** `impossible`: at a cut, or farther than it can run in that time.
   *  `untold`: possible, but nobody saw it happen. */
  kind: "impossible" | "untold";
}
/** In champion's heights: what a cut hides, and how fast one runs. */
export const HIDDEN = 0.15,
  RUNS = 1.2;
/** So much more or less, and so many degrees, are seen over a cut. */
const MORE = 0.15,
  BENT = 45,
  /** (A figure is drawn from four sides only, 90° apart.) */
  TURNED = 60;
/** A frame or two is a cut. */
const CUT = 0.1;

const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y, a.up - b.up);
const spot = ({ x, y, up }: Spot) =>
  `${x.toFixed(2)}, ${y.toFixed(2)}${up > 0.01 ? `, ${up.toFixed(2)} up` : ""}`;

/** 0 to 180; none if either way isn't told. */
const turnOf = ({ faces: a }: Standing, { faces: b }: Standing) =>
  a === undefined || b === undefined
    ? 0
    : Math.abs(((((b - a) % 360) + 540) % 360) - 180);
const WAYS = ["right", "us", "left", "away"] as const;
const wayOf = ({ faces = 0 }: Standing) =>
  WAYS[((Math.round(faces / 90) % 4) + 4) % 4];

function changes(was: Standing, now: Standing, unseen: number) {
  const cut = unseen < CUT,
    found: Pick<Jump, "what" | "kind">[] = [],
    kind = cut ? "impossible" : "untold";
  if (was.heldBy !== now.heldBy) {
    const by = (it: Standing) => (it.heldBy ? `held by ${it.heldBy}` : "free");
    found.push({ kind, what: `${by(was)}, then ${by(now)}` });
  }
  if (was.at && now.at) {
    const way = far(was.at, now.at);
    if (way > HIDDEN)
      found.push({
        kind: way > HIDDEN + RUNS * unseen ? "impossible" : kind,
        what: `${way.toFixed(2)} away: ${spot(was.at)}, then ${spot(now.at)}`,
      });
  }
  const turned = turnOf(was, now);
  if (turned > TURNED)
    found.push({
      kind,
      what: `turned ${turned.toFixed(0)}°: faces ${wayOf(was)}, then ${wayOf(now)}`,
    });
  for (const [name, is] of Object.entries(now.is ?? {})) {
    const before = was.is?.[name] ?? is;
    if (before !== is)
      found.push({ kind, what: `${name}: ${before}, then ${is}` });
  }
  for (const [name, much] of Object.entries(now.much ?? {})) {
    const before = was.much?.[name] ?? 0;
    if (Math.abs(much - before) > MORE)
      found.push({
        kind,
        what: `${name} ${before.toFixed(2)}, then ${much.toFixed(2)}`,
      });
  }
  if (cut && turned <= TURNED) found.push(...armChanges(was, now));
  return found;
}
const armChanges = (was: Standing, now: Standing) =>
  Object.entries(now.arms ?? {}).flatMap(([name, { upper, fore }]) => {
    const before = was.arms?.[name];
    if (!before) return [];
    const most = Math.max(
      Math.abs(upper - before.upper),
      Math.abs(fore - before.fore),
    );
    if (most <= BENT) return [];
    return [
      {
        kind: "impossible" as const,
        what: `${name} ${before.upper.toFixed(0)}/${before.fore.toFixed(0)}°, then ${upper.toFixed(0)}/${fore.toFixed(0)}°`,
      },
    ];
  });
export function jumpsIn(shots: readonly StagedShot[]): Jump[] {
  const seen = new Map<string, { it: Standing; shot: string; till: number }>();
  return shots.flatMap(({ shot, from, to, start, end }) => {
    const jumps = start.flatMap((now) => {
      const last = seen.get(now.who);
      if (!last) return [];
      const unseen = Math.max(0, from - last.till);
      return changes(last.it, now, unseen).map((it) => ({
        ...{ who: now.who, from: last.shot, to: shot, unseen },
        ...it,
      }));
    });
    for (const it of [...start, ...end])
      seen.set(it.who, { it, shot, till: to });
    return jumps;
  });
}
export const jumpTold = ({ who, from, to, unseen, what, kind }: Jump) =>
  `${kind === "impossible" ? "JUMP  " : "untold"} ${from} to ${to}, ${who}, ${unseen < CUT ? "at the cut" : `${unseen.toFixed(1)} s unseen`}: ${what}`;
