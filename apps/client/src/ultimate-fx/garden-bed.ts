import { mixColour } from "../animation/colour-cycle";
import { TAU, hash, type G } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import { GARDEN } from "./garden-tones";
import { laidOver } from "./laid-over";
import { SQ, onRing, type Pt } from "./solids";

const { turf: TURF, soil: SOIL } = GARDEN;

const soilRim = new BandShape();
/** The bed: turned soil at its rim, turf in it, lighter toward the light. */
export function bedOfTurf(
  g: G,
  at: Pt,
  r: number,
  spread: number,
  alpha: number,
) {
  const out = r * Math.min(1, spread * 1.1),
    soil = { color: SOIL, alpha: 0.8 * alpha },
    turf = laidOver(
      { color: mixColour(TURF, SOIL, 0.42), alpha: 0.92 * alpha },
      soil,
    );
  // The soil by itself only where it shows, and a little way in.
  soilRim.begin();
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * TAU,
      p = onRing(at.x, at.y, out, a),
      q = onRing(at.x, at.y, out * 0.963, a);
    soilRim.add(p.x, p.y, q.x, q.y);
  }
  soilRim.fill(g.fillStyle(soil.color, soil.alpha));
  g.fillStyle(turf.color, turf.alpha).fillEllipse(
    at.x,
    at.y,
    out * 1.93,
    out * 1.93 * SQ,
    64,
  );
  for (let i = 0; i < 10; i++) {
    const p = onRing(at.x, at.y, out * (0.2 + 0.6 * hash(i * 7)), i * 2.4),
      w = r * (0.2 + 0.2 * hash(i + 4)) * spread;
    g.fillStyle(
      i % 3 ? TURF : mixColour(SOIL, TURF, 0.35),
      0.45 * alpha,
    ).fillEllipse(p.x, p.y, w * 2, w * 1.1, 20);
  }
}
