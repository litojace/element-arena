// The billows on the front of the Dream Tide, as they are painted
// (scripts/boss-skills/paint/tide-billows.ts) and laid (tide-sheet.ts): domes
// on a flat foot, a picture for each length and each side of the court.

/** How long each picture's billow is (px): one is stretched to the next. */
export const LENGTHS = [52, 86, 140, 220] as const;
/** How high it stands, of its length. */
export const HIGH = 0.32;
/** The way each side's billows face, clockwise from the top of the court. */
export const FACES = [
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 0, y: -1 },
  { x: 1, y: 0 },
] as const;
/** How far a picture that stands upright turns to face (x, y). */
export const turnTo = (x: number, y: number) => Math.atan2(x, -y);
/** The picture for a billow so long, facing (x, y). */
export function billowPicture(long: number, x: number, y: number) {
  const off = (length: number) => Math.abs(Math.log(long / length)),
    size = LENGTHS.reduce(
      (best, length, i) => (off(length) < off(LENGTHS[best]) ? i : best),
      0,
    ),
    facing = FACES.reduce(
      (best, f, i) =>
        f.x * x + f.y * y > FACES[best].x * x + FACES[best].y * y ? i : best,
      0,
    );
  return {
    name: `billow${size}-${facing}`,
    length: LENGTHS[size],
    // The light is painted in: at a corner it leans a little from its side.
    turn: turnTo(x, y),
  };
}
