// A gilded Inkpurr keeps his own violet. Molten gold wells up in him: it runs
// through his tail and his boiling ink until they are all gold at the tip, and
// what drips off him is gold too. One that lives in a pot has it mended and
// painted in gold as well.
import type { PieceSpec } from "../kit/atlas";
import { ribbon, type Ctx, type Node } from "../kit/brush";
import { smooth } from "../kit/color";
import type { Materials } from "./palette";

/** What runs off him, what the gold runs through (his tail, his crest), and his pot. */
const RUNS =
  /^(puddle|drop|spot|bead|(pot|front)_\d_\d|lid_\d|tail_\d|boil_\d_\d[ab]|(run|recoil|splash)_\d+)$/;

/** The piece a gilded one wears in this one's place. */
export const inGold = (piece: string) =>
  RUNS.test(piece) ? `${piece}_gilt` : piece;
/**
 * Paint a limb of ink along `nodes`. In gold it starts as ink all the same:
 * the gold is a thread in it at `from` (of its length), the whole of it at `to`.
 */
export function paintRunning(
  ctx: Ctx,
  nodes: Node[],
  [from, to]: [number, number],
  m: Materials,
  paint: (m: Materials) => void,
) {
  if (!m.within) return paint(m);
  paint(m.within);
  const last = nodes.length - 1;
  ctx.save();
  ctx.clip(
    ribbon(
      nodes.map((n, i) => {
        // Past the limb's own edge once it is all gold.
        const w = n.w * 1.25 * smooth(from, to, i / last),
          sway = Math.sin(i * 0.9) * n.w * 0.12;
        return { x: n.x + sway, y: n.y, w };
      }),
    ),
  );
  paint(m);
  ctx.restore();
}
/** One raid in twenty is gilded: its pieces take less of every raid's page. */
const QUALITY = 0.8;
/** The gold pieces, out of a set painted in molten gold. */
export const goldPieces = (molten: PieceSpec[]): PieceSpec[] =>
  molten
    .filter(({ name }) => RUNS.test(name))
    .map((piece) => ({
      ...piece,
      name: inGold(piece.name),
      q: piece.q * QUALITY,
    }));
