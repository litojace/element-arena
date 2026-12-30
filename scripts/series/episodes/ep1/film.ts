/** Episode 1 for the page: which film draws each scene. */
import type { EpisodeFilm } from "../../engine/film";
import type { SceneScript } from "../../engine/scene";
import type { SceneFilm } from "../../engine/stage";
import { nameCardFilm } from "../../places/name-card";
import { timeCardFilm } from "../../places/time-card";
import { atTheDoorFilm } from "./at-the-door-stage";
import { coldOpenFilm } from "./cold-open-stage";
import { EPISODE_1 } from "./episode";
import { firstKnockFilm } from "./first-knock-stage";
import { STAMPED } from "./name-card";
import { lastDropFilm } from "./last-drop-stage";
import { nineFilm } from "./nine-stage";
import { onTheRoadFilm } from "./on-the-road-stage";
import { peekingFilm } from "./peeking-stage";
import { secondStepFilm } from "./second-step-stage";
import { settingOutFilm } from "./setting-out-stage";
import { slothTimeFilm } from "./sloth-time-stage";
import { slowDayFilm } from "./slow-day-stage";
import { theBoxAloneFilm } from "./the-box-alone-stage";
import { theEyeFilm } from "./the-eye-stage";
import { EARLIER } from "./time-card";

const FILMS: Record<string, (script: SceneScript) => SceneFilm> = {
  "ep1-cold-open": coldOpenFilm,
  "ep1-name-card": (script) =>
    nameCardFilm(script, {
      name: "DO NOT OPEN",
      episode: "EPISODE 1",
      stampedAt: STAMPED,
    }),
  "ep1-time-card": (script) => timeCardFilm(script, EARLIER),
  "ep1-slow-day": slowDayFilm,
  "ep1-the-box-alone": theBoxAloneFilm,
  "ep1-at-the-door": atTheDoorFilm,
  "ep1-first-knock": firstKnockFilm,
  "ep1-peeking": peekingFilm,
  "ep1-last-drop": lastDropFilm,
  "ep1-setting-out": settingOutFilm,
  "ep1-on-the-road": onTheRoadFilm,
  "ep1-sloth-time": slothTimeFilm,
  "ep1-second-step": secondStepFilm,
  "ep1-nine": nineFilm,
  "ep1-the-eye": theEyeFilm,
};
function sceneFilm(script: SceneScript): SceneFilm {
  const film = FILMS[script.name];
  if (!film) throw new Error(`Episode 1: no film draws "${script.name}"`);
  return film(script);
}
export const FILM: EpisodeFilm = {
  episode: EPISODE_1,
  scenes: EPISODE_1.parts.map(({ scene }) => sceneFilm(scene)),
};
