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
 */
import {
  COPIES,
  CROWD_BOX,
  copyBox,
  copyPicture,
} from "../scenery/gardens-copies";
import {
  ROW_LAMP,
  ROW_LIGHTS,
  ROW_STRAYS,
  WIDE_LIGHTS,
  YARD_LIGHTS,
} from "../scenery/gardens-lights";
import type { Backdrop, ScenePiece } from "./backdrop";

const SKY: ScenePiece[] = [{ picture: "gardens-far" }];
const ROW_SKY: ScenePiece[] = [{ picture: "gardens-row-far" }];

const YARD_SKY: ScenePiece[] = [{ picture: "gardens-yard-far" }];

/** The wide view half as near again, its shore below the frame. */
const PATH = { x: -730, y: -130, w: 5220, h: 1305 };

/** Inkpurr's copies, their grins coming in one by one. */
const GRINS: ScenePiece[] = COPIES.map((place, i) => ({
  picture: copyPicture(i),
  box: copyBox(place),
  at: place.at,
}));

export const GARDENS_BACKDROPS = {
  "gardens-wide": {
    layers: { far: SKY, mid: [{ picture: "gardens-wide" }] },
    ground: "painted",
    light: "moon",
  },
  "gardens-wide-copies": {
    layers: { far: SKY, mid: [{ picture: "gardens-wide" }, ...GRINS] },
    ground: "painted",
    light: "moon",
  },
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
  "gardens-row": {
    layers: {
      far: ROW_SKY,
      mid: [
        { picture: "gardens-row" },
        { picture: "gardens-row-strays", box: ROW_STRAYS },
      ],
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
  /** One of its doors, open on a dark room. */
  "gardens-doorway": {
    layers: { mid: [{ picture: "gardens-doorway" }] },
    ground: "painted",
    light: "moon",
  },
  /** The Lantern Workshop's long white wall. */
  "gardens-workshop": {
    layers: { mid: [{ picture: "gardens-workshop" }] },
    ground: "painted",
    light: "moon",
  },
  "gardens-row-lit": {
    layers: {
      far: ROW_SKY,
      mid: [
        { picture: "gardens-row" },
        { picture: "gardens-row-lit", box: ROW_LIGHTS },
      ],
    },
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
  "gardens-row-close": {
    layers: {
      far: [{ picture: "gardens-row-far-soft" }],
      mid: [{ picture: "gardens-row-soft" }],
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
