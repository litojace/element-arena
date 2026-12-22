/**
 * Coilworks, the Storm Twins' town (chapter 7; painted by scenery/paint/
 * coilworks*.ts): from above the tram terminus, for each state of its power,
 * and at eye level on its main street, its tram stop and its works floor.
 * Far is the split storm, middle where the cast stands, near what frames the
 * shot. Panel by panel: docs/story/chapter-7.md on claude/story-design.
 */
import type { Backdrop, ScenePiece } from "./backdrop";

const STORM: ScenePiece[] = [{ picture: "coilworks-sky" }];

/**
 * The town from above, with one of its powers on, under one of its skies;
 * `then` its power changes, in a fade.
 */
const wide = (
  town: string,
  far: string,
  then?: { town: string; at: number; over: number },
): Backdrop => ({
  layers: {
    far: [{ picture: far }],
    mid: [
      { picture: town },
      ...(then ? [{ picture: then.town, at: then.at, over: then.over }] : []),
    ],
    near: [{ picture: "coilworks-wire" }],
  },
  ground: "painted",
  light: "moon",
});

export const COILWORKS_BACKDROPS = {
  /** The west has the power, then the east: a surge crosses the storm line. */
  "coilworks-wide-swap": wide("coilworks-west", "coilworks-far", {
    town: "coilworks-east",
    at: 2000,
    over: 600,
  }),
  /** Half of it lit, then none. */
  "coilworks-wide-out": wide("coilworks-east", "coilworks-far", {
    town: "coilworks-out",
    at: 500,
    over: 500,
  }),
  /** After the Twins: the dark half comes up, and stays. */
  "coilworks-wide-whole": wide("coilworks-west", "coilworks-far-clear", {
    town: "coilworks-whole",
    at: 800,
    over: 900,
  }),
  /** The whole town lit, from the start. */
  "coilworks-wide-lit": wide("coilworks-whole", "coilworks-far-clear"),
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
  /** The same street once the storm is over. */
  "coilworks-street-clear": {
    layers: {
      far: [{ picture: "coilworks-far-clear" }],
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
  /** On the tram's roof, by its trolley pole; its power comes on. */
  "coilworks-tram-roof": {
    layers: {
      far: STORM,
      mid: [
        { picture: "coilworks-stop" },
        { picture: "tram-roof" },
        { picture: "tram-roof-power", at: 1200, over: 160 },
      ],
      near: [{ picture: "coilworks-rain" }],
    },
    ground: "painted",
    light: "moon",
  },
  /** One rail from close by, nobody on it. */
  "coilworks-rail-close": {
    layers: {
      far: [{ picture: "coilworks-sky-soft" }],
      mid: [{ picture: "rail-close" }],
    },
    ground: "none",
    light: "moon",
  },
  /** The works floor: the band's eight chairs, one empty. */
  "coilworks-floor": {
    layers: { mid: [{ picture: "coilworks-floor" }] },
    ground: "painted",
    light: "moon",
  },
  /** The band's big screen: whoever is cast here is on it (between the two). */
  "coilworks-screen": {
    layers: {
      mid: [{ picture: "coilworks-screen" }],
      near: [{ picture: "coilworks-screen-front" }],
    },
    ground: "painted",
    light: "moon",
  },
} satisfies Record<string, Backdrop>;
