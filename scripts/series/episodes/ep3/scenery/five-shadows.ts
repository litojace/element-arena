/** Shot 38: the wall alone. Four big shadows sway with the little flame; the
 *  fifth, high and apart, does not. */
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
/** How the flame leans, -1 to 1: slowly, so that the still one shows. */
const leans = (t: number) =>
  0.75 * Math.sin(t * 3.4 + 0.4) + 0.25 * Math.sin(t * 7.9);

export const FIVE_SHADOWS: Scenery = {
  key: "five-shadows",
  seconds: 1.5,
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
        { on: [layer(shadows(leans(t)))] },
      );
      drawRain(c, THE_WALL, 3.2 + t, 0.8);
    };
  },
};
