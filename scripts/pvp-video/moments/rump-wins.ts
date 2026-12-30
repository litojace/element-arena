/**
 * Wombolder, nearly out, wins with its rump or its rush ("It fights with its
 * butt"): the last blow is Rump Bump or Burrow Rush, never the ultimate.
 */
import {
  apart,
  eventsOf,
  lastBlow,
  other,
  seatOf,
  seconds,
  share,
  tooWide,
  viewOf,
  type Finder,
  type Found,
  type Round,
} from "./tape.ts";

const HERO = "wombolder";
const LAST = ["rump-bump", "burrow-rush"];
const ULT = "landslide";
/** An ultimate that lands this soon before the end won it, not the rump (s). */
const ULT_NEAR = 4;
const LOW = 0.3;
/** The rival comes in over this long before the end (s). */
const COMES = 2.5;

function find(round: Round): Found | null {
  const womb = seatOf(round, HERO);
  const rival = other(womb);
  const blow = lastBlow(round);
  if (round.winner !== womb || !blow || !LAST.includes(blow.abilityId ?? ""))
    return null;
  const now = share(round, blow.tick, womb);
  if (now > LOW) return null;
  const hits = eventsOf(round).filter(
    (e) =>
      e.kind === "hit" &&
      e.source === round.ids[womb] &&
      LAST.includes(e.abilityId ?? "") &&
      (e.value ?? 0) > 0,
  );
  const thrown = hits.map((h) => {
    const a = round.ticks[Math.max(0, h.tick - 1)].at[rival];
    const b =
      round.ticks[Math.min(round.ticks.length - 1, h.tick + seconds(0.4))].at[
        rival
      ];
    return Math.round(Math.hypot(b.x - a.x, b.y - a.y));
  });
  // How far behind it was at its worst.
  const behind = Math.max(
    ...round.ticks.map(
      (_, i) => share(round, i, rival) - share(round, i, womb),
    ),
  );
  const comes =
    apart(round.ticks[Math.max(0, blow.tick - seconds(COMES))]) -
    apart(round.ticks[blow.tick]);
  const ultWon = eventsOf(round).some(
    (e) =>
      e.kind === "hit" &&
      e.abilityId === ULT &&
      e.source === round.ids[womb] &&
      e.tick >= blow.tick - seconds(ULT_NEAR),
  );
  const view = viewOf(round, blow.tick - seconds(16), blow.tick);
  const length = round.ticks.length / seconds(1);
  return {
    score:
      40 * (LOW - now) +
      60 * Math.min(0.4, behind) +
      3 * Math.min(hits.length, 5) +
      Math.max(0, Math.min(comes, 300)) / 20 +
      (blow.abilityId === "rump-bump" ? 8 : 0) -
      (ultWon ? 30 : 0) -
      tooWide(view) -
      Math.max(0, 12 - length) * 2,
    marks: { firstBump: hits[0].tick, end: blow.tick },
    facts: {
      now: +now.toFixed(2),
      rivalAtTwoSecondsBefore: +share(
        round,
        Math.max(0, blow.tick - seconds(2)),
        rival,
      ).toFixed(2),
      behind: +behind.toFixed(2),
      ultWon: ultWon ? 1 : 0,
      hits: hits.map((h) => h.tick),
      hitBy: hits.map((h) => h.abilityId).join(" "),
      thrown,
      comes: Math.round(comes),
      lastBlow: blow.abilityId!,
      length: +length.toFixed(1),
      view,
    },
  };
}
export const rumpWins: Finder = { hero: HERO, find };
