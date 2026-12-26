/**
 * Where an ultimate's name goes when it is cast: over its caster's name
 * plate, or the nearest place where it covers no score, health bar or name, nor a
 * fighter where there is room.
 * Pure, in CSS px from the battle box's corner; boxes come from what the
 * last frame drew, never from the page's layout.
 */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface SpotScene {
  /** The caster's plate (its middle across), and its feet. */
  plate: Box;
  feet: number;
  /** The name's whole size. */
  width: number;
  height: number;
  view: { width: number; height: number };
  /** The score, a raid's bars: nothing may ever cover these. */
  hud: readonly Box[];
  /** The touch buttons, which are drawn over the name. */
  controls: readonly Box[];
  /** The other fighters' plates. */
  plates: readonly Box[];
  /** The other names on show. */
  names: readonly Box[];
  /** The caster's body, and the other fighters': covered only for want of
   * room. */
  body: Box;
  bodies: readonly Box[];
}

/** Room left between the name and what is beside it. */
export const SPOT_GAP = 3;
/** And beside a plate, whose name an ornament would run into. */
const BESIDE_GAP = 8;

export const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

export const boxAt = (
  x: number,
  y: number,
  width: number,
  height: number,
): Box => ({
  left: x - width / 2,
  right: x + width / 2,
  top: y - height / 2,
  bottom: y + height / 2,
});

/** How far apart two boxes are (0 when they touch). */
const gap = (a: Box, b: Box) =>
  Math.hypot(
    Math.max(0, a.left - b.right, b.left - a.right),
    Math.max(0, a.top - b.bottom, b.top - a.bottom),
  );

const sum = (box: Box, others: readonly Box[]) =>
  others.reduce((total, other) => total + overlap(box, other), 0);

/** The name's middle. */
export function nameSpot(s: SpotScene): { x: number; y: number } {
  const inView = (x: number) =>
    s.view.width <= s.width
      ? s.view.width / 2
      : Math.min(Math.max(x, s.width / 2), s.view.width - s.width / 2);
  const middle = (s.plate.left + s.plate.right) / 2,
    half = s.height / 2 + SPOT_GAP,
    above = s.plate.top - half,
    beside = (s.plate.top + s.plate.bottom) / 2,
    aside = (s.plate.right - s.plate.left + s.width) / 2 + BESIDE_GAP;
  // Nearest first: a tie keeps the earlier one. Over the plate, slid along
  // it, over a plate that is in the way, under the feet and slid along them,
  // beside the plate.
  const spots: { x: number; y: number }[] = [
    { x: middle, y: above },
    ...[-0.3, 0.3, -0.55, 0.55].map((by) => ({
      x: middle + by * s.width,
      y: above,
    })),
    ...[...s.plates, ...s.names]
      .filter((p) => p.top < s.plate.top)
      .map((p) => ({ x: middle, y: Math.min(above, p.top - half) })),
    ...[0, -0.3, 0.3, -0.55, 0.55].map((by) => ({
      x: middle + by * s.width,
      y: s.feet + half,
    })),
    { x: middle - aside, y: beside },
    { x: middle + aside, y: beside },
  ].map((spot) => ({ x: inView(spot.x), y: spot.y }));
  const cost = (spot: { x: number; y: number }) => {
    const box = boxAt(spot.x, spot.y, s.width, s.height);
    const outside =
      s.width *
      (Math.max(0, -box.top) + Math.max(0, box.bottom - s.view.height));
    const far = Math.hypot(spot.x - middle, spot.y - above);
    // Whose it is shows by whom it stands next to: nobody else is nearer.
    const own = Math.min(gap(box, s.plate), gap(box, s.body));
    const other = Math.min(
      ...[...s.plates, ...s.bodies].map((b) => gap(box, b)),
    );
    return (
      6 * (sum(box, s.hud) + outside) +
      3 * (sum(box, s.plates) + overlap(box, s.plate) + sum(box, s.controls)) +
      2 * sum(box, s.names) +
      sum(box, s.bodies) +
      overlap(box, s.body) +
      s.width * Math.max(0, own - other) +
      // Near its caster is worth a little of a fighter covered.
      8 * far
    );
  };
  return spots.reduce((best, spot) => (cost(spot) < cost(best) ? spot : best));
}
