/** Shots 33 and 34: everything comes back to the tail, a hat goes on top, and
 *  one bolt goes off along it into the neon cat. */
import { FRAME } from "../../../engine/camera";
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, turning } from "../../../engine/arm-poses";
import { bump, ease, swings } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import type { CoilTail } from "../props/coil-tail";
import { hatOn, hatOnItsWay, type Hat } from "../props/hat-on";
import { lanceArc } from "../props/lance-arc";
import { leftByTheDoor } from "../props/left-by-the-door";
import { furBall, furSnaps } from "../props/puffball";
import { spotOnTail } from "../props/spot-on-tail";
import { spinning } from "../props/tail-spin";
import { NEON_NIGHT } from "../roof/night";
import { BOLT_ENDS, SHORT_CIRCUIT, withBox } from "../shots/short-circuit";
import { HOLDS_BOX } from "../shots/tail-at-rest";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";
import { swungTail } from "./swinging";

const BOX_CLUNKS = 0.24,
  BALL_COMES = [0.34, 0.66] as const,
  HAT_ON = [0.84, 1.12] as const;
/** The hat on its way, `left` of that still to go: tossed from Coilemur's paw,
 *  over the box, in rig units about where it sits. */
const tossed = (hat: Hat, left: number) =>
  hatOnItsWay(hat, {
    right: 72 * left,
    over: 6 * left + 26 * Math.sin(Math.PI * left),
    turn: 150 * left,
  });
/** How far the tail is off its place, in heights: it dips as the box and then
 *  the ball come, goes up with "BACK!", and breathes with its owner. */
const dipsAt = (t: number) =>
  -0.05 * swings(t, BOX_CLUNKS, 13, 4) -
  0.07 * swings(t, BALL_COMES[1], 11, 3.2) +
  0.07 * bump(t, 1.02, 1.5) +
  0.008 * Math.sin(t * 3.4);
/** Its tip turns and its stripes run until it has the box. */
const SPINS = { pace: 3.4, until: [0.2, 0.34] } as const;
const catching = (t: number): CoilTail => {
  const spins = 1 - ease(t, ...SPINS.until);
  return {
    ...spinning(HOLDS_BOX, SPINS.pace * t, spins),
    runs: SPINS.pace * Math.min(t, SPINS.until[1]),
  };
};
/** At the end the hat slips a finger's width. */
const HAT_MOVES = { at: [2.46, 2.62], by: 0.5 } as const;
const YOU_CAME_BACK = lineIn(33, "ep3-14-coilemur");
const A_HAT: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 33),
  seconds: 2.8,
  moves(t, { who: [coilemur, puffball], box }, { hat, metal }) {
    const dips = dipsAt(t),
      comes = 1 - ease(t, 0, BOX_CLUNKS),
      ball = 1 - ease(t, ...BALL_COMES),
      sways = swings(t, BALL_COMES[1], 13, 4),
      down = 1 - ease(t, ...HAT_ON),
      snaps = bump(t, HAT_ON[1] - 0.04, HAT_ON[1] + 0.2);
    return {
      who: [
        {
          ...coilemur,
          ...withBox(metal, swungTail(catching(t), { right: 0, up: dips })),
          mouth: saying(YOU_CAME_BACK, t, "shut" as const),
          arms: turning(both(FRONT.hangs), both(FRONT.up), ease(t, 0.6, 0.85)),
          act(s) {
            alive(s, t, 2.1, 0.8);
            s.move(-3 * bump(t, 0.8, 1.25), 0);
            tilts(s, -6 * bump(t, 0.8, 1.3));
            s.shut(blinks(t, [0.5]));
          },
        },
        ...(ball < 1
          ? [
              {
                ...puffball,
                at: {
                  ...puffball.at,
                  x: puffball.at.x - 1.5 * ball + 0.03 * sways,
                  // (It hangs on it too, a moment late.)
                  up: puffball.at.up + 0.25 * ball + dipsAt(t - 0.06),
                },
                tilt: 14 * ball + 6 * sways,
                behind: [furBall(0.2 + t * 0.4)],
                before: [
                  furSnaps(0.2 + t),
                  ...(t > HAT_ON[0]
                    ? [
                        down > 0
                          ? tossed(hat, down)
                          : hatOn(hat, HAT_MOVES.by * ease(t, ...HAT_MOVES.at)),
                      ]
                    : []),
                ],
                act(s) {
                  alive(s, t, 3.2, 0.9);
                  tilts(s, -4);
                  s.shut(blinks(t, [1.5, 2.3], 0.2));
                  s.squash(1 + 0.03 * snaps, 1 - 0.05 * snaps);
                },
              } satisfies Actor,
            ]
          : []),
      ],
      box: box && {
        ...box,
        x: box.x - 0.75 * comes,
        up: box.up + 0.5 * comes + 0.9 * dips,
        tilt: 8 - 40 * comes + 5 * swings(t, BOX_CLUNKS, 15, 5),
      },
    };
  },
};

