/**
 * Inkwell Gardens, where it is always night (chapter 3; painted by
 * scenery/paint/gardens.ts):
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
 * Where to stand (percent up the panel; every shape shows the same, since a
 * picture is fitted to the panel's height). One row, one line; where "you"
 * has its tag, that line is 14 or more. "Eye": the eye line, so a figure
 * further back is smaller by (eye - its feet) / (eye - the front row's).
 *
 *   backdrop            eye  floor   what stands on it, by its foot
 *   gardens-wide-*       -   none    the quay 21-31; the jetty's boards 0-21
 *     with gardens-roof  -   0-18    its ridge board 18-24 (foot -14, height 44)
 *   gardens-path-close   -   0-20    paving to 13, then grass; one row
 *   gardens-row-*        36  0-25    the houses' kerb 25; the stone lantern 25
 *   gardens-lane         60  0-45    between the hedges: 20% of the panel
 *                                    either side of the middle at 14
 *   gardens-doorway*     -   0-20    the wall 20; the doorstep 16-21, half a
 *                                    panel's height wide: its top at 18.5
 *   gardens-workshop     -   0-20    the wall's sill 20-25; a shadow on the
 *                                    wall stands at 26.5
 *   gardens-teahouse     56  0-29    the hearth 15-26; the floor lamp 24; the
 *                                    door's sill 27
 *   gardens-gate*        42  0-29    the gate's pillars 27; the wall 30. Rows
 *                                    of squares end at 10, 21 and 28; dark
 *                                    ones up: at 15, x 25, 46 and 75 are
 *                                    bright at every panel shape
 *   gardens-yard-*       42  0-30    the front posts 12, the back posts 26;
 *                                    the wall 30. A front post is nearer than
 *                                    a row above 12: stand clear of it (its
 *                                    lamp reaches x 87 on the widest phone)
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
import type { Backdrop, ScenePiece } from "./backdrop";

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

/** Inkpurr's copies, their grins coming in one by one. */
const GRINS: ScenePiece[] = COPIES.map((place, i) => ({
  picture: copyPicture(i),
  box: copyBox(place),
  at: place.at,
}));

export const GARDENS_BACKDROPS = {
  "gardens-wide-copies": {
    layers: { far: SKY, mid: [{ picture: "gardens-wide" }, ...GRINS] },
    ground: "painted",
    light: "moon",
  },
  /** Its lanterns catching, group by group, from the jetty to the Yard. */
  "gardens-wide-catch": {
    layers: {
      far: SKY,
      mid: [
        { picture: "gardens-wide" },
        {
          picture: "gardens-wide-near",
          box: WIDE_LIGHTS.near,
          at: 400,
          over: 500,
        },
        {
          picture: "gardens-wide-middle",
          box: WIDE_LIGHTS.middle,
          at: 950,
          over: 500,
        },
        {
          picture: "gardens-wide-last",
          box: WIDE_LIGHTS.far,
          at: 1500,
          over: 500,
        },
      ],
    },
    ground: "painted",
    light: "moon",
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
    light: "moon",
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
    light: "moon",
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
    light: "moon",
  },
  /** The Lantern Workshop's long white wall. */
  "gardens-workshop": {
    layers: { mid: [{ picture: "gardens-workshop" }] },
    ground: "painted",
    light: "moon",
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
    light: "moon",
  },
  /** One warm lamp: painted with its light, like the lit lanterns. */
  "gardens-teahouse": {
    layers: { mid: [{ picture: "gardens-teahouse" }] },
    ground: "painted",
    light: "moon",
  },
  "gardens-teahouse-close": {
    layers: { mid: [{ picture: "gardens-teahouse-soft" }] },
    ground: "painted",
    light: "moon",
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
    light: "moon",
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
    light: "moon",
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
    light: "moon",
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
    light: "moon",
  },
  /** After the fight: only Duskveil's lantern, hung on a post. */
  "gardens-yard-hung": {
    layers: {
      far: YARD_SKY,
      mid: [
        { picture: "gardens-yard" },
        { picture: "gardens-yard-hung", box: YARD_LIGHTS.hung },
        { picture: "gardens-yard-hung-own", box: YARD_LIGHTS.lantern },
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
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
