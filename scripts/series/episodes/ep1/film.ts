/** Episode 1 for the page: which film draws each scene. */
import type { EpisodeFilm } from "../../engine/film";
import type { SceneScript } from "../../engine/scene";
import type { SceneFilm } from "../../engine/stage";
import type { VoiceStyle } from "../../engine/voice-style";
import { nameCardFilm } from "../../places/name-card";
import { atTheDoorFilm } from "./at-the-door-stage";
import { coldOpenFilm } from "./cold-open-stage";
import { episode1 } from "./episode";
import { firstKnockFilm } from "./first-knock-stage";
import { STAMPED } from "./name-card";
import { nightAndNineFilm } from "./night-and-nine-stage";
import { onTheRoadFilm } from "./on-the-road-stage";
import { peekingFilm } from "./peeking-stage";
import { slowDayFilm } from "./slow-day-stage";

const FILMS: Record<string, (script: SceneScript) => SceneFilm> = {
  "ep1-cold-open": coldOpenFilm,
  "ep1-name-card": (script) =>
    nameCardFilm(script, {
      name: "DO NOT OPEN",
      episode: "EPISODE 1",
      stampedAt: STAMPED,
    }),
  "ep1-slow-day": slowDayFilm,
  "ep1-at-the-door": atTheDoorFilm,
  "ep1-first-knock": firstKnockFilm,
  "ep1-peeking": peekingFilm,
  "ep1-on-the-road": onTheRoadFilm,
  "ep1-night-and-nine": nightAndNineFilm,
};
export function filmFor(style: VoiceStyle): EpisodeFilm {
  const episode = episode1(style);
  const scenes = episode.parts.map(({ scene }) => {
    const film = FILMS[scene.name];
    if (!film) throw new Error(`Episode 1: no film draws "${scene.name}"`);
    return film(scene);
  });
  return { episode, scenes };
}
