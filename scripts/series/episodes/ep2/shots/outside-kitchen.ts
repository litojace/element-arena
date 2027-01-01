/** The shots that are not in the kitchen: the card, and the street. */
import { nameCardFilm } from "../../../places/name-card";
import { FRAME } from "../../../engine/camera";
import type { FontUrls } from "../../../engine/fonts";
import { loadFonts } from "../../../engine/fonts";
import { createStudio } from "../../../engine/studio";
import { openArrival } from "./arrival";
import { openHiccup } from "./hiccup";

const STAMPED = 0.1;
/** The card at any second of its shot. */
export async function openCard(fonts: FontUrls) {
  await loadFonts(fonts);
  const studio = await createStudio([]);
  Object.assign(studio.canvas, { width: FRAME.width, height: FRAME.height });
  const film = nameCardFilm(
    {
      ...{ name: "ep2-name-card", seconds: 1, cast: [], lines: [] },
      ...{ screams: [], camera: [], soundWords: [], music: [] },
      sounds: [{ kind: "stamp", at: STAMPED }],
    },
    { name: "DO NOT OPEN", episode: "EPISODE 2", stampedAt: STAMPED },
  );
  const picture = await film.open(studio);
  return (t: number) => {
    picture.draw(t);
    return studio.canvas;
  };
}
/** Just off its latch: the sign on it still reads. */
const DOOR_AJAR = 0.16;
/** By its number: how its still is drawn. */
export const OUTSIDE_STILLS: Readonly<
  Record<number, (fonts: FontUrls) => Promise<HTMLCanvasElement>>
> = {
  2: async (fonts) => (await openCard(fonts))(0.8),
  3: async (fonts) => (await openArrival(fonts)).picture(DOOR_AJAR),
  43.5: async (fonts) => (await openHiccup(fonts))(0.9),
};
