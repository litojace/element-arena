/** Shots 53 and 55 to 60: the chalk that nobody holds, and the morning after. */
import { arm, both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import type { Lit } from "../../ep2/kitchen/surfaces";
import { BOX } from "../../../props/box-size";
import { spotOnBox } from "../../ep3/cast/the-box";
import type { Actor } from "../../ep3/cast/roof-actors";
import type { Thing } from "../../ep3/roof/placed-art";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import { armAgainstIce } from "../cast/ink-from-below";
import { DOOR } from "../lake/map";
import { facing } from "../lake/views";
import { hatLies } from "../props/bobble-hat";
import { chalkDust, chalkOnMoss, chalkStub } from "../props/chalk";
import { wetRim } from "../props/clear-window";
import type { LakeProps } from "../props/lake-props";
import { armOver } from "../props/arm-over";
import {
  armPrint,
  holdsSandwich,
  puddle,
  sandwichAt,
  snowCap,
} from "../props/morning-things";
import { boxStands } from "./box-stands";
import { ABOVE, glacelle } from "./last-door";
import {
  BAG,
  CAMERA_A,
  CORNER,
  HAT_AT,
  NIGHT_LIGHT,
  P,
  REEDS_LIE,
  voltkitAsleep,
  WINDOW,
} from "./scared-together";
import type { LakeShot } from "./shot";
import { HERE, leaningSunk, MIDDLE } from "./stopped-trying";

/** Asleep, its cheek against the box, its far mitt flat on the ice
 *  before it. */
export const MITT_ON_ICE = { x: P.x + 0.08, y: P.y - 0.08 } as const;
/** So low that its short arm reaches the ice, in degrees; its tail lies flat
 *  all the same. */
export const SLUMPS = 9;
const SLEEPS_TAIL = { bends: NIGHT_LIGHT.bends.map((it) => it + SLUMPS) };
export const sleepsSitting = (more: Partial<Actor> = {}): Actor => ({
  tilt: SLUMPS,
  ...{ id: "pyranda", facing: "right", sits: 1, tail: SLEEPS_TAIL },
  ...{
    at: { ...P, x: P.x - 0.02, up: -0.03 },
    mouth: "shut",
    without: ["flame"],
    glows: 0.45,
  },
  arms: both({ upper: 68, fore: 60 }, { upper: 44, fore: 96 }),
  act: (s) => {
    s.shut(1);
    s.squash(1.06, 0.88);
    leansBack(s, -25);
    bows(s, -22);
  },
  ...more,
});
/** All the way down along the box's end, the chalk on its back. */
export const mosslothSunk = (more: Partial<Actor> = {}) =>
  leaningSunk(1, { before: [chalkOnMoss], ...more });
const stands = (above: number, turn = 0) =>
  boxStands({ ...HERE, seen: { view: { above, turn } } });
const onBox = (spot: readonly [number, number, number]) => {
  const [x, y] = spotOnBox({ view: CORNER }, spot);
  return { x: MIDDLE.x + x / 100, y: MIDDLE.y + 0.02, up: -y / 100 };
};
/** A spot on the box's front as the block-out's camera A sees it, in the
 *  units its label and its number are drawn in. */
export const onFront = (across: number, up: number) =>
  onBox([across, up, -BOX.deep / 2]);
/** Where the chalk lies on the lid, near its front edge. */
export const ON_THE_LID = onBox([12, 63, -31]);
/** Its flame has burned low: a last red from the left. */
const LAST_RED: Lit = {
  at: { x: MIDDLE.x - 0.75, y: MIDDLE.y + 0.75, up: 0.3 },
  ...{ color: [2.6, 0.5, 0.2], reach: 1.5, power: 1.2 },
};
const chalkShot = (moment: "a" | "b", things: readonly Thing[]): LakeShot => ({
  ...(moment === "b" ? { shot: 53, moment } : { shot: 53 }),
  lens: facing(26.06, 0.88, { y: MIDDLE.y, feet: 1130, down: ABOVE }),
  staged: (props) => {
    const set = stands(CORNER.above, CORNER.turn);
    return {
      ...set,
      melted: WINDOW,
      lights: [LAST_RED],
      who: [
        voltkitAsleep(),
        // (All of it out of the picture; its flame lights the box.)
        sleepsSitting({ at: { ...P, x: P.x - 0.42 } }),
        mosslothSunk(),
      ],
      things: [...set.things, hatLies(props.bobbleHat)(HAT_AT), ...things],
    };
  },
});
export const BLOCK_WAS = { x: P.x - 1.08, y: P.y - 0.12 } as const;
/** The box without its hat, the ice clear round it, a puddle by the tail. */
export const morning = (above: number, turn = 0) => {
  const set = stands(above, turn);
  return {
    ...{ ...set, melted: WINDOW },
    things: [...set.things, wetRim(WINDOW), puddle(BLOCK_WAS)],
  };
};
export const inItsHat = (more: Partial<Actor> = {}): Actor => ({
  ...{ id: "pyranda", facing: "right", at: P, tail: NIGHT_LIGHT },
  ...{ mood: "gentle", mouth: "shut" },
  ...more,
});
/** Up at the box's end, turned to us: only so its short arm gets past its own
 *  cheek, out to the hat's cuff. */
export const takesItsHat = (): Actor =>
  inItsHat({
    ...{ facing: "down", gaze: "right", without: ["flame"] },
    at: { ...P, x: P.x - 0.11, y: P.y - 0.15 },
    arms: [arm("armL", FRONT.hangs), arm("armR", { upper: 122, fore: 134 })],
    before: [armOver("armR", { solid: true })],
    act: (s) => tilts(s, -8),
  });
/** With its hat on, clear of the box: outside the picture in 59. */
export const STEPS_BACK = { ...P, x: P.x - 0.19 } as const;
/** Glacelle hangs so high over the ice. */
export const FLOATS = 0.2;

export const overTheSandwich = (more: Partial<Actor>) =>
  glacelle({
    ...{ facing: "right", ...more },
    at: { x: BLOCK_WAS.x - 0.46, y: BLOCK_WAS.y, up: FLOATS + 0.14 },
  });
/** Voltkit, up, both arms in the air. (Its tail is behind it, clear of
 *  Pyranda's nose.) */
export const stretches = (more: Partial<Actor>): Actor => ({
  ...{ id: "voltkit", facing: "down" },
  at: { x: P.x - 0.82, y: P.y - 1.1, up: 0 },
  ...{ arms: both(FRONT.up), without: ["tail"] },
  ...more,
});
/** The morning, and what lies about from the night. */
export const afterwards = (
  { bagOnIce }: LakeProps,
  above: number,
  turn = 0,
) => {
  const set = morning(above, turn);
  return { ...set, things: [...set.things, bagOnIce(BAG), REEDS_LIE] };
};

export const GOOD_MORNING: readonly LakeShot[] = [
  chalkShot("a", [chalkStub(ON_THE_LID, 16)]),
  chalkShot("b", [
    // (Where the 6 ends.)
    chalkStub(onFront(22.5, 14.5), 28),
    chalkDust(onFront(24, 13), 14),
  ]),
  {
    // Mitt, ice, sucker.
    shot: 55,
    lens: facing(25.32, 1.5, { y: MIDDLE.y, feet: 960, down: 20 }),
    staged: (props) => {
      const set = stands(20);
      return {
        ...set,
        melted: WINDOW,
        overMirror: armAgainstIce(MITT_ON_ICE),
        who: [voltkitAsleep(), sleepsSitting()],
        things: [...set.things, hatLies(props.bobbleHat)(HAT_AT)],
        mirrors: 0.18,
      };
    },
  },
  {
    // Nobody. The door, white and still; its cap of snow slides.
    shot: 56,
    lens: facing(DOOR.x, 2.9, { y: DOOR.y, feet: 1130, down: 2.5 }),
    staged: () => ({ who: [], things: [snowCap(24)] }),
  },
  {
    // Asleep still, its cheek against the box,
    shot: 57,
    lens: CAMERA_A,
    staged: (props) => {
      const set = morning(CORNER.above, CORNER.turn);
      return {
        ...set,
        who: [
          voltkitAsleep(),
          sleepsSitting({ at: { ...P, x: P.x - 0.13, up: -0.03 } }),
          mosslothSunk(),
        ],
        things: [...set.things, hatLies(props.bobbleHat)(HAT_AT)],
      };
    },
  },
  {
    // then up, a mitt on the hat's cuff: it comes off the lid,
    ...{ shot: 57, moment: "c" },
    lens: CAMERA_A,
    staged: (props) => {
      const set = morning(CORNER.above, CORNER.turn);
      return {
        ...set,
        who: [voltkitAsleep(), takesItsHat(), mosslothSunk()],
        things: [
          ...set.things,
          hatLies(props.bobbleHat)(
            // (Behind Pyranda, who is behind the box: the mitt is on it.)
            { x: MIDDLE.x - 0.14, y: MIDDLE.y - 0.3, up: HAT_AT.up - 0.04 },
            { turn: -29, layer: 0 },
          ),
        ],
      };
    },
  },
  {
    // its hat back on, and the box is bare again.
    ...{ shot: 57, moment: "b" },
    lens: CAMERA_A,
    staged: () => ({
      ...morning(CORNER.above, CORNER.turn),
      who: [
        // (It sleeps on; its ears have heard the breath.)
        voltkitAsleep({
          act: (s) => {
            s.shut(1);
            bows(s, 2);
            s.p.ears.rotation -= s.side * 0.12;
            s.p.ears.scaleY *= 1.16;
          },
        }),
        inItsHat({
          ...{ says: "half", at: STEPS_BACK },
        }),
        mosslothSunk(),
      ],
    }),
  },
  {
    // One tiny bite after nine winters.
    shot: 58,
    lens: facing(24.65, 2.7, { y: MIDDLE.y, feet: 1120, down: ABOVE }),
    staged: (props) => ({
      ...afterwards(props, ABOVE, CORNER.turn),
      who: [
        stretches({ mouth: "shut", act: (s) => s.shut(1) }),
        inItsHat({ facing: "left", at: STEPS_BACK, tail: TAILS.pleased }),
        overTheSandwich({ says: "half" }),
      ],
      things: [
        ...afterwards(props, ABOVE, CORNER.turn).things,
        sandwichAt(props.sandwich, BLOCK_WAS),
      ],
    }),
  },
  {
    // THE CLUE: nobody looks at it.
    shot: 59,
    lens: facing(26.45, 1.75, { y: MIDDLE.y, feet: 1150, down: ABOVE }),
    staged: () => ({
      ...morning(ABOVE, CORNER.turn),
      who: [
        leaningSunk(1, {
          ...{ says: "wide", mood: "happy" },
          before: [chalkOnMoss],
          arms: both({ upper: 84, fore: 90 }, { upper: 72, fore: 80 }),
          act: (s) => leansBack(s, 5),
        }),
      ],
    }),
  },
  {
    // The last picture: everybody where 58 and 59 have left them, laughing.
    // Nobody has seen the print yet.
    shot: 60,
    lens: facing(25.2, 3.9, { y: MIDDLE.y, feet: 900, down: 15 }),
    // (The box as in 57: its 6 is clear of the moss.)
    staged: (props) => {
      const set = afterwards(props, 15, CORNER.turn);
      return {
        ...set,
        who: [
          stretches({ says: "wide", act: undefined }),
          inItsHat({
            ...{ facing: "left", at: STEPS_BACK, tail: TAILS.pleased },
            ...{ mood: "happy", says: "wide" },
          }),
          mosslothSunk(),
          overTheSandwich({
            says: "wide",
            before: [holdsSandwich(props.sandwichBitten)],
          }),
        ],
        things: [...set.things, armPrint(MITT_ON_ICE)],
      };
    },
  },
];
