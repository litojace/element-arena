/** The series' sounds and pieces are spread into one list each: a name that is
 *  there twice would silently replace another episode's. */
import { expect, test } from "vitest";
import { fearSounds } from "../../scripts/series/sound/fear";
import { campSounds } from "../../scripts/series/sound/foley-camp";
import { cardSounds } from "../../scripts/series/sound/foley-cards";
import { comicSounds } from "../../scripts/series/sound/foley-comic";
import { doorSounds } from "../../scripts/series/sound/foley-door";
import { kitchenSounds } from "../../scripts/series/sound/foley-kitchen";
import { morningSounds } from "../../scripts/series/sound/foley-morning";
import { roadSounds } from "../../scripts/series/sound/foley-road";
import { roofSounds } from "../../scripts/series/sound/foley-roof";
import { BEDS } from "../../scripts/series/sound/beds";
import { KITCHEN_PIECES } from "../../scripts/series/sound/music-kitchen";
import { ROOF_PIECES } from "../../scripts/series/sound/music-roof";

const twice = (lists: readonly object[]) => {
  const names = lists.flatMap((it) => Object.keys(it));
  return names.filter((it, i) => names.indexOf(it) !== i);
};
test("no sound has another's name", () => {
  expect(
    twice([
      ...[doorSounds, roadSounds, morningSounds, campSounds, cardSounds],
      ...[comicSounds, kitchenSounds, roofSounds, fearSounds],
    ]),
  ).toEqual([]);
  expect(Object.keys(roofSounds).filter((it) => it in BEDS)).toEqual([]);
});
test("no piece of music has another's name", () => {
  expect(twice([KITCHEN_PIECES, ROOF_PIECES])).toEqual([]);
});
