// The water round Tidelotl (veil, foam, ripples, wake): today's own, painted by
// boss-tidelotl-paint.ts.
import { tidelotlPieces } from "../../boss-tidelotl";
import { paintingDensity } from "../../boss-tidelotl-paint";
import type { PieceSpec } from "../kit/atlas";

const WATER = /^(veil|foam|lace|ripple|wake|swirl)/;
export const waterPieces = (): PieceSpec[] =>
  tidelotlPieces()
    .filter((p) => WATER.test(p.name))
    .map(({ name, box, q, paint }) => ({
      name,
      box,
      q,
      paint(ctx) {
        paintingDensity(q);
        paint(ctx);
      },
    }));
