/**
 * In the page: Coilemur's tail as the thing the story turns on, long and in the
 * clear: at rest, curious, and working with Voltkit stuck on it. Stills for
 * draw-coil.mts.
 */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import type { FontUrls } from "../../../engine/fonts";
import { hangingLegs, HIPS, type LegPose } from "../../../engine/legs";
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import type { Actor } from "../cast/roof-actors";
import {
  coilTail,
  stuckOn,
  type CoilTail,
  type Stuck,
} from "../props/coil-tail";
import { pulledCloth, type PulledCloth } from "../props/pulled-cloth";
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
/** The same, its outer half upright: a post behind somebody's back, that bends
 *  a little under them. */
const WORKS_UPRIGHT: CoilTail = {
  spine: [
    [0, 0, 8],
    [-40, 8, 10],
    [-100, 2, 11.8],
    [-160, 2, 13],
    [-194, -28, 14],
    [-203, -90, 14.6],
    [-210, -160, 15],
    [-228, -228, 15],
  ],
  turns: 20,
};
/** Flat along it, stuck by its cloth and its bowl: what holds them is seen. */
const FLAT_ON_IT = (metal: RoofThings["metal"]): Stuck[] => [
  { art: metal.umbrella, along: 0.3, off: [0, -3], turn: 93 },
];
/** The back of its coat, drawn out to the tail. */
const STUCK_AT: PulledCloth = {
  from: [
    { x: 9, up: 29 },
    { x: 14, up: 15 },
  ],
  to: { x: 23, up: 25 },
};
/** Hanging by the coat's back: both legs down, apart, their toes drooping. */
const DANGLES: readonly LegPose[] = ([true, false] as const).map(
  (near): LegPose => ({
    leg: near ? "legL" : "legR",
    hip: { x: near ? 0 : 1 - HIPS.side, y: HIPS.up },
    foot: { x: near ? 2 : -5.5, y: near ? 6 : 4 },
    toes: -1,
    sole: near ? -0.95 : -0.6,
    near,
  }),
);
/** One paw at the box's lower edge, the other on its side. */
const CARRIES: Partial<Actor> = {
  arms: [
    { ...arm("armR", { upper: 56, fore: 62 }), layer: "over" },
    { ...arm("armL", { upper: 66, fore: 104 }), layer: "over" },
  ],
  box: { x: -43, up: 16, view: { turn: 22, above: 5 } },
};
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
const PICTURES: Record<string, (metal: RoofThings["metal"]) => Actor[]> = {
  rests: () => [coilemur(RESTS, {})],
  curious: () => [coilemur(CURIOUS, { arms: both(FRONT.up) })],
  "works-upright": (metal) => [
    coilemur(WORKS_UPRIGHT, { gaze: "left" }, FLAT_ON_IT(metal)),
    voltkit(AT.x - 207 * HEIGHTS - 0.21, 0.36, {
      ...CARRIES,
      legs: DANGLES,
      before: [pulledCloth(STUCK_AT)],
    }),
  ],
  "works-straight": (metal) => [
    coilemur(WORKS, { gaze: "left" }, nearItsRoot(metal)),
    voltkit(AT.x - 250 * HEIGHTS, 0.2, FACES_US),
  ],
};

export async function drawCoils(fonts: FontUrls) {
  const { metal } = await createRoofThings();
  const pictures: { name: string; url: string }[] = [];
  for (const [name, who] of Object.entries(PICTURES)) {
    const actors = who(metal),
      stage = await createRoofStage(
        fonts,
        actors.map(({ id }) => id),
        facesOf(actors),
      );
    stage.actors.settle(actors);
    const { canvas } = stage.picture({
      ...{ lens: facing(-0.1, 3, { horizon: 620, y: Y }), actors },
      state: { ...ALL_SHUT, night: NEON_NIGHT, openSide: true },
    });
    pictures.push({ name, url: canvas.toDataURL("image/jpeg", 0.92) });
  }
  return pictures;
}
