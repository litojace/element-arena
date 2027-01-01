/**
 * Dozy Heights (chapter 4; modeled in scripts/comic-blender/heights_*, what lies
 * over a place painted by scenery/paint/dozy-heights.ts):
 *
 * - far: the dusk sky with its stars and crescent moon, the sea of cloud,
 *   and the Cloud Deck high over the town, Snoozaku's nest of cushions on it
 *   under a gilded crescent;
 * - middle: the floating stones: Pillow Port and its dock, the Sheep Field,
 *   the Observatory, the rope bridges and the marble steps between them;
 * - near: the rail of the airship you wake on.
 *
 * heights-deck is that airship's own deck, over the same sky: the wheel,
 * the mast, the coil of rope you sleep on, the balloon's belly on top.
 * heights-dock is Pillow Port's dock at standing height, its end under the
 * moon; Auralynx's stone across the gap is a prop, heights-perch.
 * heights-roof is a pillow roof's crown over the port, looking away from
 * the Deck (so its sky is its own, heights-sky), with room above for a
 * dream to drift by (the props heights-dream-in and heights-dream).
 * heights-crossing is the way on from the port at dusk: the rope bridge,
 * where Zest's dream comes down.
 * heights-field is the Sheep Field up close under the same sky.
 * heights-observatory is the inside of the dome, its slit open on a sky of
 * its own (heights-slit-sky); heights-eyepiece is what its telescope shows,
 * the moon.
 * heights-bridge is the bridge to the Nest at night, under the moon;
 * heights-bridge-first-light the same at the night's end, the east paling.
 * heights-nest is the Nest, by night and at dawn; heights-balcony is its
 * balcony at dawn, the airship at it and the town behind, and
 * heights-lookout the same balcony at night (the light on the horizon is a
 * prop, heights-glare: it brightens).
 * heights-edge is the end of the port's turf from above, nothing past it but
 * the sea of cloud (the whirl in it is a prop, heights-whirl: it turns).
 */
import type { Backdrop } from "./backdrop";
import { HEIGHTS_GROUND } from "./dozy-heights-ground";
import { LOW_LEFT, LOW_RIGHT } from "./ground-lights";
import { HEIGHTS_FLOORS } from "./dozy-heights-floors";

export const DOZY_HEIGHTS_BACKDROPS = {
  "heights-wide": {
    layers: {
      far: [{ picture: "heights-dusk" }],
      mid: [{ picture: "heights-mid" }],
      near: [{ picture: "heights-rail", anchor: "left" }],
    },
    ground: "painted",
    light: "dusk",
    shadows: LOW_LEFT,
  },
  "heights-dock": {
    layers: {
      far: [{ picture: "heights-dusk" }],
      mid: [{ picture: "heights-dock" }],
    },
    ground: "painted",
    groundEnds: { right: [{ x: 1668, up: HEIGHTS_GROUND.dock }] },
    floor: HEIGHTS_FLOORS.dock,
    light: "dusk",
    shadows: LOW_LEFT,
  },
  "heights-roof": {
    layers: {
      far: [{ picture: "heights-sky" }],
      mid: [{ picture: "heights-roof" }],
    },
    ground: "painted",
    floor: HEIGHTS_FLOORS.roof,
    light: "dusk",
    shadows: LOW_LEFT,
  },
  "heights-crossing": {
    layers: {
      far: [{ picture: "heights-sky" }],
      mid: [{ picture: "heights-crossing" }],
    },
    ground: "painted",
    floor: HEIGHTS_FLOORS.crossing,
    light: "dusk",
    shadows: LOW_LEFT,
  },
  "heights-eyepiece": {
    layers: { mid: [{ picture: "heights-eyepiece" }] },
    ground: "painted",
    light: "moon",
  },
  "heights-field": {
    layers: {
      far: [{ picture: "heights-sky" }],
      mid: [{ picture: "heights-field" }],
    },
    ground: "painted",
    floor: HEIGHTS_FLOORS.field,
    light: "dusk",
    shadows: LOW_LEFT,
  },
  "heights-observatory": {
    layers: {
      far: [{ picture: "heights-slit-sky" }],
      mid: [{ picture: "heights-observatory" }],
    },
    ground: "painted",
    floor: HEIGHTS_FLOORS.observatory,
    light: "dusk",
    shadows: LOW_LEFT,
  },
  "heights-bridge": {
    layers: {
      far: [{ picture: "heights-night" }],
      mid: [{ picture: "heights-bridge" }],
    },
    ground: "painted",
    floor: HEIGHTS_FLOORS.bridge,
    light: "moon",
    shadows: LOW_RIGHT,
  },
  "heights-bridge-first-light": {
    layers: {
      far: [{ picture: "heights-first-light" }],
      mid: [{ picture: "heights-bridge" }],
    },
    ground: "painted",
    floor: HEIGHTS_FLOORS.bridge,
    light: "moon",
    shadows: LOW_RIGHT,
  },
  "heights-nest": {
    layers: {
      far: [{ picture: "heights-night" }],
      mid: [{ picture: "heights-nest" }],
    },
    ground: "painted",
    floor: HEIGHTS_FLOORS.nest,
    light: "moon",
    shadows: LOW_RIGHT,
  },
  "heights-nest-dawn": {
    layers: {
      far: [{ picture: "heights-dawn" }],
      mid: [{ picture: "heights-nest-dawn" }],
    },
    ground: "painted",
    floor: HEIGHTS_FLOORS.nest,
    shadows: LOW_RIGHT,
  },
  "heights-balcony": {
    layers: {
      far: [{ picture: "heights-dawn" }, { picture: "heights-town-dawn" }],
      mid: [{ picture: "heights-balcony" }],
    },
    ground: "painted",
    floor: HEIGHTS_FLOORS.balcony,
    shadows: LOW_RIGHT,
  },
  "heights-lookout": {
    layers: {
      far: [{ picture: "heights-night" }],
      mid: [{ picture: "heights-lookout" }],
    },
    ground: "painted",
    // (Its round end, inside the rim.)
    groundEnds: {
      left: [
        { x: 1530, up: 20 },
        { x: 1420, up: 18 },
        { x: 1370, up: 16 },
        { x: 1341, up: 14 },
        { x: 1326, up: 12 },
        { x: 1318, up: 10 },
      ],
    },
    floor: HEIGHTS_FLOORS.balcony,
    light: "moon",
    shadows: LOW_RIGHT,
  },
  "heights-edge": {
    layers: {
      far: [{ picture: "heights-below" }],
      mid: [{ picture: "heights-edge" }],
    },
    ground: "painted",
    light: "dusk",
    shadows: LOW_LEFT,
  },
  "heights-deck": {
    layers: {
      far: [{ picture: "heights-dusk" }],
      mid: [{ picture: "heights-deck" }],
    },
    ground: "painted",
    floor: HEIGHTS_FLOORS.deck,
    light: "dusk",
    shadows: LOW_LEFT,
  },
} satisfies Record<string, Backdrop>;
