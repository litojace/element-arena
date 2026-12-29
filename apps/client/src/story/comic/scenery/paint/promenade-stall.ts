/**
 * The West Arch's free sunglasses: the stall that leans on its column, and
 * its counter seen close. "Free, help yourself."
 */
import { PROMENADE_BOXES } from "../promenade-places";
import {
  castShade,
  css,
  fbm,
  grain,
  hash01,
  mix,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { sunRelief } from "./brass";
import { ionicColumn } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { TAU } from "./promenade-props";
import { inkAt } from "./promenade-view";
import {
  basket,
  basketShade,
  pairShade,
  standingPair,
  sunglasses,
} from "./sunglasses";

type Haze = (col: RGB) => RGB;
const plain: Haze = (col) => col;

/** Planed boards inside `pts`, their grain along x or y. */
export function boards(
  c: Ctx,
  s: number,
  o: {
    pts: readonly (readonly [number, number])[];
    wide: number;
    upright?: boolean;
    col?: RGB;
    seed: number;
    haze?: Haze;
  },
) {
  const { pts, wide, upright = false, col: base = PROM.wood, seed } = o;
  const haze = o.haze ?? plain;
  const xs = pts.map(([x]) => x),
    ys = pts.map(([, y]) => y);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys),
    w = Math.max(...xs) - x0,
    h = Math.max(...ys) - y0;
  trace(c, pts);
  grain(c, { x: x0, y: y0, w, h }, Math.max(0.8, 1.2 / s), (x, y) => {
    const a = upright ? y : x,
      b = upright ? x : y;
    const n = Math.floor(b / wide),
      f = b / wide - n;
    let col = tone(base, (hash01(n, seed) - 0.5) * 0.26);
    const wave = b + (fbm(a / 120, b / 16, seed + n, 3) - 0.5) * 26;
    const ring = Math.sin(wave * 0.85) * 0.5 + 0.5;
    col = tone(col, -0.16 * ring * ring);
    col = tone(col, (valueNoise(a / 22, b / 1.6, seed) - 0.5) * 0.18);
    if (f < 0.05) col = mix(col, PROM.woodDeep, 0.75);
    else if (f < 0.12) col = tone(col, 0.18);
    return [...haze(col), 255];
  });
  trace(c, pts);
  inkAt(c, s, 2.2);
}

export function archAndStall(c: Ctx) {
  c.save();
  c.translate(-PROMENADE_BOXES.arch.x, -PROMENADE_BOXES.arch.y);
  const s = 2.05;
  c.save();
  c.translate(520, 1010);
  c.scale(s, s);
  ionicColumn(c, s, plain, { h: 900, r: 60, side: 1, seed: 8 });
  c.restore();
  c.save();
  c.translate(850, 905);
  c.scale(1.18, 1.18);
  stall(c, 1.18);
  c.restore();
  c.restore();
}

/** The stall at the context's origin: counter, rack, striped awning. */
export function stall(c: Ctx, s: number) {
  const w = 380,
    top = 168,
    tall = 430;
  // Its back rack: a felt board hung with pairs.
  boards(c, s, {
    pts: [
      [-w / 2 + 10, -top],
      [w / 2 - 10, -top],
      [w / 2 - 10, -tall],
      [-w / 2 + 10, -tall],
    ],
    wide: 34,
    upright: true,
    col: tone(PROM.wood, -0.12),
    seed: 3,
  });
  trace(c, [
    [-w / 2 + 34, -top - 14],
    [w / 2 - 34, -top - 14],
    [w / 2 - 34, -tall + 46],
    [-w / 2 + 34, -tall + 46],
  ]);
  c.fillStyle = css(mix(PROM.curtains[2], PROM.hedgeDeep, 0.35));
  c.fill();
  inkAt(c, s, 1.8);
  castShade(
    c,
    (g) => {
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < 4; i++) {
          g.beginPath();
          g.ellipse(
            -108 + i * 74 + 5,
            -tall + 92 + row * 62 + 9,
            27,
            11,
            0,
            0,
            TAU,
          );
          g.fill();
        }
    },
    5,
  );
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 4; i++)
      sunglasses(c, s, {
        x: -110 + i * 74,
        y: -tall + 88 + row * 62,
        w: 58,
        turn: (hash01(i, row + 2) - 0.5) * 0.14,
        kind: i + row * 3,
      });
  // The awning's stripes, scalloped, over the front.
  const lip = -tall + 58,
    peak = -tall - 52,
    n = 9;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const x0 = -w / 2 - 26 + (w + 52) * a,
      x1 = -w / 2 - 26 + (w + 52) * b,
      t0 = -w / 2 + 14 + (w - 28) * a,
      t1 = -w / 2 + 14 + (w - 28) * b;
    c.beginPath();
    c.moveTo(t0, peak);
    c.lineTo(t1, peak);
    c.lineTo(x1, lip);
    c.arc((x0 + x1) / 2, lip, (x1 - x0) / 2, 0, Math.PI);
    c.closePath();
    const g = c.createLinearGradient(0, peak, 0, lip + 20);
    const col = i % 2 ? PROM.marbleLit : PROM.curtains[0];
    g.addColorStop(0, css(tone(col, 0.22)));
    g.addColorStop(1, css(tone(col, -0.14)));
    c.fillStyle = g;
    c.fill();
    inkAt(c, s, 2);
  }
  sunRelief(c, s, plain, { x: 0, y: peak + 3, r: 50 });
  // The counter: a thick top, a boarded front, a heap in a basket.
  boards(c, s, {
    pts: [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, -top + 20],
      [-w / 2, -top + 20],
    ],
    wide: 42,
    upright: true,
    seed: 5,
  });
  castShade(c, (g) => g.fillRect(-w / 2, -top + 24, w, 16), 7);
  boards(c, s, {
    pts: [
      [-w / 2 - 14, -top + 14],
      [w / 2 + 14, -top + 14],
      [w / 2 + 4, -top - 4],
      [-w / 2 - 4, -top - 4],
    ],
    wide: 9,
    col: tone(PROM.wood, 0.34),
    seed: 6,
  });
  counterLip(c, s, { x: -w / 2 - 16, y: -top + 13, w: w + 32, h: 13 });
  const pairs = [
    { x: -122, foot: -top + 7, w: 62, kind: 1, turn: 0 },
    { x: -48, foot: -top + 7, w: 62, kind: 4, turn: 0 },
  ];
  for (const p of pairs) pairShade(c, p);
  basketShade(c, 92, -top + 8, 118);
  for (const p of pairs) standingPair(c, s, p);
  basket(c, s, 92, -top + 8, 118);
}

