/**
 * What the last seconds of a real free-for-all are worth on film, for
 * last-standing-search.ts: which big moments it has, how long one waits for the
 * next, whether an upright picture can hold it, and how close the win was.
 */
export type What = "ko" | "ult" | "trap" | "orb" | "combo";
export type Moment = {
  /** Seconds since the round began. */
  t: number;
  what: What;
  /** Whose moment it is (its seat), and whose loss, if anybody's. */
  who?: string;
  whom?: string;
  /** The ability, trap or orb it came from. */
  by: string;
  /** Damage or healing. */
  value?: number;
};
/** Who still stands at a tick, and where. */
export type Standing = { id: string; x: number; y: number; hp: number }[];

export type Round = {
  /** The last knock-out (s), and who is left with what share of its health. */
  won: number;
  winner: string;
  left: number;
  moments: Moment[];
  /** Every tick from the start of the round. */
  standing: Standing[];
};
export type Stretch = {
  from: number;
  worth: number;
  /** The longest wait for a big moment (s). */
  longest: number;
  /** Share of it that an upright picture at the wide camera cannot hold. */
  off: number;
  moments: Moment[];
};

/** Seconds from its first frame to the last knock-out. */
export const LONG = { least: 9, most: 12, step: 0.5 };
/** The longest wait for the next big moment (s). */
export const WAIT = 3;
/** Two knock-outs nearer than this read as one (s). */
const APART = 0.7;
/** World units the wide camera shows, less a fighter's own size. */
const SEES = { wide: 450, high: 700 };
/** The winner's share of health that is a sliver. */
const SLIVER = 0.25;

const span = (of: number[]) => Math.max(...of) - Math.min(...of);
const together = (at: Standing) =>
  span(at.map((s) => s.x)) <= SEES.wide &&
  span(at.map((s) => s.y)) <= SEES.high;
/** The last two are both in the picture; with more, one may be off on its own. */
export const holds = (at: Standing) =>
  at.length < 2 ||
  together(at) ||
  (at.length > 2 && at.some((one) => together(at.filter((s) => s !== one))));

/** What it is worth filmed from `from` on; undefined: it misses a must. */
export function worthOf(
  round: Round,
  from: number,
  tick: number,
): Stretch | undefined {
  const { won, left, standing } = round;
  const moments = round.moments.filter((m) => m.t >= from && m.t <= won);
  const outs = moments.filter((m) => m.what === "ko");
  if (outs.length < 3) return undefined;
  const at = [from, ...moments.map((m) => m.t), won],
    longest = Math.max(...at.slice(1).map((t, i) => t - at[i]));
  if (longest > WAIT) return undefined;
  if (outs.some((m, i) => i && m.t - outs[i - 1].t < APART)) return undefined;
  const ticks = standing.slice(Math.round(from * tick), Math.round(won * tick)),
    off = ticks.filter((s) => !holds(s)).length / ticks.length;
  const n = (what: What) => moments.filter((m) => m.what === what).length,
    kinds = new Set(moments.map((m) => m.by)).size;
  // The one who wins was the weaker of the last two when it came down to them.
  const two = standing[Math.ceil(outs.at(-2)!.t * tick) + 1] ?? [],
    behind =
      two.length === 2 &&
      two.find((s) => s.id === round.winner)!.hp <
        Math.min(...two.filter((s) => s.id !== round.winner).map((s) => s.hp));
  const worth =
    10 * Math.max(0, 1 - left / SLIVER) +
    (behind ? 5 : 0) +
    2.5 * Math.min(3, n("ult")) +
    2 * Math.min(3, n("trap")) +
    1.5 * Math.min(2, n("orb")) +
    0.8 * Math.min(8, kinds) +
    // Different fighters get the knock-outs.
    2 * new Set(outs.map((m) => m.who)).size +
    // A trap got one: nobody else has that.
    3 * outs.filter((m) => m.by.startsWith("hazard")).length -
    14 * off -
    3 * Math.max(0, longest - 2);
  return { from, worth, longest, off, moments };
}

/** The best start for the round's last seconds. */
export function best(round: Round, tick: number): Stretch | undefined {
  let top: Stretch | undefined;
  for (let long = LONG.least; long <= LONG.most; long += LONG.step) {
    const from = round.won - long;
    if (from < 1.5) break;
    const one = worthOf(round, from, tick);
    if (one && (!top || one.worth > top.worth)) top = one;
  }
  return top;
}
