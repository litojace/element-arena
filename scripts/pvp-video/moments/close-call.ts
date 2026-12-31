/**
 * A small fighter and a big one, both nearly out, both with a shot in the air,
 * and one falls ("You're the ref"). The film stops on the shots, so nobody can
 * tell yet who wins.
 */
import {
  apart,
  lastBlow,
  other,
  seconds,
  share,
  tooWide,
  ultBetween,
  ultsApart,
  viewOf,
  type Finder,
  type Found,
  type Round,
  type Seat,
} from "./tape.ts";

const SMALL = ["voltkit", "lumoth", "astrabun", "tidefin", "mystowl"] as const;
const BIG = ["terradon", "sunbara", "wombolder"] as const;
/** Both have at most this much left when the film stops. */
const SLIVER = 0.22;
/** The winner stands with at most this much health. */
const LEFT = 14;
/** The film stops this long before the end at most (s). */
const STOP = 0.8;
/** The story before it (s), and how far ahead counts as leading. */
const STORY = 15;
const AHEAD = 0.06;
/** An ultimate this soon before the end decides it, not the shots (s). */
const ULT_NEAR = 6;
/** Two ultimates nearer than this read as one mess of light (s). */
const ULTS_APART = 1.5;

/** How often the healthier of the two changes between two ticks. */
export function leadChanges(round: Round, from: number, to: number) {
  let leader: Seat | null = null,
    changes = 0;
  for (let t = Math.max(0, from); t <= to; t++) {
    const ahead = share(round, t, 0) - share(round, t, 1);
    if (Math.abs(ahead) < AHEAD) continue;
    const now: Seat = ahead > 0 ? 0 : 1;
    if (leader !== null && now !== leader) changes++;
    leader = now;
  }
  return changes;
}

/** The first tick, soon before the end, with a shot of each in the air. */
export function bothShoot(round: Round, end: number) {
  for (let t = Math.max(0, end - seconds(STOP)); t < end - 2; t++)
    if (round.ids.every((id) => round.ticks[t].shots.includes(id))) return t;
  return null;
}

function find(round: Round): Found | null {
  const blow = lastBlow(round);
  if (!blow || round.winner === null) return null;
  const end = blow.tick;
  if (end < seconds(STORY) || ultBetween(round, end - seconds(ULT_NEAR), end))
    return null;
  const winner = round.winner,
    loser = other(winner);
  const left = Math.ceil(round.ticks[end].hp[winner]);
  const stop = bothShoot(round, end);
  if (left <= 0 || left > LEFT || stop === null) return null;
  const at = [share(round, stop, 0), share(round, stop, 1)];
  if (Math.max(...at) > SLIVER) return null;
  const from = end - seconds(STORY);
  const changes = leadChanges(round, from, stop);
  const behind = Math.max(
    ...round.ticks
      .slice(from, stop)
      .map(
        (_, i) =>
          share(round, from + i, loser) - share(round, from + i, winner),
      ),
  );
  const ults = ultsApart(round, from, end);
  const view = viewOf(round, from, end),
    viewAtStop = viewOf(round, stop - 5, stop + 5);
  return {
    score:
      20 * Math.min(changes, 3) +
      3 * (LEFT - left) +
      // The one who looked beaten stands.
      60 * Math.min(0.4, Math.max(0, behind)) -
      40 * Math.abs(at[0] - at[1]) -
      (ults !== null && ults < ULTS_APART ? 60 : 0) -
      tooWide(view) -
      tooWide(viewAtStop),
    marks: { stop, end },
    facts: {
      left,
      at: at.map((a) => +a.toFixed(2)),
      changes,
      behind: +behind.toFixed(2),
      winner: round.picks[winner],
      lastBlow: blow.abilityId ?? "?",
      ultsApart: ults === null ? "none" : +ults.toFixed(1),
      apart: Math.round(apart(round.ticks[stop])),
      view,
      viewAtStop,
    },
  };
}
export const closeCall: Finder = { heroes: [...SMALL], rivals: [...BIG], find };
