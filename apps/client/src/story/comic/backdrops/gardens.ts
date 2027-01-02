/**
 * Inkwell Gardens, where it is always night (chapter 3; modeled in scripts/comic-blender,
 * what lies over a place painted by scenery/paint/gardens*.ts):
 *
 * - far: the night sky, the crescent moon, the hills beyond the Yard;
 * - middle: the garden from the water: the jetty and the quay where the
 *   cast stands, the teahouse, the hedge maze, the pond, up to the Lantern
 *   Yard's wall. Its lanterns are out; each group's light is a picture over
 *   the unlit one.
 *
 * Teahouse Row is the same: its sky, its street, what the copies have moved
 * (gone once the lanterns are lit), its lights.
 *
 * The teahouse is indoors, one opaque picture with its lamp burning. The
 * Lantern Yard is the raid's court from inside its gate: its sky, the yard,
 * its four posts' light, the copies on its wall, Duskveil's lantern.
 *
 * A close shot shows each out of focus (painted so).
 *
 * Where to stand: one row, one line; where "you" has its tag, that line is
 * 14 or more. Each floor's numbers are below (FLOORS); of the places with
 * no level floor, by what is underfoot:
 *
 * - gardens-wide-*: the quay 21 to 31, the jetty's boards 0 to 21; with the
 *   roof prop in front (gardens-roof, foot -14, height 44), its tiles 0 to
 *   18 and its ridge board 18 to 24;
 * - gardens-path-close: paving to 13, then grass to 20;
 * - gardens-lane: between the hedges, 20% of the panel either side of the
 *   middle at 14.
 *
 * The gate's squares end at 10, 21 and 28, dark ones going up: at 15, x 25,
 * 46 and 75 are bright at every panel shape. In the Yard stand clear of a
 * front post (its lamp reaches x 87 on the widest phone).
 *
 * Nothing else is painted between us and a floor: what covers legs (a table,
 * a hedge, the boat's side) is a prop of its own, drawn in front.
 */
import {
  COPIES,
  CROWD_BOX,
  copyBox,
  copyPicture,
} from "../scenery/gardens-copies";
import {
  DOORWAY_LIGHT,
  ROW_LAMP,
  ROW_LIGHTS,
  ROW_STRAYS,
  ROW_WINDOW,
  WIDE_LIGHTS,
  YARD_LIGHTS,
} from "../scenery/gardens-lights";
import type { Backdrop, Floor, ScenePiece } from "./backdrop";

const SKY: ScenePiece[] = [{ picture: "gardens-far" }];
const ROW_SKY: ScenePiece[] = [{ picture: "gardens-row-far" }];

const YARD_SKY: ScenePiece[] = [{ picture: "gardens-yard-far" }];

/** The same sky at the gate, moved so its moon stands clear of the roof. */
const GATE_SKY: ScenePiece[] = [
  {
    picture: "gardens-yard-far",
    box: { x: -1916, y: -37, w: 5600, h: 1400 },
  },
];

/** The wide view half as near again, its shore below the frame. */
const PATH = { x: -730, y: -130, w: 5220, h: 1305 };

/** Inkpurr's copies, each on its perch. */
const PERCHED: ScenePiece[] = COPIES.map((place, i) => ({
  picture: copyPicture(i),
  box: copyBox(place),
}));
/** The same, their grins coming in one by one. */
const GRINS: ScenePiece[] = PERCHED.map((piece, i) => ({
  ...piece,
  at: COPIES[i].at,
}));

/** The floors, as their painters draw them (gardens-street.ts, -walls.ts, -teahouse.ts, -yard.ts). */
const STREET: Floor = { eye: 48, wall: 25 };
/** The gardens from above, over the quay. */
const WIDE: Floor = {
  eye: 89,
  wall: 31,
  things: [
    {
      what: "the garden's wall",
      from: 560,
      to: 1400,
      foot: 62,
      // Its tiles, and what ink runs down them.
      tops: [{ back: 71.5, front: 69.4 }],
    },
  ],
};
/** Before a wall seen near; its door has a step. */
const WORKSHOP: Floor = { eye: 37, wall: 20 };
const DOORWAY: Floor = {
  ...WORKSHOP,
  things: [
    {
      what: "the doorstep",
      from: 1470,
      to: 2130,
      foot: 16,
      tops: [{ back: 24.4, front: 21.8 }],
    },
  ],
};
const TEAHOUSE: Floor = {
  eye: 60,
  wall: 29,
  things: [
    { what: "the hearth", from: 925, to: 1180, foot: 15 },
    { what: "the floor lamp", from: 1910, to: 2020, foot: 24 },
    {
      what: "the door's sill",
      from: 2410,
      to: 2690,
      foot: 27,
      tops: [{ back: 31, front: 30 }],
    },
  ],
};
const GATE: Floor = {
  eye: 42,
  wall: 30,
  things: [
    { what: "the gate's left pillar", from: 1310, to: 1445, foot: 27 },
    { what: "the gate's right pillar", from: 2155, to: 2290, foot: 27 },
  ],
};
const YARD: Floor = {
  eye: 42,
  wall: 30,
  things: [
    { what: "the front left post", from: 795, to: 910, foot: 12 },
    { what: "the front right post", from: 2690, to: 2805, foot: 12 },
    { what: "the back left post", from: 1290, to: 1370, foot: 26 },
    { what: "the back right post", from: 2230, to: 2310, foot: 26 },
  ],
};

