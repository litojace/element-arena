import { mix } from "../fx-timing";
import {
  floorShade,
  glint,
  layerAt,
  line,
  nearness,
  passerSize,
  passing,
  shape,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { bead, corners } from "./round";
import { still, stillThing } from "./still-part";

/**
 * Mountain (Legendary, Cragmuff's raid): a tiny mountain range round the
 * fighter, high and snowy behind and low mossy hills in front, with small
 * clouds that drift by it.
 */
const ROCK = {
  ink: 0x3b2a26,
  dark: 0x7d5a4a,
  base: 0xa87c62,
  lit: 0xd3a982,
};
const MOSS = { dark: 0x5b8f3e, base: 0x86bd55, lit: 0xb7df7c };
const SNOW = { shade: 0xbfd4ee, lit: 0xffffff };
const AMBER = { ink: 0x8a4a10, base: 0xffb534, lit: 0xffe9a3 };
const CLOUD = { ink: 0x8fa6cc, base: 0xe4edfb, lit: 0xffffff };

/** A peak: where, how high, how wide to each side, and how far to the right
 *  its top leans. */
interface Peak {
  a: number;
  high: number;
  wide: number;
  lean: number;
}
const RANGE: Peak[] = (
  [
    [270, 34, 17, 0],
    [241, 26, 14, -2],
    [300, 29, 15, 2],
    [215, 30, 14, 1],
    [328, 25, 13, -2],
    [190, 19, 12, 2],
    [352, 20, 12, 0],
    [164, 12, 12, -1],
    [16, 11, 12, 2],
  ] as const
)
  .map(([deg, high, wide, lean]) => ({
    a: (deg / 180) * Math.PI,
    high,
    wide,
    lean,
  }))
  .sort((p, q) => nearness(p.a) - nearness(q.a));
const R = 51;

/** One peak: a lit face, a shaded one, and snow on the high ones. */
function peak(g: G, s: AuraStage, { a, high, wide, lean }: Peak) {
  const foot = spot(s, a, R),
    at = (x: number, up: number): Pt => ({ x: foot.x + x, y: foot.y - up }),
    top = at(lean, high),
    // Down its ridge, that bends on the way.
    bend = at(lean + wide * 0.2, high * 0.5),
    root = at(wide * 0.12, -2.5),
    left = at(-wide, 0),
    right = at(wide, 0);
  for (const side of [-1, 1])
    shape(
      g,
      [
        at(side * (wide + 1.7), -1.2),
        at(lean + side * 0.8, high + 2.2),
        at(lean - side * 0.8, high - 1),
        at(side * (wide - 1.5), -1.2),
      ],
      ROCK.ink,
    );
  shape(g, [left, top, bend], ROCK.lit);
  shape(g, [left, bend, root], ROCK.base);
  shape(g, [top, right, bend], ROCK.dark);
  shape(g, [bend, right, root], ROCK.dark);
  if (high < 18) return;
  // Snow, down to a jagged edge.
  const down = (to: Pt, k: number): Pt => ({
      x: mix(top.x, to.x, k),
      y: mix(top.y, to.y, k),
    }),
    tongue = down(bend, 0.78);
  for (const [side, color] of [
    [left, SNOW.lit],
    [right, SNOW.shade],
  ] as const) {
    const notch = down(mid(side, bend), 0.32);
    shape(g, [top, down(side, 0.42), notch], color);
    shape(g, [top, notch, tongue], color);
  }
}
const mid = (p: Pt, q: Pt): Pt => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });

