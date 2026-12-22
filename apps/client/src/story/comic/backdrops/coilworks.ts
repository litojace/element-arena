/**
 * Coilworks, the Storm Twins' town (chapter 7; painted by scenery/paint/
 * coilworks*.ts): from above the tram terminus, for each state of its power,
 * and at eye level on its main street, its tram stop and its works floor.
 * Far is the split storm, middle where the cast stands, near what frames the
 * shot. Panel by panel: docs/story/chapter-7.md on claude/story-design.
 */
import type { Backdrop, ScenePiece } from "./backdrop";

const STORM: ScenePiece[] = [{ picture: "coilworks-sky" }];

/** The town from above, with one of its powers on, under one of its skies. */
const wide = (town: string, far: string): Backdrop => ({
  layers: {
    far: [{ picture: far }],
    mid: [{ picture: town }],
    near: [{ picture: "coilworks-wire" }],
  },
  ground: "painted",
  light: "moon",
});

export const COILWORKS_BACKDROPS = {
  /** The west has the power, then the east; after the Twins, both. */
  "coilworks-wide-west": wide("coilworks-west", "coilworks-far"),
  "coilworks-wide-east": wide("coilworks-east", "coilworks-far"),
  "coilworks-wide": wide("coilworks-whole", "coilworks-far-clear"),
  /** The main street, the storm line, the washing across it. */
  "coilworks-street": {
    layers: {
      far: STORM,
      mid: [{ picture: "coilworks-street" }],
      near: [{ picture: "coilworks-basket", anchor: "left" }],
    },
    ground: "painted",
    light: "moon",
  },
  "coilworks-street-close": {
    layers: {
      far: [{ picture: "coilworks-sky-soft" }],
      mid: [{ picture: "coilworks-street-soft" }],
    },
    ground: "painted",
    light: "moon",
  },
  /** Up from the street: the rooftops, the Ring and the storm over them. */
  "coilworks-sky": {
    layers: { far: STORM, mid: [{ picture: "coilworks-rooftops" }] },
    ground: "none",
    light: "moon",
  },
  /** The tram stop, its near rail across the foot of the frame. */
  "coilworks-stop": {
    layers: {
      far: STORM,
      mid: [{ picture: "coilworks-stop" }, { picture: "coilworks-platform" }],
      near: [{ picture: "coilworks-rail" }],
    },
    ground: "painted",
    light: "moon",
  },
  /** The works floor: the band's eight chairs, one empty. */
  "coilworks-floor": {
    layers: { mid: [{ picture: "coilworks-floor" }] },
    ground: "painted",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
