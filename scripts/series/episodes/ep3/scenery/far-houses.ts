/** The city's further rows of houses along the bottom of a picture that looks up:
 *  the roof's own (roof/city.ts), each with its windows' light apart. */
import { FRAME } from "../../../engine/camera";
import { paintRow, ROW_FOOT, ROW_TOP, ROWS } from "../roof/city";

/** The nearest of them in the picture, and where the ground of each is, in the
 *  picture's pixels: under its edge. */
const FIRST = 2,
  GROUNDS = [2130, 2070, 1990] as const;
/** Dark before the morning, so that nobody takes them for lit. */
const BY_NIGHT = 0.34;

export interface HousesLight {
  /** 0 night, 1 pale morning. */
  dawn: number;
  /** Their windows, row by row, the nearest first. */
  rows: readonly number[];
}
export function paintFarHouses() {
  const rows = ROWS.slice(FIRST).map((plan, i) => {
    const art = paintRow(plan, 501 + i),
      // A row's painting goes from its top to its foot, in units.
      perUnit = art.houses.height / (ROW_TOP - ROW_FOOT);
    return { art, top: GROUNDS[i] - ROW_TOP * perUnit };
  });
  return (c: CanvasRenderingContext2D, { dawn, rows: lit }: HousesLight) => {
    for (const i of [...rows.keys()].reverse()) {
      const { art, top } = rows[i],
        { width, height } = art.houses,
        left = (FRAME.width - width) / 2,
        // (Each of a row's three paintings has its own fineness.)
        lay = (it: HTMLCanvasElement) =>
          c.drawImage(it, left, top, width, height);
      c.save();
      c.filter = `brightness(${BY_NIGHT + (1 - BY_NIGHT) * dawn})`;
      lay(art.houses);
      c.filter = "none";
      c.globalAlpha = dawn;
      lay(art.morning);
      c.globalAlpha = lit[i];
      lay(art.windows);
      c.restore();
    }
  };
}
