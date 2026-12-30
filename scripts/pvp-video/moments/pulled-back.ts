/**
 * Coilemur drags a runner back again and again, and the runner wins
 * ("Goodbye, goodbye"). Only real pulls count: the skill lands and the runner
 * is carried toward Coilemur.
 */
import { CHARACTERS, ULT_SLOT } from "../../../packages/shared/src/index.ts";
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

const HERO = "coilemur";
/** The two yanks (the ultimate's slow drag is not one). Live Wire also ticks
 * while it holds: its yank is the hit that comes with a burst. */
const LASH = "magnet-lash";
const WIRE = "live-wire";
/** Carried at least this much nearer (world units) within this long (s). */
const CARRIED = 110;
const WITHIN = 0.5;
/** Two pulls nearer than this in time read as one (s). */
const APART = 1.5;

type Pull = { tick: number; away: number; carried: number; by: string };

export function pullsOf(round: Round): Pull[] {
  const lemur = seatOf(round, HERO);
  const runner = other(lemur);
  const pulls: Pull[] = [];
  const events = eventsOf(round);
  const snaps = (tick: number) =>
    events.some(
      (e) => e.tick === tick && e.kind === "burst" && e.abilityId === WIRE,
    );
  for (const e of events) {
    if (e.kind !== "hit" || e.target !== round.ids[runner]) continue;
    if (e.abilityId !== LASH && !(e.abilityId === WIRE && snaps(e.tick)))
      continue;
    const from = apart(round.ticks[Math.max(0, e.tick - 1)]);
    const nearest = Math.min(
      ...round.ticks.slice(e.tick, e.tick + seconds(WITHIN) + 1).map(apart),
    );
    if (from - nearest < CARRIED) continue;
    const last = pulls.at(-1);
    if (last && e.tick - last.tick < seconds(APART)) continue;
    pulls.push({
      tick: e.tick,
      away: Math.round(from),
      carried: Math.round(from - nearest),
      by: e.abilityId!,
    });
  }
  return pulls;
}

/** How much else happens round a pull: other blows, and an ultimate counts as
 * three. A pull under flashes and big words reads as nothing. */
export function clutterAt(round: Round, pull: number) {
  const ults = round.picks.map((id) => CHARACTERS[id].skills[ULT_SLOT].id);
  return eventsOf(round)
    .filter((e) => {
      const since = e.tick - pull;
      if (e.kind === "hit") return since !== 0 && since > -6 && since < 15;
      return (
        e.kind === "cast" &&
        ults.includes(e.abilityId ?? "") &&
        since > -30 &&
        since < 20
      );
    })
    .reduce((sum, e) => sum + (e.kind === "hit" ? 1 : 3), 0);
}

function find(round: Round): Found | null {
  const lemur = seatOf(round, HERO);
  const runner = other(lemur);
  const pulls = pullsOf(round);
  const blow = lastBlow(round);
  if (pulls.length < 2 || round.winner !== runner || !blow) return null;
  const low = Math.min(...round.ticks.map((_, i) => share(round, i, runner)));
  const first = pulls[0].tick,
    last = pulls.at(-1)!.tick;
  const view = viewOf(round, first, blow.tick),
    viewAtPulls = Math.max(
      ...pulls.map((p) => viewOf(round, p.tick - 5, p.tick + 10)),
    );
  const farther = pulls.every((p, i) => !i || p.away > pulls[i - 1].away);
  const clutter = pulls.map((p) => clutterAt(round, p.tick));
  const film = (blow.tick - first) / seconds(1);
  // The turn: it stops running, and wins without being pulled again.
  const turn = (blow.tick - last) / seconds(1);
  const lemurLeft = share(round, last, lemur);
  return {
    score:
      15 * Math.min(pulls.length, 3) +
      (farther ? 15 * (pulls.length - 1) : 0) +
      (turn >= 2.5 && turn <= 9 ? 15 : 0) +
      30 * Math.min(0.5, lemurLeft) +
      30 * (1 - low) +
      pulls.reduce((sum, p) => sum + p.carried, 0) / pulls.length / 20 -
      Math.max(0, film - 24) * 2 -
      Math.max(0, 8 - film) * 2 -
      5 * Math.max(...clutter) -
      tooWide(view) -
      tooWide(viewAtPulls),
    marks: {
      ...Object.fromEntries(pulls.map((p, i) => [`pull${i + 1}`, p.tick])),
      lastPull: last,
      end: blow.tick,
    },
    facts: {
      away: pulls.map((p) => p.away),
      carried: pulls.map((p) => p.carried),
      by: pulls.map((p) => p.by).join(" "),
      farther: farther ? 1 : 0,
      low: +low.toFixed(2),
      runnerAtLastPull: +share(round, last, runner).toFixed(2),
      lemurAtLastPull: +lemurLeft.toFixed(2),
      turn: +turn.toFixed(1),
      lastBlow: blow.abilityId ?? "?",
      film: +film.toFixed(1),
      clutter,
      view,
      viewAtPulls,
    },
  };
}
export const pulledBack: Finder = { hero: HERO, find };
