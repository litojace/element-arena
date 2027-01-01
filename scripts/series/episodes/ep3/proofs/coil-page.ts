/**
 * In the page: Coilemur's tail as the thing the story turns on, long and in the
 * clear: at rest, curious, and working with Voltkit stuck on it. Stills for
 * draw-coil.mts.
 */
import { alive } from "../../../engine/acting";
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import type { FontUrls } from "../../../engine/fonts";
import { hangingLegs } from "../../../engine/legs";
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import type { Actor } from "../cast/roof-actors";
import { HANGS_FOR, hangsByTheCoat } from "../clips/hangs-by-the-coat";
import { withLife } from "../clips/lives";
import { withPaces } from "../clips/paces";
import { swungTail } from "../clips/swinging";
import {
  coilTail,
  POST,
  stuckOn,
  type CoilTail,
  type Stuck,
} from "../props/coil-tail";
import { createRoofThings, type RoofThings } from "../props/roof-things";
import { facing } from "../roof/views";
import { NEON_NIGHT } from "../roof/night";
import { createRoofStage } from "../roof-stage";
import { HUGGED, TRAILING } from "../shots/flies-backward";
import { ALL_SHUT, facesOf } from "../shots/shot";

const Y = 0.4,
  AT = { x: 0.75, y: Y, up: 0 } as const;
/** One champion's height, curled over at its end. */
const RESTS: CoilTail = {
  spine: [
    [0, 0, 8],
    [-32, 9, 9.4],
    [-72, 6, 10.8],
    [-104, -12, 11.6],
    [-116, -42, 12],
    [-102, -68, 12],
    [-78, -66, 11.6],
    [-74, -46, 11.2],
  ],
  turns: 11,
};
/** Up beside its head and over its ears. */
const CURIOUS: CoilTail = {
  spine: [
    [0, 0, 8],
    [-36, 9, 9.6],
    [-74, 0, 10.8],
    [-96, -34, 11.6],
    [-100, -84, 12.2],
    [-94, -136, 12.6],
    [-104, -182, 12.8],
    [-134, -196, 12.6],
    [-152, -174, 12],
  ],
  turns: 17,
};
/** Two and a half heights, straight, thicker toward its end. */
const WORKS: CoilTail = {
  spine: [
    [0, 0, 8],
    [-40, 2, 10],
    [-90, -22, 11.6],
    [-160, -42, 13],
    [-240, -50, 14],
    [-320, -54, 14.8],
    [-400, -58, 15],
  ],
  turns: 20,
};
/** Flat along it, stuck by its cloth and its bowl: what holds them is seen. */
const FLAT_ON_IT = (metal: RoofThings["metal"]): Stuck[] => [
  { art: metal.umbrella, along: 0.3, off: [0, -3], turn: 93 },
];
/** Near its root, small: the stripes stay to be seen. */
const nearItsRoot = (metal: RoofThings["metal"]): Stuck[] => [
  { art: metal.spoon, along: 0.2, off: [0, -12], turn: -30 },
  { art: metal.umbrella, along: 0.3, off: [0, -22], turn: 78 },
];
const HEIGHTS = BODY_ART_IN_RIG / RIG_TALL;

const coilemur = (
  tail: CoilTail,
  look: Partial<Actor>,
  on: readonly Stuck[] = [],
): Actor => ({
  ...{ id: "coilemur", facing: "down", at: AT, without: ["tail"] },
  ...{ mood: "normal", mouth: "open", arms: both(FRONT.shows) },
  behind: [coilTail(tail), stuckOn(tail, on)],
  ...look,
});
const BEFORE_ITS_BELLY = {
  x: 4,
  up: -8,
  view: { turn: 14, above: 5 },
} as const;
/** In its arms, as it hangs before the tail with its face to us. */
const FACES_US: Partial<Actor> = {
  ...{ facing: "down", legs: hangingLegs(1, 5), box: BEFORE_ITS_BELLY },
  arms: both({ upper: 40, fore: -70 }).map((it) => ({
    ...it,
    layer: "over" as const,
  })),
};
const voltkit = (x: number, up: number, look: Partial<Actor>): Actor => ({
  ...{ id: "voltkit", facing: "left", at: { x, y: Y, up }, layer: 2 },
  ...{ mood: "worried", mouth: "agape", plain: true, legs: TRAILING },
  arms: [
    arm("armL", SIDE.farHolds),
    { ...arm("armR", SIDE.points), layer: "over" },
  ],
  box: HUGGED,
  ...look,
});
/** Voltkit on its upright tail, `t` seconds after it has stuck there. */
function hangingAt(metal: RoofThings["metal"], t: number): Actor[] {
  const { swing, voltkit } = hangsByTheCoat(t, AT);
  return [
    coilemur(
      swungTail(POST, swing),
      { gaze: "left", act: (s) => alive(s, t, 2.1, 0.8) },
      FLAT_ON_IT(metal),
    ),
    voltkit,
  ];
}
const PICTURES: Record<string, (metal: RoofThings["metal"]) => Actor[]> = {
  rests: () => [coilemur(RESTS, {})],
  curious: () => [coilemur(CURIOUS, { arms: both(FRONT.up) })],
  "works-upright": (metal) => hangingAt(metal, 1.7),
  "works-straight": (metal) => [
    coilemur(WORKS, { gaze: "left" }, nearItsRoot(metal)),
    voltkit(AT.x - 250 * HEIGHTS, 0.2, FACES_US),
  ],
};

const LOOK = {
  lens: facing(-0.1, 3, { horizon: 620, y: Y }),
  state: { ...ALL_SHUT, night: NEON_NIGHT, openSide: true },
};
const stageFor = (fonts: FontUrls, actors: readonly Actor[]) =>
  createRoofStage(
    fonts,
    [...new Set(actors.map(({ id }) => id))],
    facesOf(actors),
  );

export async function drawCoils(fonts: FontUrls) {
  const { metal } = await createRoofThings();
  const pictures: { name: string; url: string }[] = [];
  for (const [name, who] of Object.entries(PICTURES)) {
    const actors = who(metal),
      stage = await stageFor(fonts, actors);
    stage.actors.settle(actors);
    const { canvas } = stage.picture({ ...LOOK, actors });
    pictures.push({ name, url: canvas.toDataURL("image/jpeg", 0.92) });
  }
  return pictures;
}

/** The same with Voltkit on it, moment by moment. For film-hanging.mts. */
export async function openHanging(fonts: FontUrls) {
  const { metal } = await createRoofThings(),
    told = (t: number) => hangingAt(metal, t),
    stage = await stageFor(fonts, [0, 1.95].flatMap(told)),
    tails = stage.actors.studio.tails!;
  let last: number | undefined;
  return {
    seconds: HANGS_FOR,
    frame(t: number) {
      const actors = withPaces(
        (at) =>
          at === t
            ? withLife(told, t, (id, side) => tails.ownBends(id, side))
            : told(at),
        t,
      );
      if (last === undefined) stage.actors.settle(actors);
      const since = t - (last ?? t);
      last = t;
      const { canvas } = stage.picture({ ...LOOK, actors }, since);
      stage.goesOn(since);
      return { url: canvas.toDataURL("image/jpeg", 0.92), faults: [] };
    },
  };
}
