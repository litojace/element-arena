/** Shot 62: shot 60 as it ends, and nothing moves any more, to be counted. */
import { ALL_OF_IT, SECOND_VISITOR } from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";
import { HIDES_BEHIND_PIPE } from "./hides-behind-pipe";

export const THE_FREEZE: Clip = {
  shot: shotOf(SECOND_VISITOR, 62),
  seconds: 8.03,
  moves: (_, staged, ready) => ({
    ...HIDES_BEHIND_PIPE.moves(HIDES_BEHIND_PIPE.seconds, staged, ready),
    lens: ALL_OF_IT,
  }),
};
