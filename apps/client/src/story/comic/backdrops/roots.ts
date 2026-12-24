/**
 * The Roots, under the Raid Coliseum (the finale; painted by
 * scenery/paint/roots.ts): the hall round the Spire's foot, dark but for
 * one light on its floor, which a panel turns down and up
 * (ComicPanel.lamp), and the shadows that light throws. One picture, three
 * shots:
 *
 * - `root-cavern`: its middle, the light, the cast round it
 *   (`root-cavern-lamps`: by the lamps they hold, none on the floor);
 * - `root-west`: the tunnel's mouth and the Long Root coming down;
 * - `root-east`: the Nest and the Old Garden.
 *
 * `root-landing` is the hall as the seven Keepers come down into it: its roof
 * open, and Snoozaku's cloud, which is part of the place as its rider is.
 *
 * And the tunnel that leads there (scenery/paint/roots-tunnel.ts), by the
 * light the hunt carries: `root-tunnel`, the two old Echoes on their moss.
 * And its end (scenery/paint/roots-ridge.ts): `root-ridge`, the top of the
 * Long Root from the dark below it, the hunt's lamps behind them. And
 * `root-hollow` (roots-hollow.ts), where Fawnfare hides, seen close; and
 * `root-above` (roots-above.ts), the hall looked down on.
 */
import { FRAME } from "../scenery/vale-frame";
import type { Backdrop, Floor } from "./backdrop";

/** The hall's floor, as it is painted (scenery/roots-frame.ts HALL). */
const HALL_FLOOR: Floor = {
  eye: 52,
  wall: 34,
  things: [
    { what: "the Long Root", from: 600, to: 900, foot: 16 },
    { what: "the Long Root's far tip", from: 900, to: 1155, foot: 19, top: 22 },
    { what: "the Long Root's tip", from: 900, to: 1240, foot: 12, top: 18 },
    {
      what: "the Long Root's near tip",
      from: 960,
      to: 1180,
      foot: 7.5,
      top: 12,
    },
    { what: "the nest", from: 2400, to: 2760, foot: 9, top: 17 },
    { what: "the watering can", from: 2760, to: 2930, foot: 15.5, top: 27 },
    { what: "the slab", from: 2870, to: 3160, foot: 16.5, top: 27 },
  ],
};
/** The tunnel's end, its floor going back under the two seats. */
const TUNNEL_FLOOR: Floor = {
  eye: 52,
  wall: 30,
  things: [{ what: "the dug earth", from: 840, to: 1480, foot: 22 }],
};

/** The hall's light, on its floor. Half its glow falls on the cast: all of it
 *  turned a dark coat beside it grey. */
const HALL_LAMP = { x: 50, bottom: 29, glow: 0.5 };

const hall = (
  across: number,
  { carried, sevenLit }: { carried?: { glow: number }; sevenLit?: true } = {},
): Backdrop => ({
  layers: {
    mid: [
      { picture: "roots-hall", across },
      { picture: "roots-shade", across, lamplit: true },
      ...(sevenLit ? [{ picture: "roots-seven-lights", across }] : []),
    ],
  },
  ground: "painted",
  floor: HALL_FLOOR,
  lamp: { ...HALL_LAMP, ...(carried && { carried: true, ...carried }) },
});

/** When Snoozaku, on its cloud, sets out from the roof and how long it takes. */
export const CLOUD_COMES = { at: 1300, ms: 1000, from: 95 };
/** Where the cloud comes to rest, in the frame. */
const CLOUD = { x: 1270, y: 330, w: 512, h: 200 } as const;

/** When the old picture gives way to now, ms from its panel's start. */
export const BACK_TO_NOW = { at: 6200, over: 1500 };

export const ROOTS_BACKDROPS = {
  "root-cavern": hall(50),
  "root-cavern-lamps": hall(50, { carried: { glow: 0.2 } }),
  // The seven notes held on its floor (after the Octave).
  "root-seven": hall(50, { sevenLit: true }),
  "root-landing": {
    layers: {
      mid: [
        { picture: "roots-hall", across: 50 },
        { picture: "roots-shade", across: 50, lamplit: true },
        { picture: "landing-roof", across: 50, at: 0, over: 500 },
        {
          picture: "landing-cloud",
          box: CLOUD,
          slide: {
            from: { x: 0, y: -CLOUD_COMES.from },
            at: CLOUD_COMES.at,
            ms: CLOUD_COMES.ms,
            asLeg: true,
          },
        },
      ],
    },
    ground: "painted",
    floor: HALL_FLOOR,
    lamp: HALL_LAMP,
  },
  "root-west": hall(22),
  "root-east": hall(78),
  // A hundred years ago, then now, from the same spot (c8.seed, panel 11).
  "root-long-ago": {
    layers: {
      mid: [
        { picture: "roots-hall-then", across: 78 },
        { picture: "roots-hall", across: 78, always: true, ...BACK_TO_NOW },
        {
          picture: "roots-shade",
          across: 78,
          lamplit: true,
          always: true,
          ...BACK_TO_NOW,
        },
      ],
    },
    ground: "painted",
    floor: HALL_FLOOR,
    // Nobody had left it there yet: only the old picture's own light.
    lamp: { ...HALL_LAMP, comes: BACK_TO_NOW },
  },
  "root-tunnel": {
    layers: {
      mid: [
        { picture: "roots-tunnel", across: 56 },
        { picture: "roots-tunnel-shade", across: 56, lamplit: true },
      ],
    },
    ground: "painted",
    floor: TUNNEL_FLOOR,
    // Cindrake's flame.
    lamp: { ...HALL_LAMP, carried: true },
  },
  "root-ridge": {
    layers: { mid: [{ picture: "roots-ridge", across: 42 }] },
    ground: "painted",
    light: "moon",
    lamp: { x: 42, bottom: 46, behind: true },
    // Toward us, from that light.
    shadows: { from: { x: 0.42 * FRAME.w, up: 46 }, reach: 0.6, dark: 0.45 },
  },
  "root-above": {
    layers: { mid: [{ picture: "roots-above" }] },
    ground: "painted",
    lamp: { x: 50, bottom: 32 },
  },
  "root-hollow": {
    layers: {
      mid: [{ picture: "roots-hollow" }],
      near: [{ picture: "roots-hollow-near" }],
    },
    ground: "painted",
    lamp: { x: 50, bottom: 42, carried: true },
  },
} satisfies Record<string, Backdrop>;
