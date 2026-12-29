/** Voltkit over the lid, an expert: until the box knocks it off its feet. */
import { drawnOut } from "../../engine/give";
import { movedTail } from "../../engine/tail-moves";
import { swaying } from "../../engine/tail-poses";
import { COLD_OPEN_TAILS } from "./tails";
import { both, FRONT } from "../../engine/arm-poses";
import type { Bones } from "../../engine/skeleton";
import { alive, blinks, type Speaks } from "../../engine/acting";
import { hangingLegs } from "../../engine/legs";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, clamp, ease, mix } from "../../engine/time";
import { openTreehouse, tallAt } from "../../places/treehouse";
import { HUSHES, LISTENS, onItsWay, POST_AT, UP } from "../../props/lid-poses";
import type { LidArm, OverTheLid } from "../../props/over-the-lid";
import { jumpDust, jumping, type Jump } from "../../props/box-jump";
import { COLD } from "./cold-open";

/** The knock: the whole box, off the table and down again. */
const JUMPS: readonly Jump[] = [{ at: COLD.knock, high: 17, lasts: 0.24 }];
/** So far up its forearm goes for each pat on the lid, in degrees. */
const PATS = 24;
/** How long its arm takes to be up beside its cheek. */
const HUSHES_IN = 0.42;

/** A nod, and the goggles hop straight: no paw of its is that long. */
const nods = (t: number) => bump(t, ...COLD.goggles);
function askew(t: number) {
  const [from, to] = COLD.goggles,
    hops = mix(from, to, 0.5);
  return (
    0.1 * (1 - ease(t, hops, hops + 0.14)) - 0.04 * bump(t, hops + 0.1, to)
  );
}
/** Its paw comes off the wood and down again. */
const patting = (it: LidArm, t: number): LidArm => {
  const up = COLD.pats.reduce((sum, [from, to]) => sum + bump(t, from, to), 0),
    { upper, fore } = it.bones;
  return { ...it, bones: { upper: upper + 6 * up, fore: fore + PATS * up } };
};
function overLid(t: number): OverTheLid {
  const down = ease(t, ...COLD.ear),
    hush = ease(t, COLD.hush, COLD.hush + HUSHES_IN),
    pose = hush ? onItsWay(LISTENS, HUSHES, hush) : onItsWay(UP, LISTENS, down),
    { neck } = pose;
  return {
    ...pose,
    neck: {
      ...neck,
      y: neck.y + 6 * nods(t) + 0.4 * Math.sin(t * 2.6),
    },
    arms: pose.arms.map((it) => (it.goes === "onLid" ? patting(it, t) : it)),
    askew: askew(t),
    pricked: 0.07 * Math.sin(t * 1.7) + 0.14 * bump(t, 2.5, 2.8),
    tail: swaying(pose.tail, t),
  };
}
/** Its arms and legs in the air, -1 to 1. */
const flails = (t: number) => Math.sin((t - COLD.knock) * 22);
/** An arm flung out, and up and down with that. */
const flungOut = (flail: number): Bones => ({
  upper: FRONT.startled.upper + 10 * flail,
  fore: FRONT.startled.fore + 22 * flail,
});
/** Off its feet, up and away over the right edge. */
function flung(t: number): Placed {
  const k = clamp((t - COLD.knock) / 0.55);
  return {
    id: "voltkit",
    x: HUSHES.neck.x + 18 + 230 * k ** 1.6,
    // (From where its mouth is over the lid.)
    y: 534 - 312 * k + 130 * k * k,
    tall: tallAt(578),
    turn: 0.1 + 2.9 * k,
    // (They were on the lid just now, and are the last to leave it.)
    turned: { ears: 0.6 * (1 - ease(t, COLD.knock + 0.02, COLD.knock + 0.1)) },
    legs: hangingLegs(flails(t)),
    arms: both(flungOut(flails(t)), flungOut(-flails(t))),
    tail: movedTail(COLD_OPEN_TAILS.voltkit, t),
  };
}
const placedAt = (t: number): Placed[] => {
  if (t >= COLD.knock) return t < COLD.knock + 0.6 ? [flung(t)] : [];
  return [
    {
      id: "voltkit",
      x: 600,
      y: 578,
      tall: tallAt(578),
      overLid: overLid(t),
    },
  ];
};
const voltkit = (t: number, speaks: Speaks): Acting => ({
  facing: "down",
  mouth: speaks(t, "voltkit") ?? (t < COLD.knock ? "shut" : "eek"),
  act(s) {
    s.shut(blinks(t, [0.62, 1.95]));
    if (t < COLD.knock) return;
    alive(s, t, 4, 0.5);
    drawnOut(s, t, { from: COLD.knock, to: COLD.knock + 0.14, by: 0.15 });
  },
});

export const coldOpenFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openTreehouse(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit }),
      boxAt: (t) => ({ ...jumping(t, JUMPS), x: UP.box }),
      postAt: POST_AT,
      dustAt: (t, foot) => jumpDust(t, JUMPS, foot),
      lampAt: (t) => ({ power: 0.9, swing: 0.02 * Math.sin(t * 1.5) }),
    }),
});
