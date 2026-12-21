/**
 * Each chapter's landscape on its wide trail, as data (owner, 21 Dec): the
 * scenery comes from the chapter's element, so a new chapter adds a row
 * here, never a branch in the painter (trail-scenery-view.ts).
 *
 * Colours are tokens only (CLAUDE.md, rules 2 and 3): `land` is the
 * element's own colour (--el-*), `growth` a second token for what grows
 * on it. The painter mixes them with ink and cream for its layers.
 */

/** The far skyline's outline. */
export type RidgeShape = "peaks" | "swells";
/** A thing that stands on the ground. */
export type PropKind = "pine" | "boulder" | "tuft" | "stack" | "reed";
/** The gentle motion over the landscape (none on Low or Reduce motion). */
export type AmbientKind = "sway" | "glint";

export interface PropRow {
  kind: PropKind;
  /** How many per height of trail width. */
  per: number;
}

export interface TrailScenery {
  /** The land's colour token (an element's, `--el-*`). */
  land: string;
  /** What grows on it, a second token. */
  growth: string;
  ridge: RidgeShape;
  props: readonly PropRow[];
  ambient: AmbientKind;
}

/** Keyed by the chapter's element, as StoryChapter.element names it. */
export const TRAIL_SCENERY: Readonly<Record<string, TrailScenery>> = {
  // Chapter 1, Stonewool Vale: a stony green valley under rocky peaks.
  Earth: {
    land: "--el-earth",
    growth: "--el-nature",
    ridge: "peaks",
    props: [
      { kind: "pine", per: 2.6 },
      { kind: "boulder", per: 1.4 },
      { kind: "stack", per: 0.5 },
      { kind: "tuft", per: 3.4 },
    ],
    ambient: "sway",
  },
  Water: {
    land: "--el-water",
    growth: "--el-nature",
    ridge: "swells",
    props: [
      { kind: "reed", per: 2.2 },
      { kind: "boulder", per: 0.8 },
      { kind: "tuft", per: 1.4 },
    ],
    ambient: "glint",
  },
};

/** For an element with no row yet: its own colour over plain hills. */
export function sceneryFor(element: string): TrailScenery {
  return (
    TRAIL_SCENERY[element] ?? {
      land: `--el-${element.toLowerCase()}`,
      growth: "--el-nature",
      ridge: "swells",
      props: [
        { kind: "boulder", per: 1 },
        { kind: "tuft", per: 2 },
      ],
      ambient: "sway",
    }
  );
}
