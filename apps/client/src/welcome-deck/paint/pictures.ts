/**
 * Every painted picture of the welcome deck by its name
 * (scripts/welcome-paint saves them; never loaded by the game).
 */
import type { Ctx } from "../../story/comic/scenery/paint/brush";
import type { ScenePicture } from "../../story/comic/scenery/paint/scene-picture";
import { BALLOON, type DeckBox, type PictureName, PICTURES } from "../layout";
import { px, py, UNIT } from "./deck-pen";
import { pennant } from "./pennant";
import { belly, ship } from "./ship";
import * as station from "./stations";

const PAINTERS: Record<Exclude<PictureName, "pennant">, (c: Ctx) => void> = {
  ship,
  wheel: station.wheel,
  binnacle: station.binnacle,
  galley: station.galley,
  "chart-table": station.chartTable,
  "nest-back": station.nestBack,
  nest: station.nest,
  "hammock-back": station.hammockBack,
  hammock: station.hammock,
  "chest-lid": station.chestLid,
  chest: station.chest,
  bell: station.bell,
  lantern: station.lantern,
};
/** Pixels a frame unit: things you look at closely are kept sharper. */
const SHIP_SCALE = 0.8,
  STATION_SCALE = 1.3;

const part = (
  { x, up, w, h }: DeckBox,
  scale: number,
  paint: (c: Ctx) => void,
): ScenePicture => ({
  w: w * UNIT,
  h: h * UNIT,
  scale,
  paint(c) {
    c.translate(-px(x), -py(up + h));
    paint(c);
  },
});

export const DECK_PICTURES: Readonly<Record<string, ScenePicture>> = {
  ...Object.fromEntries(
    (Object.keys(PAINTERS) as (keyof typeof PAINTERS)[]).map((name) => [
      name,
      part(
        PICTURES[name],
        name === "ship" ? SHIP_SCALE : STATION_SCALE,
        PAINTERS[name],
      ),
    ]),
  ),
  pennant,
  balloon: {
    w: BALLOON.w * UNIT,
    h: BALLOON.h * UNIT,
    scale: SHIP_SCALE,
    paint: belly,
  },
};
