// All that must be so in every den, on every stage the Lobby has shown.
import type { Den } from "../den-lives";
import { neverStill } from "./doings";
import { friendsComeIn } from "./friends";
import { getAbout } from "./minds";
import { opensWell } from "./openings";
import { drawnInOrder } from "./order";
import { livesAtEveryPace } from "./paces";
import { givesLivesTime } from "./time";

export function livesIn(den: Den) {
  givesLivesTime();
  opensWell(den);
  getAbout(den);
  friendsComeIn(den);
  neverStill(den);
  drawnInOrder(den);
  livesAtEveryPace(den);
}
