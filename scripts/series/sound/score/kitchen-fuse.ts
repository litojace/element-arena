/**
 * The cooking show over the fuse: the race's own three, three and two, plucked
 * instead of bowed and half as thick, at the pace of Cindrake's chops. The tune
 * only where nobody speaks; and once, as the oven comes into view, the bows.
 */
import type { Stretch } from "../../engine/scene";
import type { Stereo } from "../mix";
import { barsAt, beatOf, beatsIn, timeOf, type Bars } from "./beats";
import { chops, forPhones, SEATS, strikes, ticks } from "./fuse-figures";
import type { Kitchen } from "./marks";
import { ANSWERS, ASKS, fourNotes, sung, type Sung } from "./melody";
import { orchestraOn, type Orchestra } from "./orchestra";
import { theStage } from "./stage";

/** Two beats from chop to chop (shot 10); and the race's own pace. */
const CHOPS = 109,
  BURNS = 120;
/** The figure as the kitchen has it. */
const plucks = (o: Orchestra, bars: Bars, loud: number, starts = 0) =>
  chops(o, bars, {
    ...{ low: -12, from: loud, to: loud, starts },
    ...{ who: "lowPluck", every: 0.5 },
  });
/** A small chord after every second beat: nothing is wrong. */
const nods = (o: Orchestra, bars: Bars) =>
  beatsIn(bars, 2, 1).forEach((beat) =>
    o.together("highPluck", timeOf(bars, beat), [0, 3, 7], 0.25, 0.75),
  );
/** Plucked, with one soft horn an octave under it. */
function sings(o: Orchestra, bars: Bars, melody: Sung) {
  const notes = sung(bars, melody);
  o.play(
    "highPluck",
    notes.map((it) => ({ ...it, high: it.high + 12, for: 0.35, loud: 1.2 })),
  );
  o.play(
    "horns",
    notes.map((it) => ({ ...it, loud: 0.5 })),
  );
}

export function kitchenFuse(
  seconds: number,
  m: Kitchen,
  words: readonly Stretch[],
): Stereo {
  const stage = theStage(seconds, [{ from: m.dead, to: seconds }]),
    o = orchestraOn(stage, SEATS, forPhones(words));
  // Out it marches: the four notes, and the last one is its first word.
  o.play(
    "highPluck",
    fourNotes(m.enters, m.shouts).map((it) => ({
      ...{ ...it, high: it.high + 12, for: 0.35, loud: 1.2 },
    })),
  );
  o.play("lowPluck", { at: m.enters, high: -12, for: 0.5 });
  // They talk: the figure, which goes on over the cuts, the clock, and a nod.
  let strokes = 0;
  const talks = [m.shouts, m.delivers, m.points, m.setsDown];
  talks.slice(0, 3).forEach((from, i) => {
    const bars = barsAt(from, talks[i + 1], CHOPS);
    plucks(o, bars, 0.95, strokes);
    strokes += 2 * bars.beats;
    ticks(o, bars, 1, 0.8);
    nods(o, bars);
  });
  // Nobody speaks: it asks while the box is set down, and is answered.
  const asks = barsAt(m.setsDown, m.counts, CHOPS, 3);
  plucks(o, asks, 1);
  sings(o, asks, ASKS.slice(0, 4));
  const answers = barsAt(m.counts, m.um, CHOPS, 4),
    until = (m.oven - m.counts) / beatOf(answers);
  sings(
    o,
    answers,
    ANSWERS.filter(([beat]) => beat < until),
  );
  plucks(o, { ...answers, to: m.oven, beats: until }, 1);
  // The last door: for a moment they are bows, and four strokes a beat.
  const glimpse = barsAt(m.oven, m.um, BURNS, 2);
  strikes(o, m.oven, -12, 0.7);
  chops(o, glimpse, { low: -12, from: 0.95, to: 1.1 });
  ticks(o, glimpse, 0.25);
  // Only Pyranda has seen it: the figure alone.
  plucks(o, barsAt(m.um, m.baking, CHOPS), 0.75);
  // Cindrake hasn't: the clock too, higher by half steps, and dead.
  const bakes = barsAt(m.baking, m.dead, CHOPS);
  chops(o, bakes, {
    ...{ low: -12, from: 0.85, to: 1.1, climbsEvery: 4 },
    ...{ who: "lowPluck", every: 0.5 },
  });
  ticks(o, bakes, 0.5, 0.9);
  return stage.heard();
}
