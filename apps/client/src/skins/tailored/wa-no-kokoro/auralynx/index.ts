import type { TailoredCostume } from "../../types";
import { bell, bib, napeBow } from "./bib";
import { luckyPaw } from "./lucky-paw";
import { ribbon } from "./ribbon";

/**
 * Auralynx "Maneki Neko": the cat that calls luck in, in a padded red bib with
 * a big brass bell, a koban in its raised paw.
 */
export const AURALYNX: TailoredCostume = {
  ownCrest: true,
  bareWrists: true,
  dress: ({ dir }) => ({
    ...ribbon(dir),
    ...luckyPaw(dir),
    // In profile the bib lies over the near arm's shoulder.
    ...(dir === "left"
      ? { scarf: { over: (k) => bib(k, dir) + bell(k, dir) } }
      : {
          body: {
            over: (k) =>
              bib(k, dir) + (dir === "up" ? napeBow(k) : bell(k, dir)),
          },
        }),
  }),
};
