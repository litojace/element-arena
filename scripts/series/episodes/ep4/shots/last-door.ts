/** Shots 14 to 22: the last door, and who lives behind it. */
import { arm, both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import { SPARED, type Actor } from "../../ep3/cast/roof-actors";
import type { HeldBox } from "../../ep3/cast/the-box";
import { BOX } from "../../ep2/kitchen-map";
import type { Place } from "../../ep2/kitchen/lens";
import { shadowUnder, upright, type Thing } from "../../ep3/roof/placed-art";
import { DOOR } from "../lake/map";
import { bellBy } from "../lake/pieces";
import { facing } from "../lake/views";
import { holdsCord } from "../props/bell-cord";
import { looseRope } from "../props/rope-end";
import type { LakeProps } from "../props/lake-props";
import { boxStands } from "./box-stands";
import type { LakeShot } from "./shot";
import { HUGS_BAG } from "./walking";

/** Everybody before the door stands at this depth, a step nearer than it. */
export const BEFORE = DOOR.y + 0.22;
const V = { x: 12.98, y: BEFORE, up: 0 } as const;
/** How high our eye is, in degrees: close by enough to see the lid, and further
 *  off low, or the ice fills the picture. The box is seen from there too. */
export const ABOVE = 10;
const FAR_OFF = 3;
const from = (above: number) => ({ view: { above } });
/** Voltkit stands behind the box on the tips of its feet, its mitts over the
 *  lid's far edge: further it doesn't reach. */
const ON_TIPTOE = 0.07;
/** From the middle of its feet to the box's front, in cm. */
const TO_ITS_FRONT = 46;
const itsBox = (above: number) =>
  ({
    ...{ x: 6, before: true, ...from(above) },
    up: 1 - Math.sin((above * Math.PI) / 180) * TO_ITS_FRONT - ON_TIPTOE * 100,
    paws: { armL: [-32, -16], armR: [12, -16] },
  }) as const satisfies HeldBox;
/** Where the box stands, before Glacelle, until it is off over the ice. */
export const SET_DOWN = {
  ...{ x: V.x + 0.06, y: BEFORE + 0.1, up: 0, seen: from(ABOVE) },
} as const;
/** At its left end, where Voltkit can lift it: both mitts under the rim. */
export const AT_ITS_END = { ...V, x: SET_DOWN.x - 0.5 } as const;
/** And a step back from it, from shot 20 on. */
export const STEPPED_BACK = { ...V, x: 12.1, y: V.y - 0.5 } as const;
export const DOORWAY = { x: DOOR.x, y: DOOR.y - 0.12, up: 0.16 } as const;
/** A picture that begins a tenth of a box left of it: nothing says that
 *  Voltkit, who is just out of it there, is gone. */
export const FROM_ITS_END = SET_DOWN.x - BOX.wide * 0.6;
export const OPEN = { doorOpen: 1 } as const;

/** Behind the box, facing us, both mitts on its lid, its eyes on the doorway. */
const behindTheBox = (
  hat: LakeProps["hat"],
  more: Partial<Actor> = {},
  above = ABOVE,
): Actor => ({
  ...{ id: "voltkit", facing: "down", gaze: "right", tail: TAILS.pleased },
  ...{ at: { ...V, up: ON_TIPTOE }, arms: both(FRONT.lid), box: itsBox(above) },
  before: [looseRope(6), hat.front],
  act: (s) => tilts(s, 4),
  ...more,
});
/** At the box's left end, the box `lifted` so many degrees by it. */
export const atItsEnd = (
  hat: LakeProps["hat"],
  lifted: number,
  more: Partial<Actor>,
): Actor => {
  const x = (SET_DOWN.x - AT_ITS_END.x) * 100,
    high = BOX.wide * 100 * Math.sin((lifted * Math.PI) / 180);
  return {
    ...{ id: "voltkit", facing: "right", at: AT_ITS_END },
    ...{ tail: TAILS.counters },
    box: { x, up: -2, tip: lifted, standsOn: "right", ...from(ABOVE) },
    before: [looseRope(x, "lies", high), hat.right],
    ...more,
  };
};
/** It has no legs: it floats, a little more or less high. */
export const glacelle = (more: Partial<Actor> = {}): Actor => ({
  ...{ id: "glacelle", facing: "left", at: DOORWAY, mouth: "shut" },
  ...more,
});
export const blockStands =
  (iceBlock: LakeProps["iceBlock"], at: Place): Thing =>
  (lens) => [
    shadowUnder(lens, at, [66, 24]),
    upright(lens, iceBlock, { at, spared: SPARED }),
  ];
/** Where Glacelle has pushed it back to, from the end of shot 21 on: on our
 *  side of the sill, so that the door shuts behind it. */
export const PUSHED_BACK_TO = { x: DOOR.x, y: DOOR.y + 0.14 } as const;
export const blockInDoorway = (iceBlock: LakeProps["iceBlock"]) =>
  blockStands(iceBlock, { ...PUSHED_BACK_TO, up: 0 });
/** Clear of whoever stands at the box: outside the nearer pictures. */
export const PYRANDA = { x: 11.25, y: BEFORE, up: 0 } as const;
const inLine = (
  { bag }: LakeProps,
  { looksDown = false } = {},
): readonly Actor[] => [
  {
    ...{ id: "mossloth", facing: "right", leaves: true, mouth: "shut" },
    at: { x: 10.4, y: BEFORE - 0.05, up: 0 },
    gaze: looksDown ? "down" : undefined,
    act: (s) => leansBack(s, looksDown ? -9 : 0),
  },
  {
    ...{ id: "pyranda", facing: "right", arms: HUGS_BAG, hugs: bag.walking },
    ...{ at: PYRANDA, tail: TAILS.stiff },
    ...{ mood: "worried", mouth: looksDown ? "eek" : "flat" },
    gaze: looksDown ? "down" : undefined,
    act: (s) => leansBack(s, looksDown ? -9 : 0),
  },
];
/** All of them, the door at the right. */
const ALL = facing(12.38, 4.9, { y: BEFORE, feet: 1235, down: FAR_OFF });
/** Voltkit, the box and the doorway. */
const AT_THE_DOOR = facing(13.38, 2.3, {
  ...{ y: BEFORE, feet: 1170, down: ABOVE },
});

const LIFTS_IT = facing(13.23, 2.56, {
  ...{ y: BEFORE, feet: 1170, down: ABOVE },
});

const FAR_BOX = itsBox(FAR_OFF);
const bell = bellBy(DOOR);

export const LAST_DOOR: readonly LakeShot[] = [
  {
    shot: 14,
    lens: facing(13.94, 2.4, { y: DOOR.y, feet: 1110, down: 5 }),
    staged: () => ({ who: [] }),
  },
  {
    shot: 15,
    lens: ALL,
    staged: (props) => ({
      ...{ ...OPEN, bellPulled: true, bellSwings: 5 },
      who: [
        ...inLine(props),
        glacelle(),
        behindTheBox(props.hat, {
          mouth: "open",
          box: { ...FAR_BOX, paws: { armL: FAR_BOX.paws.armL } },
          arms: [arm("armL", FRONT.lid), arm("armR", { upper: 90, fore: 112 })],
          behind: [
            holdsCord("armR", {
              ...{
                x: (bell.x - V.x) * 100,
                up: (bell.up - ON_TIPTOE) * 100 - 30,
              },
            }),
          ],
          act: undefined,
        }),
      ],
    }),
  },
  {
    shot: 16,
    lens: AT_THE_DOOR,
    staged: ({ hat }) => ({
      ...OPEN,
      who: [glacelle(), behindTheBox(hat, { says: "wide" })],
    }),
  },
  {
    shot: 17,
    lens: facing(DOOR.x + 0.16, 1.2, { y: DOOR.y, feet: 1330, down: 3 }),
    staged: () => ({ ...OPEN, who: [glacelle({ says: "half" })] }),
  },
  {
    shot: 18,
    lens: ALL,
    staged: (props) => ({
      ...OPEN,
      who: [
        ...inLine(props, { looksDown: true }),
        glacelle(),
        behindTheBox(
          props.hat,
          {
            ...{ gaze: "down", mood: "worried", mouth: "eek" },
            act: (s) => bows(s, 6),
          },
          FAR_OFF,
        ),
      ],
    }),
  },
  {
    // It lifts the box by its end, a hand high,
    ...{ shot: 19, moment: "a" },
    lens: LIFTS_IT,
    staged: ({ hat }) => ({
      ...OPEN,
      who: [
        glacelle(),
        atItsEnd(hat, 9, {
          says: "half",
          arms: both({ upper: 88, fore: 112 }, { upper: 80, fore: 108 }),
          act: (s) => leansBack(s, 8),
        }),
      ],
    }),
  },
  {
    // and bumps it down on "STOP".
    shot: 19,
    lens: LIFTS_IT,
    staged: ({ hat }) => ({
      ...OPEN,
      who: [
        glacelle(),
        atItsEnd(hat, 0, {
          ...{ says: "wide", tail: TAILS.stiff },
          arms: both({ upper: 74, fore: 100 }, { upper: 62, fore: 96 }),
          act: (s) => leansBack(s, 5),
        }),
      ],
    }),
  },
  {
    shot: 20,
    // (From low by the box, all of them against the mountains.)
    lens: facing(13, 3.2, { y: BEFORE, feet: 1215, down: 1 }),
    staged: ({ hat }) => ({
      ...OPEN,
      ...boxStands({ ...SET_DOWN, seen: { view: { above: 1 } } }),
      who: [
        {
          ...{ id: "voltkit", facing: "right", tail: TAILS.pleased },
          ...{ at: STEPPED_BACK, mouth: "shut" },
          before: [hat.right],
        },
        glacelle({
          ...{ gaze: "down", says: "half" },
          at: { x: 14, y: SET_DOWN.y - 0.05, up: 0.1 },
          act: (s) => leansBack(s, -10),
        }),
      ],
    }),
  },
  {
    shot: 21,
    lens: facing(FROM_ITS_END + 1.15, 2.3, {
      y: BEFORE,
      feet: 1140,
      down: ABOVE,
    }),
    staged: ({ iceBlock }) => {
      const at = { x: 13.88, y: BEFORE + 0.2, up: 0 },
        stands = boxStands(SET_DOWN);
      return {
        ...{ ...OPEN, ...stands },
        who: [
          glacelle({
            ...{ at: { x: 14.24, y: BEFORE + 0.05, up: 0.1 }, says: "half" },
          }),
        ],
        things: [...stands.things, blockStands(iceBlock, at)],
      };
    },
  },
  {
    shot: 22,
    lens: facing(12.65, 2, { y: BEFORE, feet: 1130, down: 5 }),
    staged: ({ hat }) => ({
      ...{ ...OPEN, ...boxStands({ ...SET_DOWN, seen: {} }) },
      who: [
        {
          ...{ id: "voltkit", facing: "right", tail: TAILS.counters },
          ...{ at: STEPPED_BACK, says: "wide", before: [hat.right] },
          arms: both({ upper: 70, fore: 92 }, { upper: 58, fore: 80 }),
          act: (s) => leansBack(s, -8),
        },
      ],
    }),
  },
];
