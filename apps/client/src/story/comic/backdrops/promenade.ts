/**
 * Prism Promenade (chapter 5; modeled in scripts/comic-blender,
 * the light over it painted by scenery/paint/promenade.ts):
 *
 * - far: the washed-out midnight sky, the Sun Atrium at the road's end;
 * - middle: the glass-roofed boulevard, where the cast stands;
 * - near: the west arch's column and its sunglasses stall, or the stall's
 *   counter along a close shot.
 *
 * The first evening looks west instead, to the sunset behind the arch; its
 * lamps catch group by group. The night is seen from the Atrium's terrace,
 * over the glass roof, to the peaks and one small light.
 */
import { LANCE_BOX } from "../scenery/prism-lances-places";
import { PROMENADE_BOXES } from "../scenery/promenade-places";
import type {
  Backdrop,
  Floor,
  FloorThing,
  GroundLight,
  ScenePiece,
} from "./backdrop";

const FAR: ScenePiece[] = [{ picture: "promenade-far" }];
const FAR_SOFT: ScenePiece[] = [{ picture: "promenade-far-soft" }];
const WIDE_SOFT: ScenePiece = { picture: "promenade-wide-soft" };

const LANCES: ScenePiece[] = [
  { picture: "prism-lance-first", box: LANCE_BOX, at: 500 },
  { picture: "prism-lance-second", box: LANCE_BOX, at: 900 },
  { picture: "prism-lance-third", box: LANCE_BOX, at: 1300 },
];

/** The terrace: up to the foot of its balustrade. */
const TERRACE = { eye: 44, wall: 19 } as const;

/** The boulevard, looking east or west: the open marble between its lamps. */
const ROAD: Floor = {
  eye: 44,
  wall: 23,
  things: [{ what: "the near column", from: 808, to: 960, foot: 23.5 }],
};
/** The gilt frame's little stand, in the middle of the road. */
const STAND: Floor = {
  ...ROAD,
  things: [
    ...ROAD.things!,
    { what: "the stand", from: 1550, to: 2410, foot: 11 },
  ],
};
/** A glasshouse's front, head on: its paving is a narrow strip. */
const STEP: FloorThing = { what: "the step", from: 1375, to: 2005, foot: 10 };
const DOORSTEP: Floor = { eye: 44, wall: 17, things: [STEP] };

/** The Glare out of the Atrium's doors at the road's end, all day. (By its
 *  evening's lamps, and at a front door, nothing throws one to a side.) */
const SHADOWS: GroundLight = {
  from: { x: 1980, up: 34 },
  reach: 0.7,
  dark: 0.5,
};

