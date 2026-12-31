/**
 * The steps up to a raised deck a trail ends on (the Sky Terrace, the
 * Conductor Ring). The road comes from the west; a flight climbing east with
 * it would show the player its treads edge to edge, like planks in a row or
 * a road barrier. So the deck's west corner is cut back, and the steps in
 * the cut face the player, up to a landing level with the deck.
 */

export interface CornerSteps {
  /** The landing's west edge, and where the whole deck starts. */
  x: number;
  deckX: number;
  /** The landing's near edge, and the ground at the lowest step's foot. */
  landing: number;
  foot: number;
  /** How high the deck stands over the ground, over how many rises. */
  high: number;
  n: number;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Each step from the top down: its riser, and the tread before its foot
 * (none before the lowest, which stands on the ground). */
export function stepsOf(s: CornerSteps): { riser: Box; tread: Box | null }[] {
  const x = s.x,
    w = s.deckX - s.x;
  const rise = s.high / s.n;
  const tread = (s.foot - s.landing - s.high) / (s.n - 1);
  return Array.from({ length: s.n }, (_, i) => {
    const y = s.landing + i * (rise + tread);
    return {
      riser: { x, y, w, h: rise },
      tread: i === s.n - 1 ? null : { x, y: y + rise, w, h: tread },
    };
  });
}

/** The deck's top from `back` to `front`, the corner cut out of it. */
export const cutDeck = (
  s: CornerSteps,
  back: number,
  front: number,
  end: number,
): [number, number][] => [
  [s.x, back],
  [end, back],
  [end, front],
  [s.deckX, front],
  [s.deckX, s.landing],
  [s.x, s.landing],
];
