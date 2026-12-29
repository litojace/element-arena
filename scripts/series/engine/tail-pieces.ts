/**
 * Which piece of the game's drawing of a tail is what, by the order it draws
 * them in: its length, and from behind what joins that to the back.
 */
import type { CharacterId } from "@arena/shared";
import type { Facing } from "../../../apps/client/src/animation/controller";
import { coversRoot } from "../../../apps/client/src/champion-redesign/plush/open-backs";
import type { SkinLook } from "../../../apps/client/src/creature-design";

/** What joins a tail from behind to a bare back: a shade right under its
 *  length, and right over it its two edges running out. */
const JOINED_BY = { under: 1, over: 2 } as const;

/** Whether its drawing has those. Where clothes lie over the root the tail is
 *  whole under them, and what follows its length is at its tip. */
export const joinsTheBack = (id: CharacterId, view: Facing, look?: SkinLook) =>
  view === "up" && !coversRoot(id, look?.skin ?? null);

/** Whether a clip is that of a tail's own shaded shape. In a costume all of the
 *  tail is in one more, which keeps it from showing past the cloth. */
export const clipsItsShade = (clipPath: string) => !clipPath.endsWith("-keep)");

export interface TailPieces<Piece> {
  under: Piece[];
  length: Piece[];
  over: Piece[];
  /** All the others: what is at its tip, and the light round that. */
  atTip: Piece[];
}
/** `shadeAt`: the place of its one shaded shape, which its fill comes before
 *  and its outline after. */
export function piecesOf<Piece>(
  all: readonly Piece[],
  shadeAt: number,
  joins: boolean,
): TailPieces<Piece> {
  const { under, over } = joins ? JOINED_BY : { under: 0, over: 0 },
    from = shadeAt - 1,
    to = shadeAt + 2;
  if (from < under || to + over > all.length)
    throw new Error(
      `A tail of ${all.length} pieces, its shade at ${shadeAt}: no room for ${under} under it and ${over} over it`,
    );
  return {
    under: all.slice(from - under, from),
    length: all.slice(from, to),
    over: all.slice(to, to + over),
    atTip: [...all.slice(0, from - under), ...all.slice(to + over)],
  };
}
