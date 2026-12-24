/**
 * Coilworks' painted pictures (chapter 7; docs/story-scenery.md): the town
 * from above its tram terminus, at night under the Twins' storm, once for
 * each state of its power; its sky in the storm and after it; the terminus's
 * wire in front; and the sky the town's streets look up at.
 */
import { layer } from "./coilworks-frame";
import type { ScenerySet } from "./scene-picture";
import { townSky } from "./coilworks-town-sky";
import { wideFar, wideTown, wideWire } from "./coilworks-wide";

export const COILWORKS_SET = {
  id: "coilworks",
  pictures: {
    "coilworks-far": layer((c) => wideFar(c, "storm"), { opaque: true }),
    "coilworks-far-clear": layer((c) => wideFar(c, "clear"), { opaque: true }),
    "coilworks-west": layer((c) => wideTown(c, "west")),
    "coilworks-east": layer((c) => wideTown(c, "east")),
    // No power at all: the whole town dark.
    "coilworks-out": layer((c) => wideTown(c, "none")),
    "coilworks-whole": layer((c) => wideTown(c, "both")),
    "coilworks-wire": layer(wideWire),
    "coilworks-sky": layer((c) => townSky(c, "west"), { opaque: true }),
    "coilworks-sky-out": layer((c) => townSky(c, "none"), { opaque: true }),
  },
  soft: {
    "coilworks-far-soft": { from: "coilworks-far", blur: 9 },
    "coilworks-far-clear-soft": { from: "coilworks-far-clear", blur: 9 },
    "coilworks-sky-soft": { from: "coilworks-sky", blur: 9 },
    "coilworks-sky-out-soft": { from: "coilworks-sky-out", blur: 9 },
  },
} satisfies ScenerySet;
