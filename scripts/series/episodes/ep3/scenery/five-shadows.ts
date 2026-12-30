/** Shot 38: the wall alone. Four big shadows breathe, look about and sway
 *  with the little flame; the fifth, high and apart, does not. */
import { createLighting } from "../../../engine/light";
import { createShadowLayer } from "../cast/shadows-on-bricks";
import { paintShadows } from "../cast/five-shadows";
import { takeOffVoltkitsHat } from "../cast/voltkit-coat";
import { flickers } from "../clips/flickers";
import { THE_WALL_ALONE } from "../roof/night";
import { drawRain } from "../roof/rain";
import { createRoof } from "../roof/roof";
import { THE_WALL } from "../roof/views";
import type { Scenery } from "./scenery";

const SHADOW = "#1c0f22";
export const FIVE_SHADOWS: Scenery = {
  key: "five-shadows",
  seconds: 1.8,
  async opens() {
    takeOffVoltkitsHat();
    const shadows = await paintShadows(SHADOW),
      layer = createShadowLayer(),
      roof = createRoof(),
      lighting = createLighting();
    return (c, t) => {
      const { flame } = THE_WALL_ALONE;
      roof.draw(
        c,
        lighting,
        THE_WALL,
        {
          night: { ...THE_WALL_ALONE, flame: flame * flickers(t) },
          ...{ stairsDoor: 0, houseDoor: 0, cabDoors: 0, sunk: 0 },
        },
        { on: [layer(shadows(t))] },
      );
      drawRain(c, THE_WALL, 3.2 + t, 0.8);
    };
  },
};
