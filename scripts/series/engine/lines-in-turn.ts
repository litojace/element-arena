/** Recorded lines, said one after another by one speaker: what there is to
 *  check of an episode's mouths before it has a film. */
import type { CharacterId } from "@arena/shared";
import type { SpokenWords } from "./lip-sync";
import type { SceneScript } from "./scene";
import type { Line } from "./speech";

/** Quiet before each line, in seconds. */
const BETWEEN = 1;

export function linesInTurn(
  name: string,
  sounds: Readonly<Record<string, SpokenWords>>,
): Pick<SceneScript, "name" | "seconds" | "lines" | "screams"> {
  let at = BETWEEN;
  const lines = Object.entries(sounds).map(([id, spoken]) => {
    const seconds = spoken.sounds.at(-1)![2],
      line = {
        ...{ id, who: "voltkit", text: spoken.words, at, until: at + seconds },
        take: { seconds, lead: 0, phrases: [[0, seconds]], mouth: "", spoken },
      } satisfies Line<CharacterId>;
    at += seconds + BETWEEN;
    return line;
  });
  return { name, seconds: at, lines, screams: [] };
}