/**
 * The stall's counter, close: a thick top seen a little from above, its
 * rounded lip, the boarded front in the lip's shade. The light comes from
 * the far doors, so what stands on it throws its shade toward us.
 */
export function counterTop(c: Ctx) {
  const { w } = PROMENADE_BOXES.counter;
  // The shelf lies along the box's foot, the basket's heap over it.
  const rise = 90,
    h = PROMENADE_BOXES.counter.h - rise;
  const lip = { y: 118, h: 26 };
  c.save();
  c.translate(0, rise);
  boards(c, 1.6, {
    pts: [
      [2, lip.y + lip.h],
      [w - 2, lip.y + lip.h],
      [w - 2, h],
      [2, h],
    ],
    wide: 92,
    upright: true,
    col: tone(PROM.wood, -0.16),
    seed: 10,
  });
  const under = c.createLinearGradient(0, lip.y + lip.h, 0, h);
  under.addColorStop(0, "rgba(44,24,14,0.62)");
  under.addColorStop(1, "rgba(44,24,14,0.08)");
  c.fillStyle = under;
  c.fillRect(2, lip.y + lip.h, w - 4, h - lip.y - lip.h);
  boards(c, 1.6, {
    pts: [
      [26, 46],
      [w - 26, 46],
      [w - 2, lip.y + 2],
      [2, lip.y + 2],
    ],
    wide: 24,
    col: tone(PROM.wood, 0.24),
    seed: 9,
  });
  // The far edge catches the doors' light.
  const sheen = c.createLinearGradient(0, 46, 0, lip.y);
  sheen.addColorStop(0, css(PROM.goldLit, 0.6));
  sheen.addColorStop(0.5, css(PROM.goldLit, 0.12));
  sheen.addColorStop(1, css(PROM.goldLit, 0));
  trace(c, [
    [26, 46],
    [w - 26, 46],
    [w - 2, lip.y],
    [2, lip.y],
  ]);
  c.fillStyle = sheen;
  c.fill();
  counterLip(c, 1.6, { x: 0, w, ...lip });
  const pairs = Array.from({ length: 7 }, (_, i) => i)
    .filter((i) => i !== 5)
    .map((i) => ({
      x: 186 + i * 212,
      foot: 104 - (i % 2) * 14,
      w: 146,
      kind: i,
      turn: (hash01(i, 6) - 0.5) * 0.12,
    }));
  pairs.forEach((p) => pairShade(c, p));
  basketShade(c, 1250, 112, 190);
  for (const p of pairs) standingPair(c, 1.6, p);
  basket(c, 1.6, 1250, 112, 190);
  c.restore();
}
/** The counter's front edge, rounded: a lit roll over a dark underside. */
function counterLip(
  c: Ctx,
  s: number,
  { x, y, w, h }: { x: number; y: number; w: number; h: number },
) {
  c.save();
  // The board's own middle: no joint shows in the lip.
  c.translate(x, y - 100);
  boards(c, s, {
    pts: [
      [0, 100],
      [w, 100],
      [w, 100 + h],
      [0, 100 + h],
    ],
    wide: 400,
    col: tone(PROM.wood, 0.1),
    seed: 12,
  });
  c.restore();
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, css(PROM.goldLit, 0.75));
  g.addColorStop(0.3, css(PROM.goldLit, 0.1));
  g.addColorStop(0.62, "rgba(60,32,18,0.12)");
  g.addColorStop(1, "rgba(60,32,18,0.6)");
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}
