/**
 * What each of the three who wear a raincoat does before the camera of
 * coat-page.ts: a still of every pose the film has them in, and the two that
 * move. `who` is the only thing in which they differ, but for Pyranda, who alone
 * crawls and holds out a nut.
 */
import { alive, onItsWay } from "../../../engine/acting";
import { atRest, both, FRONT, posesOf } from "../../../engine/arm-poses";
import { gaitAt, runOver } from "../../../engine/gait";
import { sittingLegsToUs } from "../../../engine/legs";
import { RIG_TALL } from "../../../engine/studio";
import { swaying, tailOf } from "../../../engine/tail-poses";
import { hasTail } from "../../../engine/tail-art";
import { bows } from "../../ep2/cast/leaning";
import { stridesClear } from "../cast/clawed";
import type { Actor } from "../cast/roof-actors";
import { comeBy, crawling, type Pull } from "../clips/crawl";
import { NUT_HELD_OUT } from "../shots/it-said-hi";
import type { Move, Wearer } from "./coat-wearers";

/** Who it is at a moment. */
export type Told = (t: number) => Actor;
type Pose = (who: Wearer) => Told;

export const AT = { x: 0, y: 0.4, up: 0 } as const;
const SIZE = 1 / RIG_TALL,
  WAY = runOver({
    ...{ from: -3, to: 3, size: SIZE },
    ...{ step: 17, reach: 9, rises: 2, lifts: 4.5 },
  });
const one = (
  who: Wearer,
  tail: Parameters<typeof tailOf>[1],
  look: Partial<Actor>,
): Actor => ({
  ...{ id: who, facing: "right", at: AT, mood: "normal", mouth: "shut" },
  ...(hasTail(who) && { tail: tailOf(who, tail, look.facing) }),
  ...look,
});
const breathing =
  (t: number): Required<Actor>["act"] =>
  (s) =>
    alive(s, t, 4, 0.8);
/** A limp tail behind one who crawls. */
const DRAGS = [-104, -104, -84, -64, -40];
const PULLS: readonly Pull[] = [
  { at: 0.6, long: 0.5, brings: 0.08 },
  { at: 1.6, long: 0.5, brings: 0.08 },
  { at: 2.6, long: 0.5, brings: 0.08 },
];
const GOES = 0.42;
/** Down beside the body, or on the lap of one who sits: Pyranda alone lets
 *  them hang there too, to lean on. */
const down = (who: Wearer) =>
    both(posesOf(who).side.farHangs, posesOf(who).side.hangs),
  seated = (who: Wearer) =>
    who === "pyranda" ? down(who) : atRest(who, { fromUs: false, sits: 1 });
const sits: Pose = (who) => (t) =>
    one(who, "pleased", {
      ...{ sits: 1, arms: seated(who) },
      act(s) {
        breathing(t)?.(s);
        bows(s, 7 * Math.sin(t * 2.4));
      },
    }),
  stands: Pose = (who) => (t) =>
    one(who, "rests", {
      ...{ arms: down(who), act: breathing(t) },
    }),
  crawls =
    (steps: readonly Pull[], from: number): Pose =>
    (who) =>
    (t) => {
      const { up, ...pose } = crawling(t, steps);
      return one(who, "low", {
        at: { ...AT, x: comeBy(t, steps) - from, up },
        ...{ mood: "hurt", tail: { bends: DRAGS } },
        ...pose,
        act: (s) => s.squash(0.94, 1.3),
      });
    },
  givesNut: Pose = (who) => (t) =>
    one(who, "pleased", {
      ...{ sits: 1, arms: NUT_HELD_OUT, mouth: "open", act: breathing(t) },
    }),
  runs: Pose = (who) => (t) => {
    const x = GOES * 2 * t - 0.4,
      gait = gaitAt(WAY, { x, y: 0, size: SIZE }, "right");
    return one(who, "stiff", {
      ...{ at: { ...AT, x }, legs: gait.legs },
      ...{ arms: stridesClear(who, gait.swing), mood: "surprised" },
      act(s) {
        onItsWay(s, gait);
        s.spin(0.14);
      },
    });
  },
  faces: Pose = (who) => (t) =>
    one(who, "rests", {
      ...{
        facing: "down",
        arms: who === "mossloth" ? undefined : both(FRONT.hangs),
        act: breathing(t),
      },
    }),
  sitsToUs: Pose = (who) => (t) =>
    one(who, "rests", {
      ...{ facing: "down", sits: 1, legs: sittingLegsToUs() },
      ...{ arms: undefined, act: breathing(t) },
    }),
  fromBehind: Pose = (who) => (t) =>
    one(who, "rests", { facing: "up", act: breathing(t) });

type Still = readonly [Pose, at: number];
const EVERYONE: Record<string, Still> = {
    ...{ sits: [sits, 0], runs: [runs, 0.42], front: [faces, 0] },
  },
  THE_TWO: Record<string, Still> = {
    ...EVERYONE,
    ...{ stands: [stands, 0], "sits-to-us": [sitsToUs, 0] },
    behind: [fromBehind, 0],
  };
/** Each pose, and the moment of it that a still shows. */
export const POSES: Record<Wearer, Record<string, Still>> = {
  pyranda: {
    ...EVERYONE,
    ...{ crawls: [crawls(PULLS, 0.02), 1.35], nut: [givesNut, 0] },
  },
  ...{ voltkit: THE_TWO, mossloth: THE_TWO },
};

/** Moving: sitting and breathing, two strides, and three steps on all fours
 *  with a stop. */
const STEPS: readonly Pull[] = [
  { at: 0.5, long: 0.42, brings: 0.08 },
  { at: 1.15, long: 0.42, brings: 0.08 },
  { at: 1.8, long: 0.42, brings: 0.05 },
];
const breathes: Pose = (who) => (t) =>
  one(who, "pleased", {
    ...{ sits: 1, at: { ...AT, x: -0.25 }, act: breathing(t) },
    arms: seated(who),
  });
/** Its back to us, the tail there and back: once in the two seconds. */
const swings: Pose = (who) => (t) => {
  const it = fromBehind(who)(t);
  return {
    ...it,
    tail: it.tail && swaying(it.tail, (t * Math.PI) / 1.7, 26),
  };
};
export const MOVES: Record<Move, { pose: Pose; seconds: number }> = {
  sits: { pose: breathes, seconds: 2 },
  crawls: { pose: crawls(STEPS, 0.13), seconds: 3 },
  runs: { pose: runs, seconds: 1 },
  "sits-to-us": { pose: sitsToUs, seconds: 2 },
  behind: { pose: swings, seconds: 2 },
};
