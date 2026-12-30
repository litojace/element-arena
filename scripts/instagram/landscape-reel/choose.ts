/**
 * Picks the stretch to film among the deciding rounds cast.ts found
 * (README.md here): one unbroken take that opens on an ultimate and
 * runs to the match's last blow. Prints the best; look at them, then write one
 * into takes.ts.
 *
 *   npx tsx scripts/instagram/landscape-reel/choose.ts <cast.json> [<cast.json> ...]
 */
import { readFileSync } from "node:fs";
import { RULES } from "../../../packages/shared/src/index";
import type { CastRound } from "./cast-round";
import { TAKE } from "./plan";

const s = (ticks: number) => ticks / RULES.tick;
const gaps = (at: number[]) => at.slice(1).map((t, i) => s(t - at[i]));

type Stretch = {
  score: number;
  round: CastRound;
  /** Ticks of the round: the film's first, and the last blow's. */
  from: number;
  to: number;
  parts: Record<string, number>;
};

/** The stretch of `round` that opens at tick `from`, or null if unfit. */
function stretch(round: CastRound, from: number): Stretch | null {
  const { hp, at, ults, kos, winner } = round;
  const to = kos.at(-1)?.[0];
  if (winner === null || to === undefined || kos.length !== 3) return null;
  const long = s(to - from);
  if (long < TAKE.shortest || long > TAKE.longest) return null;
  // The turn is over before anybody falls: the viewer meets all four.
  if (s(kos[0][0] - from) < TAKE.allFour) return null;
  // One big effect at a time; the one it opens on is already under way.
  const own = ults.map(([t]) => t).filter((t) => t >= from - RULES.tick);
  const between = Math.min(...gaps(own), 9);
  if (between < TAKE.betweenUlts || own.length < 3) return null;
  const falls = Math.min(...gaps(kos.map(([t]) => t)));
  if (falls < TAKE.betweenFalls) return null;

  // Nobody hurt walks out of their own healing spring (owner, 29 Dec).
  const springs = round.springs.filter(([t]) => t >= from && t <= to);
  const inside = springs.filter(([, , inside]) => inside).length;
  const stayed = springs.length ? inside / springs.length : 1;
  if (stayed < TAKE.inSpring) return null;

  const second = kos[2][1];
  const duel = kos[1][0];
  const low = Math.min(...hp.slice(from).map((now) => now[winner]));
  // The turn: how far behind the winner was once only two stood.
  let behind = 0;
  for (let t = duel; t < to; t++)
    behind = Math.max(behind, hp[t][second] - hp[t][winner]);
  // How far apart the four stand, on average: a camera that is not too wide.
  let wide = 0;
  for (let t = from; t < to; t++) {
    const up = at[t].filter((_, i) => hp[t][i] > 0);
    const [xs, ys] = [up.map(([x]) => x), up.map(([, y]) => y)];
    wide += Math.max(
      Math.max(...xs) - Math.min(...xs),
      1.2 * (Math.max(...ys) - Math.min(...ys)),
    );
  }
  wide /= to - from;
  const parts = {
    stake: 12 * round.scores.filter((n) => n === 2).length,
    behind: 60 * Math.min(0.5, behind),
    low: 40 * Math.max(0, 0.4 - low),
    last: 30 * Math.max(0, 0.4 - hp[to][winner]),
    duel: Math.min(10, 1.5 * s(to - duel)),
    winnersUlt: ults.some(([t, i]) => i === winner && t > duel) ? 8 : 0,
    casters:
      4 * new Set(ults.filter(([t]) => t >= from).map(([, i]) => i)).size,
    spring: Math.min(25, 4 * s(inside)),
    wide: -Math.max(0, wide - 450) / 15,
  };
  return {
    score: Object.values(parts).reduce((a, b) => a + b, 0),
    round,
    from,
    to,
    parts,
  };
}

/** The best stretch of each round, best round first. */
function chosen(files: string[]): Stretch[] {
  return files
    .flatMap((file) => JSON.parse(readFileSync(file, "utf8")) as CastRound[])
    .flatMap((round) => {
      const opens = round.ults.map(([t]) => t + TAKE.intoUlt);
      const fits = opens.flatMap((from) => stretch(round, from) ?? []);
      return fits.sort((a, b) => b.score - a.score).slice(0, 1);
    })
    .sort((a, b) => b.score - a.score);
}

const SHOWN = 12;
for (const { score, round, from, to, parts } of chosen(
  process.argv.slice(2),
).slice(0, SHOWN)) {
  const at = ([t, seat]: [number, number]) =>
    `${s(t - from).toFixed(1)}:${seat}`;
  const { of, scores, startTick, winner, ults, kos } = round;
  console.log(
    `${score.toFixed(0)}  ${of.seed}/${of.match} ${of.arena} ${of.picks} wins ${scores.join("-")}, ${winner} takes it
    ticks ${startTick + from} to ${startTick + to}, ${s(to - from).toFixed(1)} s
    ultimates ${ults.map(at).join(" ")}  knockouts ${kos.map(at).join(" ")}
    ${JSON.stringify(parts, (_, v) => (typeof v === "number" ? +v.toFixed(0) : v))}`,
  );
}
