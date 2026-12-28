/** Voltkit over the lid, an expert: until the box knocks it off its feet. */
import { both, FRONT } from "../../engine/arm-poses";
import type { Bones } from "../../engine/skeleton";
import { alive, blinks, type Speaks } from "../../engine/acting";
import { hangingLegs } from "../../engine/legs";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, clamp, ease, mix } from "../../engine/time";
import { openTreehouse, tallAt } from "../../places/treehouse";
import {
  hushing,
  leaning,
  LISTENS,
  pawLands,
  UPRIGHT,
} from "../../props/lid-poses";
import { type OverTheLid, type PawAt } from "../../props/over-the-lid";
import { jumpDust, jumping, type Jump } from "../../props/box-jump";
import { BOX_AT } from "../../props/furniture";
import { COLD } from "./cold-open";

/** The knock: the whole box, off the table and down again. */
const JUMPS: readonly Jump[] = [{ at: COLD.knock, high: 17, lasts: 0.24 }];
/** Its neck: behind the box, up over it, and with its chin on the lid. */
const NECK = { low: 520, up: 453, x: 602 } as const;
const PAWS_AT = COLD.up + 0.2;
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
/** Where they land: one on each side of its muzzle. */
const LANDS_AT = [2 * NECK.x - LISTENS.paws[1].x, LISTENS.paws[1].x] as const;
/** Both land on the lid, then lie over its edge under the chin: the first one
 *  steps in as the ear comes down. */
function pawsOnLid(t: number, down: number): PawAt[] {
  return LISTENS.paws.map((mitt, i) => {
    const lands = pawLands(t, LANDS_AT[i], PAWS_AT + 0.06 * (1 - i));
    if (t < COLD.ear[0]) return lands;
    return {
      ...mitt,
      x: mix(lands.x, mitt.x, down),
      up: mix(lands.up, mitt.up, down),
    };
  });
}
function overLid(t: number): OverTheLid {
  const down = ease(t, ...COLD.ear),
    hush = ease(t, COLD.hush, COLD.hush + HUSHES_IN),
    pose = hushing(hush),
    { neck } = pose;
  return {
    ...pose,
    neck: {
      x: mix(NECK.x, neck.x, down),
      y:
        mix(NECK.low, NECK.up, ease(t, COLD.up, COLD.up + 0.35)) +
        (neck.y - NECK.up) * down +
        6 * nods(t) +
        0.4 * Math.sin(t * 2.6),
      turn: neck.turn * down,
      before: t >= COLD.ear[0],
    },
    bent: ease(t, COLD.ear[0], COLD.ear[1] + 0.05),
    askew: askew(t),
    pricked: 0.07 * Math.sin(t * 1.7) + 0.14 * bump(t, 2.5, 2.8),
    body: leaning(UPRIGHT, pose.body, down),
    paws: hush ? pose.paws : pawsOnLid(t, down),
    tail: {
      sway: pose.tail.sway * down + 0.07 * Math.sin(t * 1.9),
    },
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
    x: 612 + 230 * k ** 1.6,
    // (From where its mouth is over the lid.)
    y: 534 - 312 * k + 130 * k * k,
    tall: tallAt(578),
    turn: 0.1 + 2.9 * k,
    legs: hangingLegs(flails(t)),
    arms: both(flungOut(flails(t)), flungOut(-flails(t))),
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
  },
});

export const coldOpenFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openTreehouse(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit }),
      boxAt: (t) => jumping(t, JUMPS),
      dustAt: (t) => jumpDust(t, JUMPS, BOX_AT),
      lampAt: (t) => ({ power: 0.9, swing: 0.02 * Math.sin(t * 1.5) }),
    }),
});
