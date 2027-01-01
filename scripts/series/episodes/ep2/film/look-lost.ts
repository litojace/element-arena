/** In the page: whether a look that tells something is lost in a frame, since
 *  two of those who share it have their eyes shut. */
import type { Studio } from "../../../engine/studio";
import { LOOKS } from "../looks";

/** Eyes open less than this, of 1, tell nothing. */
const SHUT = 0.45;
export function looksLost({ figures }: Studio, shot: number): string[] {
  const look = LOOKS[shot];
  if (!look) return [];
  const shut = look.who.filter((id) => {
    const eyes = figures.onHead(id).find(({ part }) => part === "eyes");
    return eyes !== undefined && eyes.high < SHUT;
  });
  return shut.length > 1
    ? [`${shut.join(" and ")} shut their eyes together: ${look.what}`]
    : [];
}
