/** At the door, and nobody there: the knock, the latch, and a box in the rain. */
import type { SceneScript } from "../../engine/scene";
import type { SceneFilm } from "../../engine/stage";
import { bump, clamp, ease, jolt } from "../../engine/time";
import { openDoorway } from "../../places/doorway";
import { drawStreak, type Dash } from "../../props/streak";
import { DRIFTS, ON_STEP, ON_STEP_SEEN, roomsLamp } from "./on-the-step";
import { BOX_ALONE } from "./the-box-alone";

/** One flash: it swells in a tenth of a second and is a second dying. */
const lightningAt = (t: number) => {
  const age = t - BOX_ALONE.lightning;
  return age < 0
    ? 0
    : clamp(age / 0.1) * Math.exp(-Math.max(0, age - 0.3) * 2.2);
};
/** How the wind shakes the door: a run of knocks in each gust. */
const gustAt = (t: number) =>
  BOX_ALONE.gusts.reduce(
    (sum, [from, to]) =>
      sum +
      Math.sin((t - from) * 62) *
        ease(t, from, from + 0.08) *
        (1 - ease(t, to - 0.25, to)),
    0,
  );
/** The latch rides the shaking, higher each time, till it is over the lip
 *  and stands; with the door moving it drops back level. */
function latchAt(t: number) {
  const [[a], [b]] = BOX_ALONE.gusts;
  const hops =
    0.05 * bump(t, a + 0.12, a + 0.27) +
    0.07 * bump(t, a + 0.33, a + 0.5) +
    0.09 * bump(t, b + 0.08, b + 0.24) +
    0.115 * bump(t, b + 0.32, b + 0.52);
  const up = ease(t, BOX_ALONE.slips, BOX_ALONE.slips + 0.12);
  const drops = ease(t, 3.95, 4.15);
  return (
    hops +
    up * (0.52 + 0.1 * jolt(t, BOX_ALONE.slips + 0.12, 40, 9)) * (1 - drops) +
    0.08 * bump(t, 4.15, 4.32)
  );
}

/** From the table behind us, over the step and round behind the box. */
const DASH: Dash = {
  from: BOX_ALONE.dashes[0],
  to: BOX_ALONE.dashes[1],
  by: [
    { x: 688, y: 716 },
    { x: 712, y: 640 },
    { x: 712, y: 560 },
    { x: 672, y: 538 },
  ],
  wide: [28, 13],
  color: "#ffc63a",
  shine: "#fff0a8",
  ink: "#6b3d12",
};

/** It dims as the picture goes down to the box, and comes up a little there. */
const dimmedAt = (t: number) =>
  t < BOX_ALONE.down[1] ? 0.42 * ease(t, ...BOX_ALONE.down) : 0.42;

export const theBoxAloneFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openDoorway(studio, script, {
      boxNumber: 10,
      placedAt: () => [],
      poseAt() {
        throw new Error(`${script.name}: nobody is there`);
      },
      boxAt: () => ({
        ...{ ...ON_STEP, view: ON_STEP_SEEN },
        ...{ hop: 0, tip: 0, lid: 0 },
      }),
      doorAt: (t) => ({
        open:
          ease(t, ...BOX_ALONE.opens) +
          DRIFTS * ease(t, BOX_ALONE.down[1], BOX_ALONE.seconds),
        latch: latchAt(t),
        shakes: gustAt(t) + 1.5 * jolt(t, BOX_ALONE.knock, 52, 5),
      }),
      dustAt: (t) => t - BOX_ALONE.knock,
      lampAt: (t) => roomsLamp(t) - dimmedAt(t),
      lightningAt,
      crossing: (c, t) => drawStreak(c, t, DASH),
    }),
});
