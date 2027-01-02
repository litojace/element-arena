import { group } from "../kit";

/**
 * Where the middle of the forehead is once the head is in profile: on the
 * outline itself. A gem, a shell or a moon worn there is seen edge on, so a
 * piece is drawn for the side as it stands on that edge, never as the front's
 * picture pushed across.
 */
export const BROW = { at: [67, 67.5], turn: 41 } as const;

/**
 * Art drawn on the brow's edge. Its own axes: the edge runs up and down
 * through 0,0, `-x` is out into the air and `+x` is over the near side.
 */
export const onBrowEdge = (art: string) =>
  group(art, `translate(${BROW.at[0]} ${BROW.at[1]}) rotate(${BROW.turn})`);
