/** Snow thrown up where somebody goes into a bank, or comes out of it: lumps
 *  that fly in a bow and a cloud that thins. Near ones are large, few and fast,
 *  far ones small and slow. In cm, upright. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Place } from "../../ep2/kitchen/lens";
import { SPARED } from "../../ep3/cast/roof-actors";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { drawnAt } from "../lake/shore-things";

const AREA = { x: -170, y: -170, w: 340, h: 180 } as const,
  LUMPS = 74,
  /** In cm a second, each second. */
  FALLS = 520;
/** In seconds. */
export const PUFF_LASTS = 1.1;
interface Puff {
  /** Seconds since it went up. */
  since: number;
  /** Which way it is thrown: 1 to the right, -1 to the left, 0 straight up. */
  way?: number;
  strong?: number;
  layer?: number;
}
export const snowPuff =
  (at: Place, { since, way = 0, strong = 1, layer = 12 }: Puff): Thing =>
  (lens) => {
    if (since <= 0 || since >= PUFF_LASTS) return [];
    const art = drawnAt(AREA, 4, (c) => {
      const r = rng(63),
        gone = since / PUFF_LASTS;
      for (let i = 0; i < 16; i++) {
        const x = (r() - 0.5) * 70 + way * 46 * gone * r(),
          y = -8 - r() * 40 * strong * (1 - (1 - gone) ** 3),
          size = (16 + 26 * gone) * (0.6 + r() * 0.6),
          cloud = c.createRadialGradient(x, y, 0, x, y, size);
        cloud.addColorStop(
          0,
          `rgba(236,243,255,${0.5 * (1 - gone) * Math.min(1, since * 12)})`,
        );
        cloud.addColorStop(1, "rgba(220,232,252,0)");
        c.fillStyle = cloud;
        c.fillRect(x - size, y - size, size * 2, size * 2);
      }
      for (let i = 0; i < LUMPS; i++) {
        const near = i / LUMPS > 0.86,
          size = near ? 3.4 + r() * 2.6 : 0.7 + r() * 1.7,
          fast = (near ? 1.35 : 0.7 + 0.4 * r()) * strong,
          aside = (r() - 0.5 + 0.55 * way) * 210 * fast,
          up = (110 + r() * 170) * fast,
          x = (r() - 0.5) * 54 + aside * since,
          y = -6 - up * since + (FALLS / 2) * since ** 2;
        if (y > 2) continue;
        c.globalAlpha = Math.min(1, since * 14, (1 - gone) * 2.4);
        c.fillStyle = r() < 0.3 ? "#c9dcf6" : "#f8fbff";
        c.beginPath();
        c.ellipse(x, y, size, size * 0.82, r() * 3, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    });
    return [upright(lens, art, { at, layer, spared: SPARED })];
  };
