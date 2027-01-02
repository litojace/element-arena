/**
 * Before the Sun Atrium's doors on the first real evening (chapter 5;
 * modeled in scripts/comic-blender, the rainbow painted by
 * scenery/paint/atrium-front.ts).
 */
import type { Backdrop, Floor, ScenePiece } from "./backdrop";

const SKY: ScenePiece = { picture: "atrium-front-sky" };
const FRONT: ScenePiece = { picture: "atrium-front" };

/** The steps, and the lamps and statues along the court's far side. */
const FLOOR: Floor = {
  eye: 44,
  wall: 28,
  things: [
    { what: "the left statue", from: 808, to: 918, foot: 25 },
    { what: "the left lamp", from: 1045, to: 1108, foot: 23 },
    { what: "the left pot", from: 1320, to: 1390, foot: 25.5 },
    {
      what: "the steps",
      from: 1400,
      to: 2195,
      foot: 27.5,
      tops: [
        { back: 30.2, front: 27.8 },
        { back: 33, front: 30.4 },
      ],
    },
    { what: "the right pot", from: 2210, to: 2280, foot: 25.5 },
    { what: "the right lamp", from: 2490, to: 2555, foot: 23 },
    { what: "the right statue", from: 2680, to: 2792, foot: 25 },
  ],
};

export const ATRIUM_FRONT_BACKDROPS = {
  "atrium-front": {
    layers: { far: [SKY], mid: [FRONT] },
    ground: "painted",
    floor: FLOOR,
    light: "dusk",
  },
  /** For the photo: Prismell's rainbow over everyone, its gray stripe in it. */
  "atrium-front-photo": {
    layers: {
      far: [SKY],
      mid: [FRONT, { picture: "atrium-front-rainbow" }],
    },
    ground: "painted",
    floor: FLOOR,
    light: "dusk",
  },
  /** That night: its lamps, its door ajar, the stars. */
  "atrium-night": {
    layers: {
      far: [{ picture: "atrium-night-sky" }],
      mid: [{ picture: "atrium-night" }],
    },
    ground: "painted",
    floor: FLOOR,
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
