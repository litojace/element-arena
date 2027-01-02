/** The words on each shot's picture, on its own clock. */
import type { Caption } from "../../../engine/captions";
import { captionsOf, type Placed } from "../../../engine/line-captions";
import type { CutShot } from "../plan/cut";
import { linesIn } from "./lines";
import { LAST_SHOT, THE_END } from "./the-end";

const PLACED: Readonly<Record<string, Placed>> = {
  "ep3-02-pyranda-forty": { breathes: 1.75 },
  "ep3-02-pyranda-floors": { breathes: 1.1 },
  "ep3-n1-pyranda-follow": { breathes: 1.4 },
  "ep3-25-shadopus": { onePiece: true },
};
export const wordsOn = (shot: CutShot): Caption[] => [
  ...captionsOf(linesIn(shot), PLACED),
  ...(shot.name === LAST_SHOT ? THE_END.soundWords : []),
];