/**
 * What throws everybody's shape (Backdrop.throws), read off each picture: the
 * crescent over the gardens, over the Row and over the gate; the Yard's posts,
 * lit all round under its moon; the lanterns set down, hung and standing. The
 * Workshop's moon is out of its picture: on the white wall its lanterns' own
 * shadows fall to the right. None where a shape has no room: on the jetty,
 * between the hedges, at a doorstep. The moon stands higher than a lantern:
 * its shadows are shorter.
 */
const MOONLIT = 0.6;
const GARDEN_MOON = { x: 33, farthest: MOONLIT };
const ROW_MOON = { x: 36, farthest: MOONLIT };
const GATE_MOON = { x: 16, farthest: MOONLIT };
const YARD_POSTS = { x: 50 };
const SET_DOWN = { x: 24 };
const HUNG = { x: 32 };
const FLOOR_LAMP = { x: 56 };
const WORKSHOP_MOON = { lean: MOONLIT };
/** Where the quay ends before the water. */
const QUAY = 21;

export const GARDENS_BACKDROPS = {
  /** The copies showing themselves: the chapter's first look at the gardens. */
  "gardens-wide-copies": {
    layers: { far: SKY, mid: [{ picture: "gardens-wide" }, ...GRINS] },
    ground: "painted",
    light: "moon",
  },
  /** The copies there all along: every later look. */
  "gardens-wide-crowded": {
    layers: { far: SKY, mid: [{ picture: "gardens-wide" }, ...PERCHED] },
    ground: "painted",
    light: "moon",
    throws: GARDEN_MOON,
  },
  /** Those by the jetty lit already (gardens-wide-few), and the rest catching,
   *  group by group, up to the Yard. */
  "gardens-wide-catch": {
    layers: {
      far: SKY,
      mid: [
        { picture: "gardens-wide" },
        { picture: "gardens-wide-near", box: WIDE_LIGHTS.near },
        {
          picture: "gardens-wide-middle",
          box: WIDE_LIGHTS.middle,
          at: 600,
          over: 500,
        },
        {
          picture: "gardens-wide-last",
          box: WIDE_LIGHTS.far,
          at: 1400,
          over: 500,
        },
      ],
    },
    ground: "painted",
    floor: WIDE,
    light: "moon",
    throws: { ...GARDEN_MOON, front: QUAY },
  },
  /** Every one of them lit. */
  "gardens-wide-lit": {
    layers: {
      far: SKY,
      mid: [
        { picture: "gardens-wide" },
        { picture: "gardens-wide-near", box: WIDE_LIGHTS.near },
        { picture: "gardens-wide-middle", box: WIDE_LIGHTS.middle },
        { picture: "gardens-wide-last", box: WIDE_LIGHTS.far },
      ],
    },
    ground: "painted",
    light: "moon",
  },
  /** Only the lanterns by the jetty lit again. */
  "gardens-wide-few": {
    layers: {
      far: SKY,
      mid: [
        { picture: "gardens-wide" },
        { picture: "gardens-wide-near", box: WIDE_LIGHTS.near },
      ],
    },
    ground: "painted",
    light: "moon",
    throws: GARDEN_MOON,
  },
  "gardens-wide-close": {
    layers: {
      far: [{ picture: "gardens-far-soft" }],
      mid: [{ picture: "gardens-wide-soft" }],
    },
    ground: "painted",
    light: "moon",
  },
  /** Nearer, up from the water: the path and the lawns to stand on. */
  "gardens-path-close": {
    layers: {
      far: [{ picture: "gardens-far-soft" }],
      mid: [{ picture: "gardens-wide-soft", box: PATH }],
    },
    ground: "painted",
    light: "moon",
    throws: GARDEN_MOON,
  },
  /** Duskveil's lantern set down in the street, its light on what's near. */
  "gardens-row-lamp": {
    layers: {
      far: ROW_SKY,
      mid: [
        { picture: "gardens-row" },
        { picture: "gardens-row-strays", box: ROW_STRAYS },
        { picture: "gardens-row-lamp", box: ROW_LAMP.light },
        { picture: "gardens-row-lamp-own", box: ROW_LAMP.lantern },
      ],
    },
    ground: "painted",
    floor: STREET,
    light: "moon",
    throws: SET_DOWN,
  },
  /** The dark street, and one window lit in it. */
  "gardens-row-window": {
    layers: {
      far: ROW_SKY,
      mid: [
        { picture: "gardens-row" },
        { picture: "gardens-row-window", box: ROW_WINDOW },
      ],
    },
    ground: "painted",
    floor: STREET,
    light: "moon",
    throws: ROW_MOON,
  },
  /** Down a lane of the hedge maze, by one lantern's light. */
  "gardens-lane": {
    layers: { mid: [{ picture: "gardens-lane" }] },
    ground: "painted",
    light: "moon",
  },
  /** One of its doors, open on a dark room. */
  "gardens-doorway": {
    layers: { mid: [{ picture: "gardens-doorway" }] },
    ground: "painted",
    floor: DOORWAY,
    light: "moon",
  },
  /** The same door, Wick's lantern catching in it. */
  "gardens-doorway-lit": {
    layers: {
      mid: [
        { picture: "gardens-doorway" },
        {
          picture: "gardens-doorway-lit",
          box: DOORWAY_LIGHT,
          at: 900,
          over: 900,
        },
      ],
    },
    ground: "painted",
    floor: DOORWAY,
    light: "moon",
  },
  /** The Lantern Workshop's long white wall. */
  "gardens-workshop": {
    layers: { mid: [{ picture: "gardens-workshop" }] },
    ground: "painted",
    floor: WORKSHOP,
    light: "moon",
    throws: WORKSHOP_MOON,
  },
  /** Lit, with a bank of dusk coming in over the roofs from the north. */
  "gardens-row-dusk": {
    layers: {
      far: [
        ...ROW_SKY,
        { picture: "gardens-dusk", box: { x: 450, y: 30, w: 2700, h: 420 } },
      ],
      mid: [
        { picture: "gardens-row" },
        { picture: "gardens-row-lit", box: ROW_LIGHTS },
      ],
    },
    ground: "painted",
    floor: STREET,
    light: "moon",
    throws: ROW_MOON,
  },
  /** One warm lamp: painted with its light, like the lit lanterns. */
  "gardens-teahouse": {
    layers: { mid: [{ picture: "gardens-teahouse" }] },
    ground: "painted",
    floor: TEAHOUSE,
    light: "moon",
    throws: FLOOR_LAMP,
  },
  "gardens-teahouse-close": {
    layers: { mid: [{ picture: "gardens-teahouse-soft" }] },
    ground: "painted",
    floor: TEAHOUSE,
    light: "moon",
    throws: FLOOR_LAMP,
  },
  /** Mystowl's cup from above, its lamp's light in the tea. */
  "gardens-cup": {
    layers: { mid: [{ picture: "gardens-cup" }] },
    ground: "painted",
    light: "moon",
  },
  /** The same cup, tipping over. */
  "gardens-cup-tips": {
    layers: {
      mid: [
        { picture: "gardens-cup" },
        { picture: "gardens-cup-spilt", at: 400, over: 260 },
      ],
    },
    ground: "painted",
    light: "moon",
  },
  /** The Yard's gate, standing open. */
  "gardens-gate": {
    layers: { far: GATE_SKY, mid: [{ picture: "gardens-gate" }] },
    ground: "painted",
    floor: GATE,
    light: "moon",
    throws: GATE_MOON,
  },
  /** The floor before it going dark in squares, and hands coming up. */
  "gardens-gate-hands": {
    layers: {
      far: GATE_SKY,
      mid: [
        { picture: "gardens-gate" },
        { picture: "gardens-gate-dark", at: 700, over: 700 },
        { picture: "gardens-gate-hands", at: 1500, over: 800 },
      ],
    },
    ground: "painted",
    floor: GATE,
    light: "moon",
    throws: GATE_MOON,
  },
  /** The same, the hands up already. */
  "gardens-gate-dark": {
    layers: {
      far: GATE_SKY,
      mid: [
        { picture: "gardens-gate" },
        { picture: "gardens-gate-dark" },
        { picture: "gardens-gate-hands" },
      ],
    },
    ground: "painted",
    floor: GATE,
    light: "moon",
    throws: GATE_MOON,
  },
  /** The four posts lit, every copy on the wall. */
  "gardens-yard-crowd": {
    layers: {
      far: YARD_SKY,
      mid: [
        { picture: "gardens-yard" },
        { picture: "gardens-yard-posts", box: YARD_LIGHTS.posts },
        { picture: "gardens-yard-crowd", box: CROWD_BOX },
      ],
    },
    ground: "painted",
    floor: YARD,
    light: "moon",
    throws: YARD_POSTS,
  },
  /** After the fight: only Duskveil's lantern, hung on a post. */
  "gardens-yard-hung": {
    layers: {
      far: YARD_SKY,
      mid: [
        { picture: "gardens-yard" },
        { picture: "gardens-yard-hung", box: YARD_LIGHTS.hung },
        {
          picture: "gardens-yard-hung-own",
          box: YARD_LIGHTS.lantern,
          keepClear: true,
        },
        // Its flame turns from its own teal to amber as it hangs there.
        {
          picture: "gardens-yard-hung-warm",
          box: YARD_LIGHTS.lantern,
          at: 600,
          over: 1000,
        },
      ],
    },
    ground: "painted",
    floor: YARD,
    light: "moon",
    throws: HUNG,
  },
} satisfies Record<string, Backdrop>;
