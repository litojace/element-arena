import type { CharacterId } from "@arena/shared";
import { flat, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/**
 * A western hat in felt: a tall crown creased along its top, and a brim rolled
 * up at both sides that dips in front and behind. Its foot is as wide as the
 * champion's own head there, in every view.
 */
export interface WesternHat {
  head: CharacterId;
  felt: Fabric;
  /** The height where it sits, how far its brim reaches, how tall it stands. */
  y: number;
  brim: number;
  crown: number;
  band: { cloth: Fabric; wide: number };
  /** Worn on the band and the crown, before the rolled brim. */
  worn?: (k: Kit, on: Drape, dir: RedesignView) => string;
}
const n = (v: number) => +v.toFixed(1);

/** The crown: down its left side, up over the crease, and round its foot. */
const crownShape = (m: number, half: number, y: number, top: number) => {
  const x = (share: number) => n(m + half * share);
  return `M${x(-1)} ${y}C${x(-0.98)} ${n(y - 12)} ${x(-0.86)} ${n(top + 10)} ${x(-0.74)} ${n(top + 4)}Q${x(-0.62)} ${n(top - 1.4)} ${x(-0.36)} ${n(top)}Q${x(-0.14)} ${n(top + 1)} ${m} ${n(top + 4)}Q${x(0.14)} ${n(top + 1)} ${x(0.36)} ${n(top)}Q${x(0.62)} ${n(top - 1.4)} ${x(0.74)} ${n(top + 4)}C${x(0.86)} ${n(top + 10)} ${x(0.98)} ${n(y - 12)} ${x(1)} ${y}Q${m} ${n(y + 11)} ${x(-1)} ${y}Z`;
};
/** Seen from in front or behind: both sides rolled up, the near lip dipping. */
const openBrim = (m: number, half: number, y: number, brim: number) => {
  const reach = half + brim,
    up = n(y - brim * 0.6),
    lip = n(y + 9.6);
  return {
    shape: `M${n(m - reach)} ${up}C${n(m - reach + 5)} ${n(y + 5)} ${n(m - half * 0.62)} ${lip} ${m} ${lip}C${n(m + half * 0.62)} ${lip} ${n(m + reach - 5)} ${n(y + 5)} ${n(m + reach)} ${up}C${n(m + reach - 9)} ${n(y - 5)} ${n(m + half * 0.7)} ${n(y - 6)} ${m} ${n(y - 6)}C${n(m - half * 0.7)} ${n(y - 6)} ${n(m - reach + 9)} ${n(y - 5)} ${n(m - reach)} ${up}Z`,
    lip: `M${n(m - reach)} ${up}C${n(m - reach + 5)} ${n(y + 5)} ${n(m - half * 0.62)} ${lip} ${m} ${lip}C${n(m + half * 0.62)} ${lip} ${n(m + reach - 5)} ${n(y + 5)} ${n(m + reach)} ${up}`,
  };
};
/** In profile: the near side rolled up over the band's foot. */
const rolledBrim = (a: number, b: number, y: number, brim: number) => {
  const m = n((a + b) / 2),
    front = n(a - brim),
    back = n(b + brim * 0.86);
  return {
    shape: `M${front} ${n(y + 6)}C${n(a - brim * 0.2)} ${n(y + 1)} ${n(a + 8)} ${n(y - 5)} ${m} ${n(y - 5)}C${n(b - 8)} ${n(y - 5)} ${n(b + brim * 0.2)} ${n(y)} ${back} ${n(y + 4)}C${n(b)} ${n(y + 9)} ${n(m + 16)} ${n(y + 8)} ${m} ${n(y + 8)}C${n(m - 16)} ${n(y + 8)} ${n(a - 2)} ${n(y + 11)} ${front} ${n(y + 6)}Z`,
    lip: `M${front} ${n(y + 6)}C${n(a - brim * 0.2)} ${n(y + 1)} ${n(a + 8)} ${n(y - 5)} ${m} ${n(y - 5)}C${n(b - 8)} ${n(y - 5)} ${n(b + brim * 0.2)} ${n(y)} ${back} ${n(y + 4)}`,
  };
};
export const westernHat = (k: Kit, dir: RedesignView, hat: WesternHat) => {
  const { head, felt, y, brim, crown, band } = hat;
  const [a, b] = sides(head, dir, y) as [number, number],
    m = n((a + b) / 2),
    half = (b - a) / 2 + 0.6,
    top = y - crown,
    side = dir === "left";
  const on = drape([
    [top + 4, m - half * 0.74, m + half * 0.74, 2],
    [y - crown * 0.4, m - half * 0.92, m + half * 0.92, 4],
    [y, m - half, m + half, 5.5],
  ]);
  const bandAt = y - band.wide / 2 - (side ? 4.6 : 1);
  const crease = side ? m - half * 0.34 : m;
  const body = k.form(
    crownShape(m, half, y, top),
    clothFill(k, "crown", felt, [m - half, top, m + half, y]),
    // The hollow of the crease, and the two dents beside it.
    flat(
      `M${n(crease - 6)} ${n(top - 3)}Q${n(crease - 2)} ${n(top + 10)} ${n(crease)} ${n(top + 15)}Q${n(crease + 2)} ${n(top + 10)} ${n(crease + 6)} ${n(top - 3)}Z`,
      felt.deep,
      0.38,
    ) +
      line(
        `M${n(m - half * 0.62)} ${n(top + 6)}Q${n(m - half * 0.6)} ${n(top + 12)} ${n(m - half * 0.72)} ${n(top + 17)}`,
        felt.light,
        2,
        0.7,
      ) +
      line(on.level(bandAt), band.cloth.deep, band.wide + 2) +
      line(on.level(bandAt), band.cloth.base, band.wide) +
      line(on.level(bandAt - band.wide * 0.3), band.cloth.light, 0.9, 0.8),
  );
  const worn = hat.worn?.(k, on, dir) ?? "";
  const { shape, lip } = side
    ? rolledBrim(a, b, y, brim)
    : openBrim(m, half, y, brim);
  const brimDrawn = k.form(
    shape,
    k.linear(
      "brim",
      [0, y - 7, 0, y + 9],
      side
        ? [
            [0, felt.light],
            [0.4, felt.base],
            [1, felt.deep],
          ]
        : [
            [0, felt.deep],
            [0.5, felt.base],
            [1, felt.light],
          ],
    ),
    line(lip, felt.light, 4, 0.75),
  );
  return `<g data-hat="worn">${
    side
      ? body + worn + brimDrawn
      : // The brim's thickness under its near lip, then the crown on it.
        path(shape, felt.deep, ' transform="translate(0 1.6)"') +
        brimDrawn +
        body +
        worn
  }</g>`;
};
