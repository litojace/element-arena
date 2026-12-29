/** In the page: a guest at rest from every side beside the game's own, and in
 *  the kitchen by the bench. For draw-rest.mts. */
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import type { CharacterId } from "@arena/shared";
import { FRAME } from "../../../engine/camera";
import { createLighting } from "../../../engine/light";
import { newCanvas } from "../../../engine/paint";
import { BENCH, CAKE } from "../kitchen-map";
import { ALL_LIT, drawGlows, roomLight } from "../kitchen/evening";
import type { Lens } from "../kitchen/lens";
import { paintKitchen } from "../kitchen/room";
import { createSurfaces } from "../kitchen/surfaces";
import { createActors, type Actor } from "./actors";

const FAR_OFF = { x: 0, y: 0, up: 0 } as const;
const SIDES: readonly [string, Partial<Actor> & Pick<Actor, "facing">][] = [
  ["The game's own, front", { facing: "down", asInGame: true }],
  ["The film's, front", { facing: "down" }],
  ["The game's own, side", { facing: "left", asInGame: true }],
  ["The film's, side", { facing: "left" }],
  ["The game's own, back", { facing: "up", asInGame: true }],
  ["The film's, back", { facing: "up" }],
];
const LENS: Lens = {
  ...{ eye: { x: 0.9, y: 11, up: 1.9 }, looks: "wall", focal: 5400 },
  middle: { x: 480, y: 420 },
};
const STANDS = [
  ["On the bench by the cake", { x: 1, y: 1, up: BENCH.tall }, "down"],
  ["On the floor before it", { x: 1, y: 2, up: 0 }, "left"],
  ["Behind it, on the floor", { x: CAKE.x + 1.1, y: -0.5, up: 0 }, "down"],
] as const;

export async function drawAtRest(fonts: FontUrls, id: CharacterId) {
  await loadFonts(fonts);
  const actors = await createActors([id]),
    kitchen = await paintKitchen(),
    surfaces = createSurfaces(),
    lighting = createLighting();
  const alone = SIDES.map(([label, it]) => {
    const actor: Actor = { id, at: FAR_OFF, ...it };
    actors.settle([actor]);
    actors.stand([actor]);
    return { label, url: actors.pictureOf(id).toDataURL("image/png") };
  });
  const inRoom = STANDS.map(([label, at, facing]) => {
    const actor: Actor = { id, at, facing },
      { canvas, c } = newCanvas(FRAME.width, FRAME.height);
    actors.settle([actor]);
    const state = {
      ...{ ovenOpen: true, evening: ALL_LIT },
      cast: actors.stand([actor]),
    };
    surfaces.lay(c, LENS, kitchen.surfaces(LENS, state), roomLight(ALL_LIT));
    drawGlows(c, lighting, LENS, ALL_LIT);
    return { label, url: canvas.toDataURL("image/jpeg", 0.94) };
  });
  return { alone, inRoom };
}
