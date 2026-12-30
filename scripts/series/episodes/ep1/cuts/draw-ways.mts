/**
 * Where episode 1 really has everybody, shot by shot, a panel for each place:
 *   npx tsx scripts/series/episodes/ep1/cuts/draw-ways.mts <out.svg>
 * The film is drawn on flat backdrops, so a place is a line and not a floor. It
 * draws both ends of every shot first, some minutes.
 */
import { drawMap, type Stretch } from "../../../continuity/maps/draw-map";
import { shownOnly } from "../../../continuity/report";
import { readCuts } from "./read-cuts";

const [out] = process.argv.slice(2);
if (!out) throw new Error("Say where the map goes");
const shots = (await readCuts()).map(shownOnly),
  /** So wide a piece of the drawing, round whoever is there. */
  WIDE = 9,
  colors = {
    ...{ mossloth: "#5f7a35", pyranda: "#96301a", voltkit: "#c08a00" },
    box: "#6b4423",
  };
function stretchAt(place: string): Stretch[] {
  const here = shots.filter(({ views }) => views.start.place === place),
    xs = here.flatMap(({ start, end }) =>
      [...start, ...end].flatMap(({ at }) => (at ? [at.x] : [])),
    );
  if (!xs.length) return [];
  const middle = (Math.min(...xs) + Math.max(...xs)) / 2,
    view = {
      ...{ left: middle - WIDE / 2, right: middle + WIDE / 2 },
      ...{ back: -0.9, front: 0.9 },
    };
  return [
    {
      ...{ name: place, shots: here },
      ground: { ...{ view, floor: "#fbf7ef", drawn: "" }, colors },
    },
  ];
}
drawMap(
  out,
  "Episode 1, as it is drawn",
  [...new Set(shots.map(({ views }) => views.start.place))].flatMap(stretchAt),
);
