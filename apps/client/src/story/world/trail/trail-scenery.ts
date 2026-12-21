/**
 * Each chapter's landscape on its wide trail, as data (owner, 21 Dec): the
 * scenery comes from the chapter's element, so a new chapter adds a row
 * here, never a branch in the painter (trail-scenery-view.ts).
 *
 * Colours are tokens only (CLAUDE.md, rules 2 and 3): `land` is the
 * element's own colour (--el-*), `growth` a second token for what grows
 * on it, `water` and `light` the stream's and sky's and the sun's. The
 * painter and themes/poster/story-trail.css mix them with ink and cream.
 */

/** The far skylines' outline. */
export type RidgeShape = "peaks" | "swells";
/** A thing that stands on the ground (trail-props.ts draws each). */
export type PropKind =
  "pine" | "bush" | "boulder" | "tuft" | "stack" | "reed" | "flowers";
/** A larger piece placed once in a gap between two stops. */
export type LandmarkKind = "mesa" | "quarry" | "crystals";
/** The gentle motion over the landscape (none on Low or Reduce motion). */
export type AmbientKind = "sway" | "glint";

export interface PropRow {
  kind: PropKind;
  /** How many per height of trail width. */
  per: number;
  /** Grown in small clusters of up to this many (trees, bushes). */
  cluster?: number;
}

export interface TrailScenery {
  /** The land's colour token (an element's, `--el-*`). */
  land: string;
  /** What grows on it. */
  growth: string;
  /** The stream's and the sky's blue. */
  water: string;
  /** The sun and the flowers. */
  light: string;
  ridge: RidgeShape;
  props: readonly PropRow[];
  /** Landmarks, in the order the trail passes them. */
  landmarks: readonly LandmarkKind[];
  /** Streams the road crosses on a bridge. */
  streams: number;
  /** Fence runs along the road. */
  fences: number;
  ambient: AmbientKind;
}

/** Keyed by the chapter's element, as StoryChapter.element names it. */
export const TRAIL_SCENERY: Readonly<Record<string, TrailScenery>> = {
  // Chapter 1, Stonewool Vale: a stony green valley under rocky peaks,
  // with crystal outcrops, a quarry and Terradon's mesa on the way.
  Earth: {
    land: "--el-earth",
    growth: "--el-nature",
    water: "--el-water",
    light: "--el-light",
    ridge: "peaks",
    props: [
      { kind: "pine", per: 1.7, cluster: 3 },
      { kind: "bush", per: 1.4, cluster: 3 },
      { kind: "boulder", per: 1.2 },
      { kind: "stack", per: 0.3 },
      { kind: "flowers", per: 2.6 },
      { kind: "tuft", per: 3 },
    ],
    landmarks: ["crystals", "quarry", "mesa", "crystals"],
    streams: 1,
    fences: 2,
    ambient: "sway",
  },
  Water: {
    land: "--el-water",
    growth: "--el-nature",
    water: "--el-water",
    light: "--el-light",
    ridge: "swells",
    props: [
      { kind: "reed", per: 2.2 },
      { kind: "bush", per: 1, cluster: 2 },
      { kind: "boulder", per: 0.8 },
      { kind: "tuft", per: 1.4 },
    ],
    landmarks: [],
    streams: 2,
    fences: 1,
    ambient: "glint",
  },
};

/** For an element with no row yet: its own colour over plain hills. */
export function sceneryFor(element: string): TrailScenery {
  return (
    TRAIL_SCENERY[element] ?? {
      land: `--el-${element.toLowerCase()}`,
      growth: "--el-nature",
      water: "--el-water",
      light: "--el-light",
      ridge: "swells",
      props: [
        { kind: "bush", per: 1, cluster: 2 },
        { kind: "boulder", per: 1 },
        { kind: "tuft", per: 2 },
      ],
      landmarks: [],
      streams: 0,
      fences: 1,
      ambient: "sway",
    }
  );
}