/** The ground they stand on: moss, with a stony edge. */
const ground = still((g, s) => {
  floorShade(s, 60, 0.4);
  const n = corners(g, 28),
    ring = (r: number, wave: number, h: number) =>
      line((a) => spot(s, a, r + wave * Math.sin(8 * a + 1), h), 0, TAU, n);
  strip(g, ring(61, 1.4, -1.6), ring(56, 1, 0), ROCK.ink);
  strip(g, ring(59.6, 1.4, 0), ring(55, 1, 1.5), ROCK.dark);
  strip(g, ring(59, 1.4, 2), ring(42, -1.6, 0.5), MOSS.base);
  strip(g, ring(42.4, -1.6, 0.5), ring(40.6, -1.6, 0), ROCK.ink);
});
/** The low hills in front, mossy and round. */
const HILLS = [
  [138, 8.5, 12],
  [44, 8, 12],
  [112, 6.5, 11],
  [70, 6, 10.5],
] as const;
const range = still((g, s) => {
  for (const one of RANGE) peak(g, s, one);
});
const hills = still((g, s) => {
  for (const [deg, up, wide] of HILLS) {
    const high = up * mix(0.75, 1, passerSize(s)),
      p = spot(s, (deg / 180) * Math.PI, R + 1, 1),
      dome = (grow: number, color: number, dx = 0, from = Math.PI) =>
        shape(
          g,
          line(
            (b) => ({
              x: p.x + dx + Math.cos(b) * (wide + grow),
              y: p.y + Math.sin(b) * (high + grow) + (grow ? 1 : 0),
            }),
            from,
            TAU,
            corners(g, 7),
          ),
          color,
        );
    dome(1.4, ROCK.ink);
    dome(0, MOSS.base);
    // The light on its left, its shade on the right.
    bead(
      g,
      { x: p.x - wide * 0.3, y: p.y - high * 0.6 },
      wide * 0.42,
      MOSS.lit,
      {
        high: high * 0.24,
      },
    );
    shape(
      g,
      [
        { x: p.x + wide * 0.5, y: p.y },
        { x: p.x + wide * 0.62, y: p.y - high * 0.74 },
        { x: p.x + wide * 0.92, y: p.y - high * 0.34 },
        { x: p.x + wide, y: p.y },
      ],
      MOSS.dark,
    );
  }
});

/** Amber that grows in the clefts between the peaks. */
const CLEFTS = [229, 313, 180, 2].map((deg) => (deg / 180) * Math.PI);
const amber = still((g, s) => {
  for (const [i, a] of CLEFTS.entries()) {
    const foot = spot(s, a, R - 9);
    for (const [x, high, wide] of [
      [i % 2 ? 3.4 : -3.4, 7, 2.6],
      [0, 11, 3.4],
    ]) {
      const at = (dx: number, up: number): Pt => ({
        x: foot.x + x + dx,
        y: foot.y - up,
      });
      shape(
        g,
        [
          at(-wide - 1.1, 0),
          at(-wide - 1.1, high * 0.62),
          at(0, high + 1.6),
          at(wide + 1.1, high * 0.62),
          at(wide + 1.1, 0),
          at(0, -2),
        ],
        AMBER.ink,
      );
      shape(
        g,
        [at(-wide, 0.4), at(-wide, high * 0.6), at(0, high), at(0.3, -0.8)],
        AMBER.lit,
      );
      shape(
        g,
        [at(0.3, -0.8), at(0, high), at(wide, high * 0.6), at(wide, 0.4)],
        AMBER.base,
      );
    }
  }
});

/** A little cloud. */
const cloud = stillThing((g, { x, y }) => {
  const puffs = [
    [-7, 0, 5],
    [7, 0.4, 4.6],
    [0, -2.6, 6.8],
  ];
  for (const [dx, dy, r] of puffs)
    bead(g, { x: x + dx, y: y + dy }, r + 1, CLOUD.ink, {
      few: 8,
      high: r * 0.8 + 1,
    });
  for (const [dx, dy, r] of puffs)
    bead(g, { x: x + dx, y: y + dy }, r, CLOUD.base, { few: 8, high: r * 0.8 });
  bead(g, { x: x - 1.4, y: y - 4.4 }, 3.8, CLOUD.lit, { high: 2.2 });
});

export function drawMountain(s: AuraStage) {
  ground(s.back, s);
  range(s.back, s);
  amber(s.back, s);
  hills(s.back, s);
  const turn = turnAt(s);
  for (const i of [0, 1, 2]) {
    const a = turn + 0.5 + (i / 3) * TAU,
      up = mix(21, 9 * passerSize(s), (nearness(a) + 1) / 2);
    cloud(layerAt(s, a), s, spot(s, a, 56, up + swing(s, 4000, i / 3)));
  }
  if (s.lavish && !s.reduced)
    for (const [i, a] of CLEFTS.entries())
      glint(
        s.back,
        spot(s, a, R - 9, 8),
        7,
        passing(s.t / 5200 + i / 4, 0.12),
        AMBER.lit,
      );
}
