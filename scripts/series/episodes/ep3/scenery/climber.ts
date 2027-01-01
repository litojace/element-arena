/**
 * Voltkit on the stairs, seen through a landing's window from the chest up, the
 * box on its head: from the side while it climbs, to one side and on the next
 * floor to the other; on the last it stops, turns to the window, leans on the
 * sill and lets its breath out. (Where it is when: up-the-flight.ts.)
 */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, strides, turning } from "../../../engine/arm-poses";
import type { TailPose } from "../../../engine/tail-chain";
import { TAILS } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { HEAD_TURNS } from "../../../props/on-crown";
import { bows, leansBack } from "../../ep2/cast/leaning";
import { SHEET } from "../cast/figure-sheet";
import { createRoofActors, type Actor } from "../cast/roof-actors";
import { BREATHS, TURNS_TO_US } from "../plan/moments";
import { facesOf } from "../shots/shot";
import {
  breathing,
  goesTo,
  onTheFlight,
  slumped,
  TOP,
  turnedToUs,
  type OnTheWay,
} from "./up-the-flight";

/** Draws it on the `k`th landing: in cm about the middle of the window's foot,
 *  up is less. */
export type Climber = (
  c: CanvasRenderingContext2D,
  t: number,
  k: number,
) => void;

/** It is so many cm high from its feet to its own ears. */
const TALL = 178;
const VOLTKIT = {
  ...{ id: "voltkit", at: { x: 0, y: 0, up: 0 } },
  ...{ mood: "sad", plain: true },
} as const satisfies Partial<Actor>;
/** How far its eyes are shut with tiredness as it climbs, by landing, and at the
 *  window. */
const HEAVY_LIDS = [0.2, 0.28, 0.34] as const,
  HALF_SHUT = 0.45;
/** It leans into the climb by so many degrees. */
const LEANS_AHEAD = 7;
/** The box leans to one side at a step and to the other at the next: so many
 *  degrees, more each floor. */
const BOX_LEANS = [2.6, 3.4, 4.2] as const;
/** Its tail goes once to and fro in two steps; at the sill it hangs. */
const TAIL_SWINGS = 9;
const walkingTail = (swing: number): TailPose => ({
  bends: TAILS.rests.bends.map((it, i) => it + (TAIL_SWINGS * swing * i) / 4),
});
/** Halfway round it is drawn narrower, for a few frames. */
const NARROW = 0.12;

/** From the side, on its way up. */
function climbing(t: number, k: number, { swing, sinks }: OnTheWay): Actor {
  const { way } = goesTo(k),
    turns = turnedToUs(t, k),
    side = way < 0 ? "left" : "right";
  return {
    ...{ ...VOLTKIT, facing: side, arms: strides("voltkit", swing) },
    tail: walkingTail(swing),
    mouth: k ? "open" : "small",
    box: {
      onHead: true,
      tip: way * BOX_LEANS[k] * swing * (1 - turns),
      view: { turn: HEAD_TURNS[side] * (1 - turns) },
    },
    act(s) {
      alive(s, t, 5, 0.8);
      leansBack(s, -LEANS_AHEAD * (1 - turns));
      bows(s, 3 * sinks);
      s.shut(Math.max(HEAVY_LIDS[k], blinks(t, [0.5, 1.4]), closed(t)));
      s.squash(1 + 0.02 * sinks, 1 - 0.03 * sinks);
    },
  };
}
/** Its eyes are shut as its head goes round. */
const closed = (t: number) =>
  bump(t, TURNS_TO_US.from - 0.02, TURNS_TO_US.until + 0.06) ** 0.5;

/** At the window, its paws on the sill. */
function atTheWindow(t: number): Actor {
  const turns = turnedToUs(t, TOP),
    { full, blows } = breathing(t),
    low = slumped(t);
  return {
    ...{ ...VOLTKIT, facing: "down", tail: TAILS.low },
    arms: turning(both(FRONT.hangs), both(ON_SILL), ease(t, ...LEANS_ON_IT)),
    ...(blows > 0.12
      ? { says: "pucker" as const }
      : { mouth: full > 0.2 ? ("agape" as const) : ("small" as const) }),
    box: {
      onHead: true,
      tip: 2.5 * low - 1.5 * full,
      view: { turn: HEAD_TURNS.left * (1 - turns) },
    },
    act(s) {
      alive(s, t, 3, 0.5);
      const { head } = s.p;
      head.y += 3.4 * low - 1.8 * full;
      // Its cheeks are full of what it blows out.
      head.scaleX *= 1 + 0.035 * blows;
      s.squash(1 - 0.015 * full + 0.025 * low, 1 + 0.035 * full - 0.045 * low);
      s.shut(clamp(Math.max(HALF_SHUT + 0.25 * blows, closed(t))));
    },
  };
}
/** Both paws over the sill's edge, before its chest. */
const ON_SILL = { upper: 50, fore: -78 } as const,
  LEANS_ON_IT = [TURNS_TO_US.until - 0.06, BREATHS[0].in + 0.2] as const;

/** How it is on the `k`th landing at `t`. */
export const climberAt = (t: number, k: number): Actor =>
  turnedToUs(t, k) < 0.5 ? climbing(t, k, onTheFlight(t, k)) : atTheWindow(t);
/** Every way it is seen, and all its faces: for whoever has it stand. */
export const climberActors = () =>
  createRoofActors(["voltkit"], {
    voltkit: [climberAt(0, 0), atTheWindow(BREATHS[0].from)].flatMap(
      (it) => facesOf([it]).voltkit ?? [],
    ),
  });

export async function paintClimber(): Promise<Climber> {
  const actors = await climberActors();
  actors.settle([climberAt(0, 0)]);
  return (c, t, k) => {
    actors.stand([climberAt(t, k)], t);
    const on = onTheFlight(t, k),
      turns = turnedToUs(t, k),
      // (The sheet is drawn once a call: it is this landing's now.)
      wall = c.getTransform(),
      size = TALL / SHEET.dense,
      narrow = 1 - NARROW * bump(turns, 0, 1),
      leansIn = k === TOP ? ease(t, ...LEANS_ON_IT) : 0;
    c.save();
    c.translate(on.x, -on.up);
    // The wall is seen from below, and so flatter; it stands and stays itself.
    // (Nearer to us as it leans on the sill.)
    const near = mix(1, 1.05, leansIn);
    c.scale((wall.d / wall.a) * narrow * near, near);
    c.drawImage(
      actors.sheetOf("voltkit"),
      ...([(-SHEET.wide / 2) * TALL, -SHEET.foot * TALL] as const),
      ...([
        SHEET.wide * SHEET.dense * size,
        SHEET.high * SHEET.dense * size,
      ] as const),
    );
    c.restore();
  };
}
