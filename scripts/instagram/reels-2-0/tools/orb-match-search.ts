/**
 * Looks through real Orb Ball matches between the pitch's own four bots, for
 * the stretch worth a Reel (owner, 26 Dec: "Làm trận thật giữa 4 bot đi, ko
 * có người chơi"). Nothing is placed or nudged: each match is the server's
 * own PitchGame from its kick-off, with its dice seeded, so a seed and a time
 * say exactly which moment it was and play it again.
 *
 * FIRST=1: only a match's first goal, by blue, from 0:0 (owner, 27 Dec: "cho
 * bắt đầu 0-0 đi rồi đá phát cuối vô 1-0 là ok").
 *
 *   MINUTES=5 npx tsx scripts/instagram/reels-2-0/tools/orb-match-search.ts <first seed> <file.json>
 */
import { writeFileSync } from "node:fs";
import { newMatch, seededDice } from "../../../perf/plaza-bots-alone";
import {
  PLAZA_PITCH as P,
  PLAZA_STEP_MS,
  plazaBallRoll,
  type PlazaBall,
} from "../../../../packages/shared/src/plaza";
import { PITCH_BOT } from "../../../../packages/shared/src/plaza-pitch";

/** Each match is played this long (s): a visit's worth of score. */
const PLAYED = 15 * 60;
const FIRST = !!process.env.FIRST;
/** A stretch: from this long before its goal at least, to at most (s). */
const LONG = { least: FIRST ? 14 : 13, most: 20 };
const NAMES = ["Voltkit", "Cindrake", "Tidefin", "Duskveil"];
const SIDE: Record<string, number> = {
  Voltkit: 0,
  Cindrake: 0,
  Tidefin: 1,
  Duskveil: 1,
};

type What = "shot" | "save" | "miss" | "post" | "steal" | "end" | "goal";
interface Event {
  t: number;
  what: What;
  who: string;
}
export interface Stretch {
  seed: number;
  /** From and till (s on the match's clock). */
  from: number;
  goal: number;
  /** Before the goal, and whose it is. */
  score: [number, number];
  side: 0 | 1;
  scorer: string;
  worth: number;
  longest: number;
  events: Event[];
}

/** Where a shot would end if nobody touched it: in, or how far wide. */
function alone(ball: PlazaBall): { goal: 0 | 1 | null; wide: number } {
  const b = { ...ball };
  let wide = Infinity;
  for (let t = 0; t < 1.6; t += PLAZA_STEP_MS / 1000) {
    const goal = plazaBallRoll(b, PLAZA_STEP_MS / 1000);
    if (goal !== undefined) return { goal, wide: 0 };
    if (b.x < P.x0 + 24 || b.x > P.x1 - 24)
      wide = Math.min(wide, Math.max(P.gy0 - b.y, b.y - P.gy1));
  }
  return { goal: null, wide };
}

/** Seconds of play looked at. */
let played = 0;

function match(seed: number): Stretch[] {
  const game = newMatch(seededDice(seed)),
    m = game.match,
    found: Stretch[] = [];
  let events: Event[] = [],
    kickoff = 0,
    last: number | null = null,
    end = 0,
    /** A shot on its way that nobody has touched, and what it would do. */
    flying: { by: number; goal: 0 | 1 | null; wide: number } | null = null;
  const index = (id: number) => m.bots.findIndex((b) => b.id === id);
  for (let ms = PLAZA_STEP_MS; ms <= PLAYED * 1000; ms += PLAZA_STEP_MS) {
    const rest = m.bots.map((b) => b.rest),
      before = [...game.score] as [number, number];
    const [goal] = game.step(ms, []);
    played += PLAZA_STEP_MS / 1000;
    const t = ms / 1000,
      add = (what: What, who: number) =>
        events.push({ t: +t.toFixed(2), what, who: NAMES[who] });
    // A match that has run away says nothing new: on to the next one.
    if (Math.min(...game.score) > 3) break;
    if (goal) {
      const who = m.bots.findIndex((b) => b.key === goal.scorer);
      add("goal", who);
      const s = best(events, t, kickoff);
      const clean =
        !FIRST ||
        (goal.side === 0 &&
          s !== null &&
          events.at(-2)?.what === "shot" &&
          events.at(-2)?.who === NAMES[who] &&
          t - events.at(-2)!.t > 0.25 &&
          t - events.at(-2)!.t < 0.95);
      if (s && clean && who >= 0)
        found.push({
          seed,
          from: s.from,
          goal: +t.toFixed(2),
          score: before,
          side: goal.side,
          scorer: NAMES[who],
          worth:
            s.worth +
            // Level, and early enough for the board to read at a glance.
            (before[0] === before[1] ? 4 : 0) +
            (before[0] > 0 && before[0] < 4 ? 2 : 0) +
            // Its own side's goal, by whoever attacks it.
            (m.bots[who].side === goal.side ? 3 : -4),
          longest: s.longest,
          events: events.filter((e) => e.t >= s.from),
        });
      if (FIRST) break;
      events = [];
      flying = null;
      last = null;
      kickoff = t + 1.6;
      end = 0;
      continue;
    }
    const shot = m.bots.findIndex(
      (b, i) => b.rest > rest[i] + 0.5 && b.rest > PITCH_BOT.every - 0.05,
    );
    if (shot >= 0 && m.last === m.bots[shot].id) {
      flying = { by: shot, ...alone(m.ball) };
      add("shot", shot);
    } else if (m.last !== null && m.last !== last) {
      const who = index(m.last);
      if (flying && who !== flying.by) {
        const own = m.bots[who].side === 0 ? 1 : 0,
          near = Math.abs(m.ball.x - (own === 1 ? P.x0 : P.x1)) < 70;
        if (flying.goal === own && near) add("save", who);
        flying = null;
      }
      if (last !== null && m.bots[index(last)].side !== m.bots[who].side)
        add("steal", who);
    }
    if (flying?.goal === null && flying.wide > 0 && flying.wide < 45) {
      const x = m.ball.x;
      if (x < P.x0 + 26 || x > P.x1 - 26) {
        add(flying.wide < 12 ? "post" : "miss", flying.by);
        flying = null;
      }
    }
    last = m.last;
    // From one end of the pitch to the other.
    const now = m.ball.x < P.x0 + 170 ? -1 : m.ball.x > P.x1 - 170 ? 1 : 0;
    if (now && now !== end) {
      if (end) add("end", Math.max(0, index(m.last ?? -1)));
      end = now;
    }
  }
  return found;
}

