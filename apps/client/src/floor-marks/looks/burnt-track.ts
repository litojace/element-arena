import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { hash, type G } from "../../fx-kits";
import { StillDrawings } from "../../graphics-list/still-drawings";
import { drawnIn, type Slab } from "../paving";
import { softPatch } from "../shapes";
import type { Covered, TrackLook } from "../track";

/**
 * The floor a pillar of fire went over: stone broken into black slabs, matt as
 * soon as it has gone on. Only the thin cracks between them still cool.
 */
/** The ground between the slabs, and under a loose piece. */
const DEEP = 0x0b0706,
  /** The light from above on a raised edge. */
  LIT = 0x75604f,
  CHAR = 0x1c1411,
  /** Slabs burnt black, and some to gray ash. */
  FACES = [CHAR, CHAR, 0x2a1d17, 0x3a2f2a, 0x241a16],
  SOOT = 0x140c09,
  EMBER = 0xff7a22,
  DULL = 0x8a2c10;
/** A crack: dull red by the first, cold and black by the second (s). */
const COOLS = { dull: 0.35, cold: 1 };
const heatAt = (age: number) =>
  age < COOLS.dull
    ? mixColour(EMBER, DULL, smoothstep(0, COOLS.dull, age))
    : mixColour(DULL, DEEP, smoothstep(COOLS.dull, COOLS.cold, age));

/** Burnt through along the middle, only charred at the sides: there the
 * court's own floor shows through, and the track has no hard edge. */
const burntAt = ({ aside, heavy }: Covered) =>
  1 - (0.62 - 0.15 * heavy) * smoothstep(0.3, 0.82, aside);

/** How much of its size a slab keeps: where it was passed over, and at worst. */
const KEEPS = { light: 0.93, heavy: 0.82 };
/** In so many steps from one to the other, each a drawing of its own. */
const WORN = 3;
/** The share of the pieces broken off at the sides that lie loose there, and
 * the sizes they come in. */
const LOOSE = 0.3,
  SIZES = 4;

/** Every slab's drawings, by number: four tracks at once have room. */
const drawn = new StillDrawings<number>(1200);
/** What a slab's drawings are: its bed, then itself in each state. */
const BED = 0,
  HOT = 1,
  COLD = HOT + WORN + 1,
  PIECES = COLD + WORN + 1,
  KINDS = PIECES + SIZES + 1;
/** Soot lies under every name a slab has. */
const SOOTS = 4,
  sootName = (seed: number, r: number) =>
    -1 - (seed % SOOTS) - SOOTS * Math.round(r);

const drawBed = ({ corners }: Slab) => {
  return (g: G, a: number, color = DEEP) =>
    g.fillStyle(color, a).fillPoints(corners, true);
};
/** One slab of burnt stone: its lit edge, and its face. */
function drawStone(g: G, { corners, seed }: Slab, share: number, a: number) {
  g.fillStyle(mixColour(LIT, CHAR, 0.7 * hash(seed + 6)), a).fillPoints(
    drawnIn(corners, share, -0.8),
    true,
  );
  g.fillStyle(FACES[Math.floor(hash(seed + 4) * FACES.length)], a).fillPoints(
    drawnIn(corners, share - 0.05, 0.6),
    true,
  );
}
/** A piece that broke off at the side, on its own shadow. */
function putPiece(g: G, c: Covered, alpha: number) {
  const { slab, fits } = c;
  if (hash(slab.seed + 9) > LOOSE) return;
  const size = Math.round(fits * SIZES),
    share = (0.75 * size) / SIZES;
  drawn.put(g, slab.key * KINDS + PIECES + size, 0, 0, alpha, (g, a) => {
    g.fillStyle(DEEP, a).fillPoints(drawnIn(slab.corners, share, 1.8), true);
    drawStone(g, slab, share, a);
  });
}
function putSlab(g: G, c: Covered, alpha: number, plain: boolean) {
  const { slab, heavy, age } = c,
    worn = Math.round(heavy * WORN),
    share = KEEPS.light + ((KEEPS.heavy - KEEPS.light) * worn) / WORN,
    name = slab.key * KINDS;
  // Cold, it is one drawing with its bed.
  if (plain || age >= COOLS.cold) {
    drawn.put(g, name + COLD + worn, 0, 0, alpha, (g, a) => {
      drawBed(slab)(g, a);
      drawStone(g, slab, share, a);
    });
    return;
  }
  drawn.put(g, name + BED, 0, 0, alpha, drawBed(slab), { color: heatAt(age) });
  drawn.put(g, name + HOT + worn, 0, 0, alpha, (g, a) =>
    drawStone(g, slab, share, a),
  );
}

export const BROKEN_SLABS: TrackLook = (g, { slabs, steps, r, plain }) => {
  // Soot blown out from under it ties the slabs to the court's floor.
  if (!plain)
    for (const { x, y, seed, alpha } of steps)
      drawn.put(g, sootName(seed, r), x, y, alpha, (g, a) =>
        softPatch(g, r, (seed % SOOTS) * 17 + 3, SOOT, 0.34, a),
      );
  for (const c of slabs)
    if (c.fits < 1) putPiece(g, c, c.alpha * burntAt(c));
    else putSlab(g, c, c.alpha * burntAt(c), plain);
};
