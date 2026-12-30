/**
 * In the page: Pyranda's raincoat in five poses, close: sitting, crawling,
 * holding out a nut, running, and from the front; and three seconds of it
 * moving. For draw-coat.mts and film-coat.mts.
 */
import { alive, onItsWay } from "../../../engine/acting";
import { both, FRONT, SIDE, strides } from "../../../engine/arm-poses";
import type { FaceTable } from "../../../engine/faces";
import type { FontUrls } from "../../../engine/fonts";
import { gaitAt, runOver } from "../../../engine/gait";
import { newCanvas } from "../../../engine/paint";
import { RIG_TALL } from "../../../engine/studio";
import { TAILS } from "../../../engine/tail-poses";
import { bows } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import {
  comeBy,
  crawling,
  goingOver,
  goneAhead,
  type Pull,
} from "../clips/crawl";
import { DRAGS } from "../clips/crawls-out";
import { withLife } from "../clips/lives";
import { withPaces } from "../clips/paces";
import { bump, ease, mix } from "../../../engine/time";
import { NEON_NIGHT } from "../roof/night";
import type { Ground } from "../roof/on-ground";
import { facing } from "../roof/views";
import { createRoofStage } from "../roof-stage";
import { NUT_HELD_OUT } from "../shots/by-the-flame";
import { ALL_SHUT } from "../shots/shot";

const AT = { x: 0, y: 0.4, up: 0 } as const,
  SIZE = 1 / RIG_TALL,
  WAY = runOver({
    ...{ from: -3, to: 3, size: SIZE },
    ...{ step: 17, reach: 9, rises: 2, lifts: 4.5 },
  });
const pyranda = (look: Partial<Actor>): Actor => ({
  ...{ id: "pyranda", facing: "right", at: AT, tail: TAILS.pleased },
  ...{ mood: "normal", mouth: "shut" },
  ...look,
});
const PULLS: readonly Pull[] = [
  { at: 0.6, long: 0.5, brings: 0.08 },
  { at: 1.6, long: 0.5, brings: 0.08 },
  { at: 2.6, long: 0.5, brings: 0.08 },
];
const GOES = 0.42;
type Told = (t: number) => Actor;
const sits: Told = (t) =>
    pyranda({
      sits: 1,
      arms: both(SIDE.farHangs, SIDE.hangs),
      act(s) {
        alive(s, t, 4, 0.8);
        bows(s, 7 * Math.sin(t * 2.4));
      },
    }),
  crawls: Told = (t) => {
    const { up, ...pose } = crawling(t, PULLS);
    return pyranda({
      at: { ...AT, x: comeBy(t, PULLS) - 0.02, up },
      ...{ mouth: "small", mood: "hurt", tail: { bends: DRAGS } },
      ...pose,
      act: (s) => s.squash(0.94, 1.3),
    });
  },
  givesNut: Told = (t) =>
    pyranda({
      ...{ sits: 1, arms: NUT_HELD_OUT, mouth: "open" },
      act: (s) => alive(s, t, 4, 0.8),
    }),
  runs: Told = (t) => {
    const x = GOES * 2 * t - 0.4,
      gait = gaitAt(WAY, { x, y: 0, size: SIZE }, "right");
    return pyranda({
      ...{ at: { ...AT, x }, legs: gait.legs, tail: TAILS.stiff },
      ...{ arms: strides("pyranda", gait.swing), mood: "surprised" },
      act(s) {
        onItsWay(s, gait);
        s.spin(0.14);
      },
    });
  },
  faces: Told = (t) =>
    pyranda({
      ...{ facing: "down", arms: both(FRONT.hangs) },
      act: (s) => alive(s, t, 4, 0.8),
    });
/** Each pose, and the moment of it that a still shows. */
const POSES: Record<string, readonly [Told, number]> = {
  sits: [sits, 0],
  crawls: [crawls, 1.35],
  nut: [givesNut, 0],
  runs: [runs, 0.42],
  front: [faces, 0],
};
/** All the looks they have. */
const FACES: FaceTable = {
  pyranda: [
    { from: 0, mood: "normal" },
    { from: 0, mood: "hurt" },
    { from: 0, mood: "surprised" },
  ],
};
const LOOK = {
  lens: facing(0, 1.6, { horizon: 260, y: AT.y }),
  state: { ...ALL_SHUT, night: NEON_NIGHT, openSide: true },
};
/** Of the whole picture: around the figure. */
const CROP = { y: 960, high: 900 } as const;

