/**
 * The Sun Atrium's front and the round court before it, by plain daylight:
 * what its evening (atrium-front.ts) and its night (atrium-night.ts) light
 * each their own way.
 */
import { castShade, clamp01, css, mix, trace, type Ctx } from "./brush";
import { ATRIUM, atriumFront } from "./promenade-ends";
import { marbleFloor } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { cypress, hedgeFill, pottedPalm } from "./promenade-planting";
import { crystalStatue, lampPost } from "./promenade-props";
import { scaleAt, see, stand, viewFrom } from "./promenade-view";

export const V = viewFrom(1800, {
  haze: mix(PROM.duskMid, PROM.duskLow, 0.4),
  half: 9000,
  glare: false,
});
/** The Atrium's foot in the frame, and its size there. */
export const FRONT = { y: 606, k: 0.95 } as const;
/** The court, in ground units: how far off the steps are, and its edge. */
const COURT = { steps: 1310, edge: 4200, runway: 420 } as const;

export const LAMPS: readonly (readonly [number, number])[] = [
  [-900, 1120],
  [900, 1120],
];
const PALMS: readonly (readonly [number, number, number])[] = [
  [-640, 1290, 420],
  [640, 1290, 420],
];
const STATUES: readonly (readonly [number, number])[] = [
  [-1290, 1240],
  [1290, 1240],
];
/** Cypresses behind the hedge: across, away, tall. */
const TREES: readonly (readonly [number, number, number])[] = [
  [-1960, 1720, 560],
  [-1690, 1760, 470],
  [-1420, 1800, 520],
  [1420, 1800, 520],
  [1690, 1760, 470],
  [1960, 1720, 560],
];

/** Low clipped hedge along the court's far side, open at the steps. */
function hedges(c: Ctx) {
  for (const side of [-1, 1]) {
    for (const [near, far] of [
      [560, 1900],
      [1900, 3300],
    ] as const) {
      const from = side * near,
        to = side * far,
        d = 1560;
      const [x0, y0] = see(V, from, 0, d),
        [x1] = see(V, to, 0, d);
      const top = y0 - 118 * scaleAt(d);
      hedgeFill(c, 1, (col) => col, {
        pts: [
          [x0, y0],
          [x0, top],
          [x1, top],
          [x1, y0],
        ],
        side: -side,
        seed: 95 + side + near,
        leaf: 9,
      });
    }
  }
}

/** The soft shade each thing stands in: the light is all round, and low. */
function shades(c: Ctx) {
  castShade(
    c,
    (g) => {
      const under = (x: number, d: number, r: number) => {
        const s = scaleAt(d),
          [px, py] = see(V, x, 0, d);
        g.beginPath();
        g.ellipse(px, py + 3, r * s, r * s * 0.17, 0, 0, Math.PI * 2);
        g.fill();
      };
      for (const [x, d] of LAMPS) under(x, d, 62);
      for (const [x, d] of PALMS) under(x, d, 84);
      for (const [x, d] of STATUES) under(x, d, 120);
      const wide = (ATRIUM.w / 2 + 40) * FRONT.k;
      g.fillRect(1800 - wide, FRONT.y + 56, wide * 2, 14);
    },
    8,
  );
}

/** The hall's own light, where its doors stand a little open. */
export function doorGap(c: Ctx) {
  const [x, y] = [1800, FRONT.y];
  const gap = 21 * FRONT.k,
    head = y - ATRIUM.door.h * FRONT.k - 6;
  trace(c, [
    [x - gap, y + 7],
    [x - gap, head],
    [x + gap, head],
    [x + gap, y + 7],
  ]);
  c.fillStyle = css([255, 226, 160]);
  c.fill();
}

/** The court before the Atrium by plain daylight, its lamps lit or not. */
export function court(c: Ctx, { on }: { on: boolean }) {
  const things: { d: number; draw(): void }[] = [];
  const put = (d: number, draw: () => void) => things.push({ d, draw });
  marbleFloor(c, V, {
    runway: COURT.runway,
    slab: 210,
    edge: COURT.edge,
    from: V.horizon + 234 * scaleAt(1560),
    shine: (x, d) =>
      0.24 *
      clamp01(1 - Math.abs(x) / 520) *
      clamp01(1 - (COURT.steps - d) / 700),
  });
  TREES.forEach(([x, d, h], i) =>
    put(d, () =>
      stand(c, V, x, d, (s, haze) =>
        cypress(c, s, haze, {
          h,
          side: -Math.sign(x),
          tan: false,
          seed: 101 + i,
        }),
      ),
    ),
  );
  put(1560, () => hedges(c));
  put(COURT.steps + 60, () =>
    atriumFront(c, 1800, FRONT.y, FRONT.k, (col) => col),
  );
  put(COURT.steps + 50, () => shades(c));
  STATUES.forEach(([x, d], i) =>
    put(d, () =>
      stand(c, V, x, d, (s, haze) =>
        crystalStatue(c, s, haze, {
          side: -Math.sign(x),
          seed: 111 + i,
          tint: 2 + i,
        }),
      ),
    ),
  );
  PALMS.forEach(([x, d, h], i) =>
    put(d, () =>
      stand(c, V, x, d, (s, haze) =>
        pottedPalm(c, s, haze, {
          h,
          side: -Math.sign(x),
          tan: false,
          seed: 121 + i,
        }),
      ),
    ),
  );
  LAMPS.forEach(([x, d], i) =>
    put(d, () =>
      stand(c, V, x, d, (s, haze) =>
        lampPost(c, s, haze, { side: -Math.sign(x), on, seed: 131 + i }),
      ),
    ),
  );
  things.sort((a, b) => b.d - a.d).forEach(({ draw }) => draw());
}
