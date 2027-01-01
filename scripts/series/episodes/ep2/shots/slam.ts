/** The burning nut and the oven's door: shot 37. */
import { arm, both, FRONT, turning } from "../../../engine/arm-poses";
import { tailBetween } from "../../../engine/tail-moves";
import { TAILS } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import type { Actor } from "../cast/actors";
import { bodyGettingUp, legsGettingUp, PAWS_BESIDE } from "../cast/getting-up";
import { leansBack, tilts } from "../cast/leaning";
import { holdsBehind, pushesFromBehind } from "../cast/push-poses";
import { overThem } from "../clips/lenses";
import { BENCH, onBench } from "../kitchen-map";
import { ALL_LIT, type Evening } from "../kitchen/evening";
import { drawIndraft } from "../kitchen/indraft";
import type { Place } from "../kitchen/lens";
import { shutFrom } from "../film/moves";
import { floorMarks, flourLies, pushedOver } from "./over-flour";
import { lobbedNut, MOUTH, NUT_FLIES, PUSHED } from "./pushed";
import type { KitchenShot } from "./shot";

/** Seconds: the nut is in the fire, it goes off; the door starts, and is shut. */
const GOES_OFF = 0.01,
  DOOR = { from: 0.68, to: 1 } as const;
/** First the light, from inside the mouth behind them; then all of it rolls out,
 *  round them, so much later. */
const ROLLS_OUT = 0.05;
/** The fire has eaten its air: the oven draws in more, and the door with it. */
const DRAWS = { from: 0.58 } as const;
/** The push presses them together before it throws them: so many seconds. */
const PRESSED = 0.075;
/** Units a second, and what falling takes off again. (block-out/scenes/
 *  ep2-oven-throw.json: each has its own way out of the picture, Voltkit up to
 *  the right, the box up to the left, the spoon between them and last.) */
const FALLS = 2.35;
interface Throw {
  from: Place;
  by: Place;
}
const VOLTKIT_FLIES: Throw = {
    from: onBench(PUSHED[33] - 0.55),
    by: { x: 4, y: -2, up: 5.5 },
  },
  BOX_FLIES: Throw = {
    from: { ...onBench(PUSHED[33]), up: BENCH.tall + 0.25 },
    by: { x: 0.6, y: 1.8, up: 5.5 },
  },
  SPOON_FLIES: Throw = {
    from: { x: -2.05, y: 1.97, up: 1.27 },
    by: { x: 3, y: 1.3, up: 4.6 },
  };
const flown = ({ from, by }: Throw, age: number): Place => ({
  x: from.x + by.x * age,
  y: from.y + by.y * age,
  up: from.up + by.up * age - FALLS * age ** 2,
});
/** Seconds after it goes off: out of the picture, and out of its fist. */
const GONE = { voltkit: 0.5, box: 0.86, spoon: 0.92 } as const,
  LETS_GO = 0.22;
/** Cindrake backward off the bench, on our side of it, and down on the floor. */
const OFF_THE_BENCH = {
  ...{ to: { x: -1.3, y: 2.75 }, high: 0.42, takes: 0.65, turns: 0.22 },
  /** On its seat it slides on, toward us. */
  ...{ slides: { by: 0.6, takes: 0.65 } },
} as const;
const SITS_FROM = 0.4;
/** The picture follows it down and to the left, so many pixels. */
const TILTS = { from: 0.35, to: 0.75, by: 200, left: 175 } as const,
  /** And with it as it slides: all of it stays in the picture. */
  FOLLOWS = { from: 0.6, to: 1.15, left: 250 } as const;
/** Next to the fire the lamps are nothing. */
const LAMPS_LEFT = 0.38;