/** The way it takes: off Voltkit's paw into the tail's tip, along the stripes
 *  to the root, and from there into the sign. */
const ALONG = [1, 0.8, 0.6, 0.4, 0.2, 0] as const,
  RUNS_ALONG = { from: 0.14, until: 0.44, lasts: 0.2 } as const;
function alongTheTail(owner: Actor["at"], paw: Actor["at"], t: number) {
  const { from, until, lasts } = RUNS_ALONG,
    spots = [paw, ...ALONG.map((k) => spotOnTail(owner, HOLDS_BOX, k))],
    step = (until - from) / (spots.length - 1);
  return spots.slice(1).flatMap((to, i) => {
    const at = from + i * step,
      strong =
        ease(t, at, at + step) * (1 - ease(t, at + lasts, at + 2 * lasts));
    return strong > 0.02
      ? [lanceArc(spots[i], to, 0, strong, THIN, CLOSE)]
      : [];
  });
}
/** Thin and close to the tail: it runs along it. */
const THIN = { near: 0.5, far: 0.5 } as const,
  CLOSE = 0.16;
/** Voltkit's paw that is held out, from its feet. */
const PAW = { right: 0.3, up: 0.34 } as const;
/** The bolt grows and fades; the white light swells over it, once. */
const BOLT = { comes: [0.4, 0.55], goes: [0.95, 1.2] } as const,
  WHITE = { swells: [0.5, 0.95], fades: [0.95, 1.45], most: 0.72 } as const;
const ONE_BOLT: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 34),
  seconds: 1.5,
  moves(t, { who: [coilemur, puffball], lights = [] }) {
    const strong = ease(t, ...BOLT.comes) * (1 - ease(t, ...BOLT.goes)),
      white =
        WHITE.most * ease(t, ...WHITE.swells) * (1 - ease(t, ...WHITE.fades)),
      aims = ease(t, 0.05, 0.35);
    return {
      state: { night: { ...NEON_NIGHT, cat: 1 + 0.6 * strong } },
      things: [
        ...leftByTheDoor(),
        ...alongTheTail(
          coilemur.at,
          {
            ...puffball.at,
            x: puffball.at.x + PAW.right,
            up: puffball.at.up + PAW.up,
          },
          t,
        ),
        ...(strong > 0.02 ? [lanceArc(...BOLT_ENDS, 0.7, strong)] : []),
      ],
      lights: lights.map((it) => ({ ...it, power: it.power * strong })),
      before(c) {
        c.fillStyle = `rgba(238, 249, 255, ${white})`;
        c.fillRect(0, 0, FRAME.width, FRAME.height);
      },
      who: [
        {
          ...coilemur,
          mouth: t < BOLT.comes[0] ? "small" : coilemur.mouth,
          arms: turning(
            both(FRONT.hangs),
            both(FRONT.startled),
            ease(t, BOLT.comes[0], BOLT.comes[1] + 0.05),
          ),
          act: (s) => alive(s, t, 2.1, 0.8),
        },
        {
          ...puffball,
          behind: [furBall(0.2 + t * 0.4)],
          // Down on its feet again, from where the tail had it.
          at: { ...puffball.at, up: 0.16 * (1 - ease(t, 0, 0.2)) },
          arms: turning(
            both(FRONT.hangs),
            [arm("armL", FRONT.hip), arm("armR", FRONT.out)],
            aims,
          ),
          act(s) {
            alive(s, t, 3.2, 0.8);
            tilts(s, 5 * aims - 6 * bump(t, 0.4, 0.75));
          },
        },
      ],
    };
  },
};

export const BIRTHDAY: readonly Clip[] = [A_HAT, ONE_BOLT];
