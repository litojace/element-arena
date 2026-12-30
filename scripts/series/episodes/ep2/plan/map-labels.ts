/** Labels on a map that keep clear of each other: each goes to the first free
 *  place near its spot. In the map's units. */
const SIZE = 0.14,
  LETTER = 0.085,
  /** Under its spot, over it, and so on outward. */
  PLACES = [0.27, -0.17, 0.42, -0.32, 0.57, -0.47, 0.72, -0.62, 0.87];

interface Taken {
  x: number;
  y: number;
  half: number;
}
export function createLabels() {
  const taken: Taken[] = [];
  const free = (it: Taken) =>
    taken.every(
      (other) =>
        Math.abs(other.y - it.y) >= SIZE ||
        Math.abs(other.x - it.x) >= other.half + it.half,
    );
  return {
    /** `off` is how far a thing's edge is from its middle. */
    at(x: number, y: number, words: string, color: string, off = 0) {
      const half = (words.length * LETTER) / 2 + 0.03,
        spots = PLACES.map((by) => ({
          ...{ x, half },
          y: y + by + Math.sign(by) * off,
        })),
        spot = spots.find(free) ?? spots[0];
      taken.push(spot);
      return `<text x="${x.toFixed(2)}" y="${spot.y.toFixed(2)}" font-size="${SIZE}" text-anchor="middle" fill="${color}" font-weight="700" stroke="#fff" stroke-width=".04" paint-order="stroke">${words}</text>`;
    },
  };
}
export type Labels = ReturnType<typeof createLabels>;
