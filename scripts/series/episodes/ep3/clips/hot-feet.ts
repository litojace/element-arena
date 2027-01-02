/** Shot 30: "Best night ever!" Coilemur hops on hot coals from foot to foot, and
 *  every hop shakes its guest up and down on its tail, a moment late. */
import { alive } from "../../../engine/acting";
import { arm, both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { bump, clamp, ease, mix, swings } from "../../../engine/time";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { HOT_HOPS, POPS_OFF_AGAIN } from "../plan/moments";
import { hotCoals } from "../props/hot-coals";
import { TOWEL_LIES } from "../props/left-by-the-door";
import { HOLDS } from "../props/pulling-tail";
import type { RoofThings } from "../props/roof-things";
import { slippedGoggles } from "../props/slipped-goggles";
import { spotOnTail } from "../props/spot-on-tail";
import { HANGS_LONG, towelOnHead } from "../props/towel";
import { towelLetGo } from "../props/towel-let-go";
import { HUGGED } from "../shots/flies-backward";
import { coilemurPulls } from "../shots/hangs-on-tail";
import { wireBetween } from "../shots/runs-for-it";
import { COALS_GLOW, HOT, SHORT_CIRCUIT } from "../shots/short-circuit";
import { shotOf, type Clip } from "./clip";
import { gallop } from "./gallop";
import { lineIn, saying } from "./lines";
import { poppedTo, pushing, streaming, type PopsOff } from "./pops-off";
import { sorry, strewn } from "./strews-coals";
import { stuck } from "./stuck";
import { rootRises, swungTail, type Swing } from "./swinging";

const BEST_NIGHT_EVER = lineIn(30, "ep3-15-coilemur");
/** It comes down from shot 27's last hop, turned to its door. */
const COMES_DOWN = { until: 0.14, high: 0.1, from: -0.12 } as const;
/** From foot to foot; its knees bend under it between two hops. */
const HOPS = { ...HOT_HOPS, high: 0.19, aside: 0.05, late: 0.1 } as const;
/** Which hop it is in, and how far through it. */
const hopAt = (t: number) => Math.max(0, t - HOPS.from) * HOPS.pace,
  sideAt = (t: number) => (t < HOPS.from ? 0 : Math.cos(Math.PI * hopAt(t)));
/** In the air for so much of each hop; the rest is the floor's. */
const IN_AIR = 0.72;
function upAt(t: number) {
  if (t < HOPS.from)
    return COMES_DOWN.high * (1 - ease(t, 0, COMES_DOWN.until));
  const k = (hopAt(t) % 1) / IN_AIR;
  return k < 1 ? HOPS.high * 4 * k * (1 - k) : 0;
}
/** How deep it is in its knees, and how much that hurts. */
function landsAt(t: number) {
  if (t < HOPS.from) return bump(t, 0.1, HOPS.from);
  const k = hopAt(t) % 1;
  return k < IN_AIR ? 0 : Math.sin((Math.PI * (k - IN_AIR)) / (1 - IN_AIR));
}
const ownerAt = (t: number): Actor["at"] => ({
  ...HOT.coilemur,
  x:
    HOT.coilemur.x +
    HOPS.aside * sideAt(t) +
    COMES_DOWN.from * (1 - ease(t, 0, COMES_DOWN.until)),
  up: upAt(t),
});
/** The hop goes along the tail to who hangs on it, and shakes it. */
const shakenAt = (t: number): Swing => {
  const late = t - HOPS.late,
    starts = ease(t, HOPS.from, HOPS.from + 0.5);
  return {
    right: 0.05 * starts * sideAt(late) + 0.03 * swings(t, 0.1, 12, 4),
    up: 1.05 * upAt(Math.max(0, late)) - 0.06 * landsAt(late) * starts,
    turn: 7 * starts * sideAt(late - 0.05) + 4 * swings(t, 0.1, 12, 4),
  };
};
/** (What lies on the floor stays there while its owner is in the air.) */
const tailAt = (t: number) => rootRises(HOLDS, upAt(t));

const { from: PUSHES, pops: POPS } = POPS_OFF_AGAIN,
  OFF: PopsOff = {
    ...{ x: HOT.voltkit.x, from: PUSHES, pops: POPS },
    ...{ far: 0.16, pace: 3.9 },
  };
function shaken(metal: RoofThings["metal"], t: number): Actor[] {
  const { up } = shakenAt(t),
    shock = landsAt(t - HOPS.late);
  return stuck(metal, t, {
    ...{ swingAt: shakenAt, tailAt },
    kicks: 1.1 * sideAt(t - 2 * HOPS.late),
    coilemur: coilemur(t),
    voltkit: {
      ...{ at: HOT.voltkit, mouth: shock > 0.5 ? "strained" : "flat" },
      ...{ mood: "worried", gaze: undefined, plain: true },
      // (Its own tail flies up as it falls, and down as it rises.)
      tail: {
        bends: [-30, -52, -70, -78, -60].map(
          (it, i) => it + 9 * i * (upAt(t - 0.22) / HOPS.high - 0.5),
        ),
        edge: 0,
      },
      before: [slippedGoggles(0.34), towelOnHead(towelAt(t))],
      act(s) {
        s.p.ears.y -= 1.6 * (upAt(t - 0.16) - up) * 10;
        s.p.head.y += 2.2 * shock;
        s.shut(ease(shock, 0.35, 0.7));
      },
    },
  });
}
/** Its ends fly up a moment after the head has gone down. */
const towelAt = (t: number) => {
  const flaps = upAt(t - 0.2) - upAt(t - HOPS.late),
    [right, down] = HANGS_LONG.drawn ?? [0, 0];
  return {
    ...HANGS_LONG,
    ends: 10 * flaps,
    drawn: [right + 20 * flaps, down - 30 * flaps] as [number, number],
  };
};
function coilemur(t: number): Partial<Actor> {
  const at = ownerAt(t),
    air = at.up / HOPS.high,
    lands = landsAt(t),
    side = sideAt(t),
    turned = t > COMES_DOWN.until - 0.04;
  return {
    ...{ at, facing: turned ? "down" : "right", mood: "happy" },
    gaze: t > 0.2 && t < HOPS.from + 0.1 ? "down" : undefined,
    mouth: saying(BEST_NIGHT_EVER, t, "open" as const, "happy"),
    legs: at.up > 0.015 && turned ? hangingLegs(1.9 * side, 6) : undefined,
    arms: turned
      ? turning(
          both(FRONT.shows),
          both(FRONT.up),
          0.25 + 0.75 * clamp(upAt(t - 0.06) / HOPS.high),
        )
      : both(SIDE.farReaches, SIDE.hangs),
    act(s) {
      alive(s, t, 2.1, 0.6);
      s.squash(1 + 0.07 * lands - 0.02 * air, 1 - 0.1 * lands + 0.04 * air);
      tilts(s, turned ? -6 * side * air : 0);
      // (Hips first, and the head after them; the ears last.)
      s.p.head.rotation += 0.09 * sideAt(t - 0.09);
      s.p.ears.y += 10 * (upAt(t) - upAt(t - 0.1));
      s.shut(Math.max(0.85 * lands, 0));
    },
  };
}
/** Pop, and away to the left, the box in its arms. */
function away(t: number): Actor {
  const at = { ...HOT.voltkit, x: poppedTo(OFF, t) },
    k = clamp((t - POPS) / 0.32),
    { legs, up } = gallop(2.6 * (t - POPS)),
    still: Actor = {
      ...{ id: "voltkit", facing: "left", layer: 3, box: HUGGED, at },
      ...{ mood: "determined", mouth: "shout" },
      arms: [
        arm("armL", SIDE.farHolds),
        { ...arm("armR", SIDE.points), layer: "over" },
      ],
      act: (s) => leansBack(s, -9 * ease(t, PUSHES, POPS)),
    };
  if (t < POPS) return pushing(still, OFF, t);
  return {
    ...{ ...still, legs, tail: streaming(t) },
    at: { ...at, up: mix(at.up + 0.14 * Math.sin(Math.PI * k), up, k) },
  };
}
/** From its feet to the towel's lower edge. */
const OVER_IT = 0.37,
  /** In degrees, clockwise. */
  FALLS_TURNED = 6;
/** Its head turns out from under the towel, which stays there for a moment, and
 *  falls. */
function dropsTowel(t: number) {
  const at = TOWEL_LIES,
    { right, up } = shakenAt(PUSHES),
    falls = Math.max(0, t - POPS + 0.04);
  return towelLetGo(
    {
      x: mix(HOT.voltkit.x + right, at.x, clamp(falls / 0.36)),
      y: HOT.voltkit.y,
      up: Math.max(0, HOT.voltkit.up + up + OVER_IT - 4.9 * falls ** 2),
    },
    FALLS_TURNED + 14 * swings(t, PUSHES, 9, 3),
  );
}

export const HOT_FEET: Clip = {
  shot: shotOf(SHORT_CIRCUIT, 30),
  seconds: 6.3,
  faces: {
    coilemur: [{ from: 0, mood: "happy", gaze: "down" }],
    voltkit: [
      { from: 0, mood: "worried", plain: true },
      { from: 0, mood: "determined" },
    ],
  },
  moves(t, { who }, { metal }) {
    const runs = t >= PUSHES,
      free = t >= POPS,
      runner = away(t),
      tail = swungTail(tailAt(t), {
        right: free
          ? 0.14 * swings(t, POPS, 13, 3)
          : -0.05 * ease(t, PUSHES, POPS),
        up: 0,
      }),
      pyranda = who.filter(({ id }) => id === "pyranda");
    return {
      things: [
        hotCoals(strewn(t)),
        ...(runs ? [dropsTowel(t)] : []),
        ...(free
          ? wireBetween(spotOnTail(ownerAt(t), tail, 1), runner).things
          : []),
      ],
      lights: [COALS_GLOW],
      who: [
        ...(runs
          ? [runner, coilemurPulls(metal, coilemur(t), tail)]
          : shaken(metal, t)),
        ...pyranda.map((it) => sorry(it, t, landsAt(t))),
      ],
    };
  },
};