/** The best start for a stretch that ends in the goal at `t`: a shot. */
function best(events: Event[], t: number, kickoff: number) {
  let top: { from: number; worth: number; longest: number } | null = null;
  for (const e of events) {
    if (e.what !== "shot" || e.t < kickoff) continue;
    const long = t - e.t;
    if (long < LONG.least || long > LONG.most) continue;
    const inside = events.filter((o) => o.t >= e.t),
      n = (w: What) => inside.filter((o) => o.what === w).length;
    // Two of them wrestling for the ball is no news: only the rest counts.
    const news = inside.filter((o) => o.what !== "steal");
    let longest = 0;
    for (let i = 1; i < news.length; i++)
      longest = Math.max(longest, news[i].t - news[i - 1].t);
    // The turn: the goal's own side was saved at its other end just before.
    const saver = SIDE[news.at(-1)!.who],
      turned = news.some(
        (o) => o.what === "save" && SIDE[o.who] === saver && t - o.t < 6,
      );
    // The same three things in the same order again is a loop, not a match.
    const told = news.map((o) => o.what + o.who),
      runs = told.map((_, i) => told.slice(i, i + 4).join()).slice(0, -3),
      again = runs.length - new Set(runs).size;
    const worth =
      3 * Math.min(4, n("save")) +
      2 * Math.min(3, n("post")) +
      1.5 * Math.min(3, n("miss")) +
      1.2 * Math.min(6, n("end")) +
      0.4 * Math.min(6, n("steal")) -
      // Nothing new for over 3 s; or a crowd kicking to and fro.
      4 * Math.max(0, longest - 2.6) -
      1.2 * again +
      (turned ? 4 : 0) -
      0.4 * Math.max(0, n("shot") - 9);
    if (!top || worth > top.worth) top = { from: e.t, worth, longest };
  }
  return top;
}

if (process.argv[1]?.endsWith("orb-match-search.ts")) {
  const first = Number(process.argv[2] ?? 1),
    file = process.argv[3],
    until = Date.now() + Number(process.env.MINUTES ?? 3) * 60_000;
  let seed = first,
    found: Stretch[] = [];
  for (; Date.now() < until; seed++) {
    const told = (s: Stretch) =>
      s.events.map((e) => (e.t - s.from).toFixed(1) + e.what).join();
    found = [...found, ...match(seed)]
      .sort((a, b) => b.worth - a.worth)
      .filter((s, i, all) => all.findIndex((o) => told(o) === told(s)) === i)
      .slice(0, 40);
  }
  const hours = played / 3600;
  console.log(`${seed - first} matches, ${hours.toFixed(0)} hours of play`);
  if (file)
    writeFileSync(
      file,
      JSON.stringify({ first, seeds: seed - first, hours, found }, null, 1),
    );
  for (const s of found.slice(0, 8))
    console.log(
      s.worth.toFixed(1),
      `seed ${s.seed}, ${s.from}–${s.goal} s, ${s.score.join(":")}, ${s.scorer} for ${s.side ? "red" : "blue"}, longest wait ${s.longest.toFixed(1)}:`,
      s.events
        .map((e) => `${(e.t - s.from).toFixed(1)} ${e.what} ${e.who}`)
        .join(", "),
    );
}
