/** Shot 2: the series' name, stamped, as in the episodes before. */
import { FRAME } from "../../../engine/camera";
import type { Scenery } from "./scenery";

const SECONDS = 1;
/** Its sound is on the very same moment (plan/sounds.ts). */
const STAMPED = 0.1;
export const nameCard = (episode: number): Scenery => ({
  ...{ key: "name-card", seconds: SECONDS },
  async opens() {
    // (Only now: the studio needs a page, a list of the scenery doesn't.)
    const [{ createStudio }, { nameCardFilm }] = await Promise.all([
      import("../../../engine/studio"),
      import("../../../places/name-card"),
    ]);
    const studio = await createStudio([]);
    Object.assign(studio.canvas, { width: FRAME.width, height: FRAME.height });
    const picture = await nameCardFilm(
      {
        ...{
          name: `ep${episode}-name-card`,
          seconds: SECONDS,
          cast: [],
          lines: [],
        },
        ...{ screams: [], camera: [], soundWords: [], music: [] },
        sounds: [{ kind: "stamp", at: STAMPED }],
      },
      {
        name: "DO NOT OPEN",
        episode: `EPISODE ${episode}`,
        stampedAt: STAMPED,
      },
    ).open(studio);
    return (c, t) => {
      picture.draw(t);
      c.drawImage(studio.canvas, 0, 0);
    };
  },
});
export const NAME_CARD = nameCard(3);
