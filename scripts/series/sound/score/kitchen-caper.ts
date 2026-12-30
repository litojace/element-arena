/**
 * The cooking show as the cartoon orchestra plays it: the race's own walking
 * bass, at the pace of Cindrake's chops. The tune only where nobody speaks;
 * and once, as the oven comes into view, the race looks in.
 */
import type { Stereo } from "../mix";
import { barsAt, beatOf, beatsIn, timeOf } from "./beats";
import {
  bassWalks,
  brushes,
  chordsBetween,
  hits,
  SEATS,
  taps,
  tuneOf,
  WALKS_DOWN,
} from "./caper-figures";
import type { Kitchen } from "./marks";
import { ANSWERS, ASKS, fourNotes } from "./melody";
import { orchestraOn } from "./orchestra";
import { theStage } from "./stage";

/** Two beats from chop to chop (shot 10); and the race's trot. */
const CHOPS = 109,
  TROTS = 148;
/** Kind chords over the walk, one after each of its first four steps. */
const CHORDS = [
  [0, 3],
  [0, 3],
  [0, 3],
  [2, 5],
] as const;

export function kitchenCaper(seconds: number, m: Kitchen): Stereo {
  const stage = theStage(seconds, [{ from: m.dead, to: seconds }]),
    o = orchestraOn(stage, SEATS);
  // Out it marches: the four notes, and the last one is its first word.
  const flourish = fourNotes(m.enters, m.shouts);
  o.play("reed", flourish);
  o.play(
    "highPluck",
    flourish.map((it) => ({ ...it, high: it.high + 12 })),
  );
  o.play("lowPluck", { at: m.enters, high: -12, for: 0.5 });
  // They talk: the bass walks, and goes on where it was from line to line.
  let walked = 0;
  const talks = [m.shouts, m.delivers, m.points, m.setsDown];
  talks.slice(0, 3).forEach((from, i) => {
    const bars = barsAt(from, talks[i + 1], CHOPS);
    bassWalks(
      o,
      bars,
      beatsIn(bars).map((beat) => WALKS_DOWN[(walked + beat) % 12]),
      0.9,
    );
    walked += bars.beats;
    taps(o, bars, 0.8);
    if (i < 2) chordsBetween(o, bars, CHORDS);
    else brushes(o, bars);
  });
  // Nobody speaks: it asks while the box is set down, and is answered.
  const asks = barsAt(m.setsDown, m.counts, CHOPS, 3);
  bassWalks(o, asks, WALKS_DOWN);
  taps(o, asks, 0.8);
  tuneOf(o, asks, ASKS.slice(0, 4));
  const answers = barsAt(m.counts, m.um, CHOPS, 4),
    until = (m.oven - m.counts) / beatOf(answers);
  tuneOf(
    o,
    answers,
    ANSWERS.filter(([beat]) => beat < until),
  );
  for (const beat of beatsIn(answers))
    if (beat < until - 0.25)
      o.play("lowPluck", {
        ...{ at: timeOf(answers, beat), high: WALKS_DOWN[beat] },
        for: beatOf(answers) * 0.95,
      });
  // The last door: for two beats it is the race.
  const glimpse = barsAt(m.oven, m.um, TROTS, 2);
  hits(o, m.oven, -12, [0, 3, 7], 0.8);
  bassWalks(o, glimpse, WALKS_DOWN, 1.2);
  brushes(o, glimpse);
  // Only Pyranda has seen it: the bass alone.
  const alone = barsAt(m.um, m.baking, CHOPS);
  bassWalks(o, alone, WALKS_DOWN, 0.75);
  // Cindrake hasn't: all of it again, higher by half steps, and dead.
  const bakes = barsAt(m.baking, m.dead, CHOPS);
  bassWalks(
    o,
    bakes,
    beatsIn(bakes).map((beat) => (beat % 2 ? -5 : -12) + Math.floor(beat / 2)),
    0.95,
  );
  taps(o, bakes, 0.9);
  brushes(o, bakes);
  return stage.heard();
}
