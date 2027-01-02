/** Shots 33 and 34: home on the tail; a birthday hat, which is one kindness too
 *  many; and one bolt goes off along the tail into the neon cat. */
import { FRAME } from "../../../engine/camera";
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, turning } from "../../../engine/arm-poses";
import { bump, ease, mix, swings } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { A_HAT as HAT, BOLT_OFF } from "../plan/moments";
import { hatOn, hatOnItsWay, type Hat } from "../props/hat-on";
import { lanceArc } from "../props/lance-arc";
import { spotOnTail } from "../props/spot-on-tail";
import { NEON_NIGHT } from "../roof/night";
import { BOLT_ENDS, SHORT_CIRCUIT, withBox } from "../shots/short-circuit";
import { HOLDS_BOX } from "../shots/tail-at-rest";
import { shotOf, type Clip } from "./clip";
import { swungTail } from "./swinging";

const { lands: LANDS, comes: COMES, on: ON } = HAT,
  { looksUp: LOOKS_UP, looksDown: LOOKS_DOWN } = HAT;
/** The last hop home: from the left, all of them in one piece. */
const LAST_HOP = { from: -0.34, high: 0.13, began: -0.06 } as const;
const hopsIn = (t: number) => ({
  x: LAST_HOP.from * (1 - ease(t, LAST_HOP.began, LANDS)),
  up: LAST_HOP.high * bump(t, LAST_HOP.began, LANDS),
});
/** The hat on its way, `left` of that still to go: held up from behind
 *  Coilemur's back, over the box, in rig units about where it sits. */
const handedOver = (hat: Hat, left: number) =>
  hatOnItsWay(hat, {
    right: 84 * left,
    over: 20 * Math.sin(Math.PI * left) - 8 * left,
    turn: 20 * left,
  });
/** How far the tail is off its place, in heights: it dips as its owner lands
 *  and as the elastic snaps, and breathes. */
const dipsAt = (t: number) =>
  -0.06 * swings(t, LANDS, 11, 3.4) -
  0.03 * swings(t, ON, 13, 4) +
  0.008 * Math.sin(t * 3.4);
/** Its own light, as it gets an idea. */
const IDEA = [LOOKS_DOWN + 0.1, 1.98] as const,
  DULL = 0.35;
const A_HAT: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 33),
  seconds: 2,
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      { from: LOOKS_UP, mood: "normal", gaze: "up" },
    ],
  },
  moves(t, { who: [coilemur, voltkit], box }, { hat, metal }) {
    const dips = dipsAt(t),
      hops = hopsIn(t),
      late = hopsIn(t - 0.05),
      left = 1 - ease(t, COMES, ON),
      reaches = ease(t, COMES - 0.1, COMES + 0.12),
      // (It lets go of it, and beams.)
      beams = ease(t, ON + 0.06, ON + 0.3),
      lands = bump(t, LANDS - 0.03, LANDS + 0.24),
      snaps = bump(t, ON - 0.04, ON + 0.2);
    return {
      who: [
        {
          ...coilemur,
          ...withBox(metal, swungTail(HOLDS_BOX, { right: 0, up: dips })),
          at: { ...coilemur.at, x: coilemur.at.x + hops.x, up: hops.up },
          mouth: beams > 0.3 ? "open" : "shut",
          arms: turning(
            turning(both(FRONT.hangs), both(FRONT.shows), reaches),
            both(FRONT.up),
            beams,
          ),
          act(s) {
            alive(s, t, 2.1, 0.8);
            s.squash(1 + 0.05 * lands, 1 - 0.07 * lands);
            tilts(s, -5 * reaches * (1 - beams));
            s.shut(blinks(t, [0.5]));
          },
        },
        {
          ...voltkit,
          gaze: t > LOOKS_UP && t < LOOKS_DOWN ? "up" : undefined,
          glows: mix(DULL, 1, ease(t, ...IDEA)),
          at: {
            ...voltkit.at,
            x: voltkit.at.x + late.x,
            // (It stands by it, and comes down a moment late.)
            up: late.up,
          },
          before:
            t > COMES ? [left > 0 ? handedOver(hat, left) : hatOn(hat)] : [],
          act(s) {
            alive(s, t, 3.2, 0.9);
            tilts(s, -4);
            s.shut(blinks(t, [LOOKS_UP - 0.08, LOOKS_DOWN - 0.06], 0.18));
            s.squash(
              1 + 0.03 * snaps + 0.05 * lands,
              1 - 0.05 * snaps - 0.07 * lands,
            );
          },
        },
      ],
      box: box && {
        ...box,
        x: box.x + hops.x,
        up: box.up + hops.up + 0.9 * dips,
        tilt: 8 + 3 * swings(t, LANDS, 15, 5),
      },
    };
  },
};

/** The way it takes: off Voltkit's paw into the tail's tip, along the stripes
 *  to the root, and from there into the sign. */
const ALONG = [1, 0.8, 0.6, 0.4, 0.2, 0] as const,
  RUNS_ALONG = {
    from: BOLT_OFF - 0.26,
    until: BOLT_OFF + 0.04,
    lasts: 0.2,
  } as const;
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
const BOLT = {
    comes: [BOLT_OFF, BOLT_OFF + 0.15],
    goes: [BOLT_OFF + 0.55, BOLT_OFF + 0.8],
  } as const,
  WHITE = {
    swells: [BOLT_OFF + 0.1, BOLT_OFF + 0.55],
    fades: [BOLT_OFF + 0.55, BOLT_OFF + 1.05],
    most: 0.72,
  } as const;
const ONE_BOLT: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 34),
  seconds: 1.9,
  moves(t, { who: [coilemur, voltkit], lights = [] }) {
    const strong = ease(t, ...BOLT.comes) * (1 - ease(t, ...BOLT.goes)),
      white =
        WHITE.most * ease(t, ...WHITE.swells) * (1 - ease(t, ...WHITE.fades)),
      aims = ease(t, 0.05, 0.35);
    return {
      state: { night: { ...NEON_NIGHT, cat: 1 + 0.6 * strong } },
      things: [
        ...alongTheTail(
          coilemur.at,
          {
            ...voltkit.at,
            x: voltkit.at.x + PAW.right,
            up: voltkit.at.up + PAW.up,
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
          ...voltkit,
          // Down on its feet, from where the tail had it.
          at: { ...voltkit.at, up: 0.16 * (1 - ease(t, 0, 0.2)) },
          arms: turning(
            both(FRONT.hangs),
            [arm("armL", FRONT.hip), arm("armR", FRONT.out)],
            aims,
          ),
          act(s) {
            alive(s, t, 3.2, 0.8);
            tilts(s, 5 * aims - 6 * bump(t, BOLT_OFF, BOLT_OFF + 0.35));
          },
        },
      ],
    };
  },
};

export const BIRTHDAY: readonly Clip[] = [A_HAT, ONE_BOLT];
