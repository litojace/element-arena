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
import { crawling, type Pull } from "../clips/crawl";
import { DRAGS } from "../clips/crawls-out";
import { withLife } from "../clips/lives";
import { withPaces } from "../clips/paces";
import { nearArmOver } from "../props/near-arm-over";
import { HEAD_PARTS, raisedHead } from "../props/raised-head";
import { NEON_NIGHT } from "../roof/night";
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
  { at: 0.6, long: 0.5, reaches: 1 },
  { at: 1.6, long: 0.5, reaches: 1 },
  { at: 2.6, long: 0.5, reaches: 1 },
];
const GOES = 0.42;
const comeBy = (t: number) =>
  PULLS.reduce(
    (all, { at, long }) =>
      all + 0.2 * Math.max(0, Math.min(1, (t - at) / long)),
    0,
  );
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
  crawls: Told = (t) =>
    pyranda({
      at: { ...AT, x: comeBy(t) - 0.2 },
      ...{ aside: -0.24, mouth: "small", mood: "hurt", tail: { bends: DRAGS } },
      ...crawling(t, PULLS),
      without: HEAD_PARTS,
      before: [raisedHead(-84, -10, 17), nearArmOver],
      act: (s) => s.squash(0.94, 1.3),
    }),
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
const CROP = { y: 960, high: 900 } as const,
  /** How long each goes on in the clip, in seconds. */
  LASTS = 1;

type Stage = Awaited<ReturnType<typeof createRoofStage>>;
/** One for all of them: each holds many large sheets. */
const stageForAll = (fonts: FontUrls) =>
  createRoofStage(fonts, ["pyranda"], FACES);
/** One pose by itself: it comes to rest there before its first picture. */
function openPose(stage: Stage, told: Told) {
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
    const { canvas: whole } = stage.picture({ ...LOOK, actors }, since);
    stage.goesOn(since);
    const { canvas, c } = newCanvas(1080, CROP.high);
    c.drawImage(whole, 0, -CROP.y);
    return canvas.toDataURL("image/jpeg", 0.92);
  };
}
export async function drawCoats(fonts: FontUrls) {
  const stage = await stageForAll(fonts);
  return Object.entries(POSES).map(([name, [told, at]]) => ({
    name,
    url: openPose(stage, told)(at),
  }));
}
/** Sitting, crawling and running, a second or so of each. */
export async function openCoat(fonts: FontUrls) {
  const stage = await stageForAll(fonts),
    parts = [sits, crawls, runs].map((told) => openPose(stage, told));
  return {
    seconds: LASTS * parts.length,
    frame(t: number) {
      const i = Math.min(parts.length - 1, Math.floor(t / LASTS + 1e-6));
      return { url: parts[i](t - i * LASTS), faults: [] };
    },
  };
}