export const PROMENADE_BACKDROPS = {
  "promenade-wide": {
    layers: { far: FAR, mid: [{ picture: "promenade-wide" }] },
    ground: "painted",
    shadows: SHADOWS,
    floor: ROAD,
  },
  /** From under the west arch. */
  "promenade-arch": {
    layers: {
      far: FAR,
      mid: [{ picture: "promenade-wide" }],
      near: [{ picture: "promenade-arch", box: PROMENADE_BOXES.arch }],
    },
    ground: "painted",
    shadows: SHADOWS,
    floor: ROAD,
  },
  /** …and with room for a caption in the haze under the roof. */
  "promenade-arrival": {
    layers: {
      far: FAR,
      mid: [
        { picture: "promenade-wide" },
        { picture: "promenade-haze", box: PROMENADE_BOXES.haze },
      ],
      near: [{ picture: "promenade-arch", box: PROMENADE_BOXES.arch }],
    },
    ground: "painted",
    shadows: SHADOWS,
    floor: ROAD,
  },
  /** Close, behind the stall's counter. */
  "promenade-counter": {
    layers: {
      far: FAR_SOFT,
      mid: [WIDE_SOFT],
      near: [{ picture: "promenade-counter", box: PROMENADE_BOXES.counter }],
    },
    ground: "painted",
    shadows: SHADOWS,
  },
  /** Out of focus, behind a close shot. */
  "promenade-soft": {
    layers: { far: FAR_SOFT, mid: [WIDE_SOFT] },
    ground: "painted",
    shadows: SHADOWS,
  },
  /** Through Halcyra's lens, at one pane of the Atrium's window. */
  "promenade-lens": {
    layers: {
      far: FAR_SOFT,
      mid: [WIDE_SOFT],
      near: [{ picture: "kingfisher-lens" }],
    },
    ground: "painted",
    shadows: SHADOWS,
  },
  /** Prism lances over the east roofs, one after another. */
  "promenade-lances": {
    layers: {
      far: [...FAR, ...LANCES],
      mid: [{ picture: "promenade-wide" }],
    },
    ground: "painted",
    shadows: SHADOWS,
    floor: ROAD,
  },
  "promenade-lamp": {
    layers: {
      far: FAR_SOFT,
      mid: [
        WIDE_SOFT,
        { picture: "promenade-lamp", box: PROMENADE_BOXES.lamp },
        {
          picture: "promenade-lamp-glow",
          box: PROMENADE_BOXES.lampGlow,
          motion: "breathe",
        },
      ],
    },
    ground: "painted",
    shadows: SHADOWS,
    floor: {
      ...ROAD,
      things: [{ what: "the lamp", from: 1965, to: 2160, foot: 10.5 }],
    },
  },
  "promenade-photo": {
    layers: {
      far: FAR,
      mid: [
        { picture: "promenade-wide" },
        { picture: "promenade-photo", box: PROMENADE_BOXES.photo },
      ],
    },
    ground: "painted",
    shadows: SHADOWS,
    floor: STAND,
  },
  /** Madame Sunny's doorstep, and Trinket's. */
  "promenade-door": {
    layers: { mid: [{ picture: "promenade-door" }] },
    ground: "painted",
    floor: {
      ...DOORSTEP,
      things: [STEP, { what: "the pot", from: 1240, to: 1335, foot: 11 }],
    },
  },
  "promenade-door-trinket": {
    layers: { mid: [{ picture: "promenade-door-trinket" }] },
    ground: "painted",
    floor: DOORSTEP,
  },
  /** The first real evening, before its lamps. */
  "promenade-sunset": {
    layers: {
      far: [{ picture: "promenade-dusk-far" }],
      mid: [{ picture: "promenade-dusk" }],
    },
    ground: "painted",
    floor: ROAD,
    light: "dusk",
  },
  /** A little later, the sun gone: its lamps catch as the panel plays. */
  "promenade-dusk": {
    layers: {
      far: [{ picture: "promenade-afterglow-far" }],
      mid: [
        { picture: "promenade-dusk" },
        {
          picture: "promenade-dusk-near",
          at: 4400,
          box: PROMENADE_BOXES.duskNear,
        },
        {
          picture: "promenade-dusk-middle",
          at: 5100,
          box: PROMENADE_BOXES.duskMiddle,
        },
        {
          picture: "promenade-dusk-last",
          at: 5800,
          box: PROMENADE_BOXES.duskLast,
        },
      ],
    },
    ground: "painted",
    floor: ROAD,
    light: "moon",
  },
  "promenade-night": {
    layers: {
      far: [{ picture: "promenade-night-far" }],
      mid: [{ picture: "promenade-night" }],
    },
    ground: "painted",
    floor: TERRACE,
    light: "moon",
  },
  /** The same out of focus, behind a close shot. */
  "promenade-night-soft": {
    layers: {
      far: [{ picture: "promenade-night-far" }],
      mid: [{ picture: "promenade-night-soft" }],
    },
    ground: "painted",
    light: "moon",
  },
  /** Late that night, under the west arch's lamps. */
  "promenade-late": {
    layers: {
      far: [{ picture: "promenade-late-far" }],
      mid: [{ picture: "promenade-late" }],
    },
    ground: "painted",
    floor: ROAD,
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