/** From under it as it lands: how many clouds, how wide each, how far out. */
const FLOUR_RING = {
  ...{ puffs: 9, wide: [0.42, 0.3, 0.48], lasts: 0.42 },
  reach: [0.32, 0.62],
} as const;
/** Seconds after the bang: it looks at the paw the spoon was in, then up. */
const ITS_PAW = { looks: 1.16, up: 1.41 } as const;
const EMPTY_PAW = FRONT.shrugs;
function cindrakeAt(age: number): Actor {
  const still = pushesFromBehind(PUSHED[33]);
  if (age <= 0) return still;
  const away = Math.max(0, age - PRESSED),
    { to, high, takes, turns, slides } = OFF_THE_BENCH,
    k = clamp(away / (takes - PRESSED)),
    slid = 1 - (1 - clamp((age - takes) / slides.takes)) ** 2,
    lands = bump(age, takes - 0.03, takes + 0.17),
    /** How far it is on its seat, as it sits in 39. */
    sits = ease(k, SITS_FROM, 1),
    looks = ease(age, ITS_PAW.looks, ITS_PAW.looks + 0.14),
    looksUp = ease(age, ITS_PAW.up, ITS_PAW.up + 0.14);
  return {
    ...{ id: "cindrake", mood: "surprised", afraid: true, spoon: undefined },
    facing: age < turns ? "left" : "down",
    mouth: "small",
    at: {
      ...{
        x: mix(still.at.x, to.x, k),
        y: mix(still.at.y, to.y, k) + slides.by * slid,
      },
      up: mix(still.at.up, 0, k),
    },
    // (Under its feet in the air, under its seat on the floor.)
    shadowOff: { x: -0.1 * k, y: -0.05 * k },
    lifted: 4 * high * k * (1 - k),
    ...(age < LETS_GO ? { spoon: { arm: "armR", turn: 98 } } : {}),
    // Flung out, before its wings; then the one that held the spoon comes up
    // before its cheek, open and empty.
    arms:
      age < turns
        ? still.arms
        : turning(
            turning(both(FRONT.startled), PAWS_BESIDE, ease(age, 0.6, 0.85)),
            [PAWS_BESIDE[0], arm("armR", EMPTY_PAW)],
            looks,
          ),
    tail: tailBetween(TAILS.streams, TAILS.low, ease(k, 0.7, 1)),
    flame: 0.85,
    // (Its legs come forward before it lands on its seat.)
    ...(sits > 0 ? { sits, legs: legsGettingUp(1 - sits) } : {}),
    gaze: looksUp > 0.5 ? "up" : looks > 0.5 ? "down-right" : undefined,
    rim: { from: 160, wide: 50, color: "#ffb347", power: bump(age, 0, 1) },
    act(s) {
      bodyGettingUp(s, "cindrake", 1 - sits);
      // (The flash and the push squeeze its eyes shut: it turns in the air
      // behind that.)
      s.shut(shutFrom(age, PRESSED, turns + 0.05));
      const down = 1.9 * lands + 0.9 * pressed(age);
      s.squash(1 + 0.12 * down, 1 - 0.16 * down);
      if (age < turns) leansBack(s, mix(-13, 26, ease(age, 0, 0.16)));
      else {
        // Down at its paw; then its whole head goes back.
        tilts(s, 9 * looks * (1 - looksUp) - 6 * looksUp);
        s.p.head.y += 2 * looks - 6 * looksUp;
      }
    },
  };
}
/** As at the end of 36. */
const HORRIFIED = { mood: "worried", afraid: true } as const;
const slam: KitchenShot = {
  ...{ shot: 37, seconds: 1.8, still: 0.24 },
  cast: ["cindrake", "voltkit"],
  faces: {
    cindrake: [
      { from: 0, mood: "determined" },
      { from: GOES_OFF, mood: "surprised", afraid: true },
      {
        from: GOES_OFF + ITS_PAW.looks,
        mood: "surprised",
        afraid: true,
        gaze: "down-right",
      },
      {
        from: GOES_OFF + ITS_PAW.up,
        mood: "surprised",
        afraid: true,
        gaze: "up",
      },
    ],
    voltkit: [{ from: 0, ...HORRIFIED }],
  },
  shows(t, { blast, box, burningNut, tumblingBox, spoon, flour, pushTrack }) {
    const age = t - GOES_OFF,
      hit = Math.max(0, age - PRESSED),
      burns = bump(age, 0, 1),
      evening: Evening = {
        ...ALL_LIT,
        // It flares up, and is blown out by its own draft when the door falls.
        fire:
          (1 + 0.35 * bump(age, 0, 0.6) + 1.1 * bump(age, -0.02, 0.2)) *
          (1 - ease(t, 0.6, DOOR.to)),
        lamps: ALL_LIT.lamps.map((v) => v * (1 - (1 - LAMPS_LEFT) * burns)),
      },
      goes = ease(age, TILTS.from, TILTS.to),
      tilted = {
        down: TILTS.by * goes,
        left:
          TILTS.left * goes +
          FOLLOWS.left * ease(age, FOLLOWS.from, FOLLOWS.to),
      };
    return {
      lens: overThem(onBench(PUSHED[33] + 0.2), {
        ...{ focal: 3200, on: { x: 610 + tilted.left, y: 1170 - tilted.down } },
      }),
      ovenOpen: 1 - ease(t, DOOR.from, DOOR.to) ** 2,
      ...{
        evening,
        covers: flourLies(flour, {
          floor: floorMarks(flour),
          // (Where the box was thrown up, its place is bare.)
          ...pushedOver(pushTrack, PUSHED[33], { gone: hit > 0 }),
        }),
        dusted: 0.9,
      },
      things: [
        ...(age < 0 ? [burningNut(...lobbedNut(NUT_FLIES + age))] : []),
        {
          ...{ at: MOUTH, shadow: [0, 0] },
          surfaces: () => [],
          lights: [blast.light(MOUTH, age)],
        },
        ...(hit === 0
          ? [box(9, onBench(PUSHED[33]))]
          : hit < GONE.box
            ? [
                tumblingBox(flown(BOX_FLIES, hit), {
                  ...{ roll: -60 * hit, stands: 0, tilt: -150 * hit },
                }),
              ]
            : []),
        ...(age >= LETS_GO && age < GONE.spoon
          ? [
              spoon(
                flown(SPOON_FLIES, age - LETS_GO),
                98 + 620 * (age - LETS_GO),
              ),
            ]
          : []),
      ],
      actors: [
        cindrakeAt(age),
        ...(hit < GONE.voltkit ? [voltkitAt(age, hit)] : []),
      ],
    };
  },
  over(c, t, { blast, poof }, { lens }) {
    // A ring of flour from under it where it hits the floor.
    const { to, takes } = OFF_THE_BENCH,
      down = t - GOES_OFF - takes + 0.07;
    c.save();
    // (Soft: fine flour, no lumps.)
    c.filter = "blur(14px)";
    for (let i = 0; i < FLOUR_RING.puffs; i++) {
      // (On its near side and beside it: what flies up behind it is hidden.)
      const way = Math.PI * (i / (FLOUR_RING.puffs - 1) - 0.5) * 1.15,
        out = mix(...FLOUR_RING.reach, ease(down, 0, FLOUR_RING.lasts));
      poof(
        ...([c, lens] as const),
        {
          ...{ x: to.x + 0.55 * out * Math.cos(way), up: 0.02 },
          y: to.y + out * Math.sin(way),
        },
        down,
        { wide: FLOUR_RING.wide[i % 3], lasts: FLOUR_RING.lasts, thick: 0.5 },
      );
    }
    c.restore();
    drawIndraft(c, lens, MOUTH, (t - DRAWS.from) / (DOOR.to - DRAWS.from));
    blast.draw(c, lens, MOUTH, t - GOES_OFF - ROLLS_OUT);
  },
};
/** How hard the push presses, and how far it stretches what flies off. */
const pressed = (age: number) => bump(age, -0.02, PRESSED + 0.05);
function voltkitAt(age: number, hit: number): Actor {
  const still = holdsBehind(PUSHED[33]),
    flat = pressed(age),
    long = bump(hit, 0, 0.26);
  if (!hit)
    return {
      ...{ ...still, ...HORRIFIED, mouth: "shout", stares: true },
      act(s) {
        still.act?.(s);
        s.squash(1 + 0.16 * flat, 1 - 0.2 * flat);
      },
    };
  return {
    ...{ ...still, at: flown(VOLTKIT_FLIES, hit) },
    ...{ ...HORRIFIED, mouth: "shout", stares: true },
    ...{ arms: both(FRONT.up), tail: TAILS.stiff },
    act(s) {
      s.squash(1 - 0.1 * long, 1 + 0.13 * long);
      s.spin(0.9 * hit);
    },
  };
}
export const SLAM: readonly KitchenShot[] = [slam];
