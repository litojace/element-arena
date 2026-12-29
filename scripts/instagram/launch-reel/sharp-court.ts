/**
 * The ground round a duel court, as sharp as the court (owner, Dec 2026, of a
 * Reel: "background ... ko rõ nét"). The game bakes what a player hardly sees,
 * past the walls, at a half (the surround) and the whole (the world beyond the
 * stands) of a pixel per world unit; a film that looks past the walls shows it
 * soft beside the champions. These are a film's patches to the served client
 * (../../app-store/preview/battles.ts): the game keeps its lighter pictures.
 */
import type { Patches } from "../../app-store/preview/battles";

/** Pixels per world unit: the surround is then 6400 px wide, under the 8192
 * a texture may be. */
const DENSITY = 2;

export const sharpCourt: Patches = {
  "arena-courts.ts": [
    [
      "SURROUND_DENSITY = 0.5",
      `SURROUND_DENSITY = ${DENSITY}`,
      "the surround's density",
    ],
  ],
  "court-paint/jobs.ts": [
    [
      `case "beyond":
    case "water":
      return 1;`,
      `case "beyond":
      return ${DENSITY};
    case "water":
      return 1;`,
      "the far world's density",
    ],
    [
      "return { width: RULES.width, height: COURT_BEYOND };",
      "return { width: RULES.width * d, height: COURT_BEYOND * d };",
      "the far world's size",
    ],
  ],
  // The canyon paints its far cliffs in coarser cells, to suit those pictures;
  // here in the cells of the cliffs right behind the court.
  "courts/sandstorm-canyon.ts": [
    ["cell = 1.5;", "cell = 1;", "the far cliffs' cells"],
    ["cell = k;", "cell = 1;", "the cliffs' cells beside the court"],
  ],
  "battle/arena-scene.ts": [
    [
      "this.add.image(0, -kit.STANDS - kit.COURT_BEYOND, bkey).setOrigin(0)",
      `this.add.image(0, -kit.STANDS - kit.COURT_BEYOND, bkey).setOrigin(0).setScale(${1 / DENSITY})`,
      "the far world's scale",
    ],
  ],
};