type Stage = Awaited<ReturnType<typeof createRoofStage>>;
/** One for all of them: each holds many large sheets. */
const stageForAll = (fonts: FontUrls, bare = false) =>
  createRoofStage(fonts, ["pyranda"], FACES, undefined, bare ? {} : undefined);
/** One pose by itself: it comes to rest there before its first picture. */
function openPose(stage: Stage, told: Told, lens = LOOK.lens) {
  const tails = stage.actors.studio.tails!;
  const living = (t: number) =>
    withPaces(
      (at) =>
        at === t
          ? withLife(
              (then) => [told(then)],
              t,
              (id, side) => tails.ownBends(id, side),
            )
          : [told(at)],
      t,
    );
  let last: number | undefined;
  return (t: number) => {
    const actors = living(t),
      since = t - (last ?? t);
    if (last === undefined) stage.actors.settle(actors);
    last = t;
    const { canvas: whole } = stage.picture({ ...LOOK, lens, actors }, since);
    stage.goesOn(since);
    const { canvas, c } = newCanvas(1080, CROP.high);
    c.drawImage(whole, 0, -CROP.y);
    return canvas.toDataURL("image/jpeg", 0.92);
  };
}
/** `bare`: without coat and cap, to see how the body itself is. */
export async function drawCoats(fonts: FontUrls, bare = false) {
  const stage = await stageForAll(fonts, bare);
  return Object.entries(POSES).map(([name, [told, at]]) => ({
    name,
    url: openPose(stage, told)(at),
  }));
}
/** It sits, goes over onto mitts and knees, crawls three steps and stops:
 *  told as one. */
const GOES_OVER = [0.7, 1.35] as const,
  STEPS: readonly Pull[] = [
    { at: 1.75, long: 0.42, brings: 0.08 },
    { at: 2.4, long: 0.42, brings: 0.08 },
    { at: 3.05, long: 0.42, brings: 0.05 },
  ],
  SEAT_AT = -0.52;
const goesOff: Told = (t) => {
  const over = ease(t, ...GOES_OVER),
    { up, ...pose } = over < 1 ? goingOver(over, t, STEPS) : crawling(t, STEPS),
    waits = 0.06 * bump(t, 0.35, 0.8);
  return pyranda({
    ...{ mood: over > 0.6 ? "hurt" : "normal", mouth: "shut" },
    tail: {
      bends: TAILS.pleased.bends.map((it, i) =>
        mix(it, bendAt(DRAGS, i, TAILS.pleased.bends.length), over),
      ),
    },
    ...pose,
    at: { ...AT, x: SEAT_AT + goneAhead(over) + comeBy(t, STEPS), up },
    act(s) {
      s.squash(mix(1, 0.94, over), mix(1, 1.3, over));
      alive(s, t, 4, 0.8 * (1 - over));
      s.spin(-waits);
    },
  });
};
const bendAt = (bends: readonly number[], i: number, of: number) => {
  const at = (i / (of - 1)) * (bends.length - 1),
    low = Math.min(bends.length - 2, Math.floor(at));
  return mix(bends[low], bends[low + 1], at - low);
};
/** Its lowest edge is this near the floor, in heights (clips/check-ground.mts):
 *  soles are drawn a little under the line a figure stands on. */
const NEAR_FLOOR = [-0.06, 0.005] as const;
const offFloor = ({ who, sole, floor }: Ground) =>
  sole - floor < NEAR_FLOOR[0] || sole - floor > NEAR_FLOOR[1]
    ? [`${who}: ${(sole - floor).toFixed(3)} over the floor`]
    : [];
const WIDE = facing(0, 2.1, { horizon: 420, y: AT.y });
export async function openCoat(fonts: FontUrls, bare = false) {
  const stage = await stageForAll(fonts, bare),
    draw = openPose(stage, goesOff, WIDE);
  return {
    seconds: 4,
    frame(t: number) {
      const url = draw(t);
      return { url, faults: stage.grounds().flatMap(offFloor) };
    },
  };
}
