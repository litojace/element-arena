import { smoothstep } from "../../animation/fade-curves";
import type { G } from "../../fx-kits";
import type { MarkLook, MarkView } from "../mark";
import {
  WAYS,
  drawCracks,
  forks,
  lay,
  middleOfCone,
  softFill,
  softPatch,
  torn,
  tornCone,
} from "../shapes";
import { WET, wetFloor } from "./water";

const RIME = 0xeef9ff,
  COLD = 0x7fb4d6;

/** How much of it is still frozen: it melts to damp floor, that dries. */
const frozenAt = ({ k, plain }: MarkView) =>
  plain ? 1 : 1 - smoothstep(0.35, 0.7, k);

/** Ice struck all round. */
function round(g: G, m: MarkView) {
  const { x, y, r, seed, alpha, plain } = m,
    way = seed % WAYS,
    size = Math.round(r),
    frozen = frozenAt(m);
  if (frozen < 1) wetFloor(g, { ...m, r: r * 0.8 }, 0.8 * (1 - frozen));
  lay(g, `rime:${size}:${way}`, { x, y }, alpha * frozen, (g, a) => {
    softPatch(g, r, way * 61, RIME, 0.55, a);
    // The sheet it froze to in its middle.
    g.fillStyle(RIME, 0.22 * a).fillPoints(torn(r * 0.7, way * 47, 0.55), true);
  });
  if (!plain)
    lay(g, `ice:${size}:${way}`, { x, y }, alpha * frozen, (g, a) =>
      drawCracks(g, forks(r * 0.9, way * 37 + 2, 5), RIME, COLD, 0.7 * a),
    );
}

/** A breath of it, over a cone. */
function coned(g: G, m: MarkView) {
  const { r, angle, spread, seed, alpha, plain } = m,
    way = seed % WAYS,
    name = `${Math.round(r)}:${angle.toFixed(2)}:${spread.toFixed(2)}:${way}`,
    frozen = frozenAt(m),
    middle = middleOfCone(m);
  lay(g, `damp:${name}`, middle, alpha * (1 - frozen), (g, a) =>
    softFill(g, tornCone(m, way * 59, 0.16), WET, 0.26, a),
  );
  lay(g, `rimed:${name}`, middle, alpha * frozen, (g, a) => {
    // Twice, cut two ways: thin at its edge, frozen over in its middle.
    softFill(g, tornCone(m, way * 61, 0.16), RIME, 0.36, a);
    softFill(g, tornCone(m, way * 47, 0.3), RIME, 0.3, a);
  });
  if (!plain)
    lay(g, `iced:${name}`, middle, alpha * frozen, (g, a) =>
      drawCracks(g, forks(r * 0.4, way * 37 + 2, 6), RIME, COLD, 0.7 * a),
    );
}

/** Rime on the floor, that melts to a damp patch and dries. */
export const FROSTED: MarkLook = {
  life: 2.8,
  paint: (g, m) => (m.spread ? coned(g, m) : round(g, m)),
};
