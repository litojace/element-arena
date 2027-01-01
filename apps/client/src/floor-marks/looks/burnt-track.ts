import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { hash, type G } from "../../fx-kits";
import { fillBetween } from "../../graphics-list/band-shape";
import { StillDrawings } from "../../graphics-list/still-drawings";
import { drawnIn, type Slab } from "../paving";
import type { Pt } from "../../ultimate-fx/solids";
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
/** At the sides only part of a slab was covered. A large part lies there as
 * the track's broken edge; of the small ones, this share as loose pieces. */
const LARGE = 0.55,
  LOOSE = 0.3,
  /** The sizes they come in. */
  SIZES = 8;

/** Every slab's drawings, by number: four tracks at once have room. */
const drawn = new StillDrawings<number>(1200);
/** What a slab's drawings are: its bed and itself while hot, then both. */
const BED = 0,
  HOT = BED + WORN + 1,
  COLD = HOT + WORN + 1,
  PIECES = COLD + WORN + 1,
  KINDS = PIECES + SIZES + 1;

/**
 * What lies between two outlines of a slab, and not under the inner one: a
 * phone pays for every pixel it paints, and a long track is a screen's worth
 * of them.
 */
function ring(g: G, outer: readonly Pt[], inner: readonly Pt[]) {
  fillBetween(g, [...outer, outer[0]], [...inner, inner[0]]);
}
/** A slab's face, its lit edge round it, and its bed round that. */
const faceOf = ({ corners }: Slab, share: number) =>
    drawnIn(corners, share - 0.05, 0.6),
  litOf = ({ corners }: Slab, share: number) => drawnIn(corners, share, -0.8);
function drawBed(g: G, slab: Slab, share: number, a: number, color = DEEP) {
  g.fillStyle(color, a);
  ring(g, slab.corners, drawnIn(slab.corners, share - 0.03, -0.3));
}
function drawStone(g: G, slab: Slab, share: number, a: number) {
  const { corners, seed } = slab;
  g.fillStyle(mixColour(LIT, CHAR, 0.7 * hash(seed + 6)), a);
  ring(g, litOf(slab, share), drawnIn(corners, share - 0.08, 0.6));
  g.fillStyle(FACES[Math.floor(hash(seed + 4) * FACES.length)], a);
  g.fillPoints(faceOf(slab, share), true);
}
/** A piece that broke off at the side, on its own shadow. */
function putPiece(g: G, c: Covered, alpha: number) {
  const { slab, fits } = c;
  if (fits < LARGE && hash(slab.seed + 9) > LOOSE) return;
  const size = Math.round(fits * SIZES),
    share = (0.96 * size) / SIZES,
    name = slab.key * KINDS + PIECES + size;
  drawn.put(g, name, c.dx, c.dy, alpha, (g, a) => {
    g.fillStyle(DEEP, a);
    ring(g, drawnIn(slab.corners, share, 1.8), litOf(slab, share * 0.9));
    drawStone(g, slab, share, a);
  });
}
function putSlab(g: G, c: Covered, alpha: number, plain: boolean) {
  const { slab, heavy, age } = c,
    worn = Math.round(heavy * WORN),
    share = KEEPS.light + ((KEEPS.heavy - KEEPS.light) * worn) / WORN,
    name = slab.key * KINDS + worn;
  // Cold, it is one drawing with its bed.
  if (plain || age >= COOLS.cold) {
    drawn.put(g, name + COLD, 0, 0, alpha, (g, a) => {
      drawBed(g, slab, share, a);
      drawStone(g, slab, share, a);
    });
    return;
  }
  drawn.put(
    g,
    name + BED,
    ...([0, 0, alpha] as const),
    (g, a, color) => drawBed(g, slab, share, a, color),
    { color: heatAt(age) },
  );
  drawn.put(g, name + HOT, 0, 0, alpha, (g, a) => drawStone(g, slab, share, a));
}

export const BROKEN_SLABS: TrackLook = (g, { slabs, plain }) => {
  for (const c of slabs)
    if (c.hidden) continue;
    else if (c.fits < 1) putPiece(g, c, c.alpha * burntAt(c));
    else putSlab(g, c, c.alpha * burntAt(c), plain);
};
