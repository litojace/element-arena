// The corgi's and the cat's day, as the game works it out from the clock.
import {
  CAT_SPEED,
  CAT_TURN_S,
  catPlaces,
} from "../../apps/client/src/plaza/animals/cat-mind";
import {
  CORGI_PLACES,
  CORGI_SPEED,
  CORGI_TURN_S,
} from "../../apps/client/src/plaza/animals/corgi-mind";
import { makeTimetable } from "../../apps/client/src/plaza/animals/timetable";
import { plazaPath } from "../../apps/client/src/plaza/plaza-path";
import { PLAZA_BENCHES } from "../../packages/shared/src/plaza";

export const DAY = {
  corgi: makeTimetable({
    places: CORGI_PLACES,
    turnS: CORGI_TURN_S,
    speed: CORGI_SPEED,
    seed: 11,
    route: plazaPath,
  }),
  cat: makeTimetable({
    places: catPlaces(PLAZA_BENCHES[2]),
    turnS: CAT_TURN_S,
    speed: CAT_SPEED,
    seed: 29,
    home: { name: "its bench", turns: 2, every: 4 },
    route: plazaPath,
  }),
};
