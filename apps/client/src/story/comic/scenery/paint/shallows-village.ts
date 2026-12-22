/**
 * Driftdock (docs/story/chapter-2.md, "The region"): a village on stilts,
 * its rowboats parked on the roofs by the last flood. Houses are built in
 * the frame's own perspective, so the ones on the right show the end that
 * faces us; each has its own faded paint, shingles, shutters, and a lamp
 * or a sign that hangs plumb (blank: a picture has no words).
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { SHALLOWS } from "./shallows-palette";
import { lapping } from "./shallows-tide";
import { contact, flat } from "./shallows-flats";
import {
  boards,
  post,
  ropeStroke,
  slackRope,
  type Pt,
  type Pts,
} from "./shallows-wood";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
const EYE: Pt = [W / 2, HY];

/** `p` moved `t` of the way to the vanishing point: the same corner, deeper. */
const back = ([x, y]: Pt, t: number): Pt => [
  x + (EYE[0] - x) * t,
  y + (EYE[1] - y) * t,
];
const lerp = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
/** A point of the quad a b (top) d e (foot): u across, v down. */
const inQuad = (a: Pt, b: Pt, d: Pt, e: Pt, u: number, v: number): Pt =>
  lerp(lerp(a, b, u), lerp(d, e, u), v);

/** Rows of shingles on a roof's slope: the quad's top edge a b, eave d e. */
function shingles(
  c: Ctx,
  a: Pt,
  b: Pt,
  d: Pt,
  e: Pt,
  o: { col: RGB; seed: number; rows: number; light: number },
) {
  const pts: Pts = [a, b, e, d];
  trace(c, pts);
  c.fillStyle = css(tone(o.col, -0.4 + o.light));
  c.fill();
  c.save();
  trace(c, pts);
  c.clip();
  const width = Math.hypot(e[0] - d[0], e[1] - d[1]);
  const n = Math.max(6, Math.round(width / 21));
  // From the ridge down would hide each row's foot: lay them eave last.
  for (let row = 0; row < o.rows; row++) {
    const v0 = row / o.rows,
      v1 = (row + 1.25) / o.rows;
    const off = row % 2 ? 0.5 : 0;
    for (let i = -1; i <= n; i++) {
      const u0 = (i + off) / n,
        u1 = (i + off + 0.96) / n;
      const p0 = inQuad(a, b, d, e, u0, v0),
        p1 = inQuad(a, b, d, e, u1, v0),
        p2 = inQuad(a, b, d, e, u1, v1),
        p3 = inQuad(a, b, d, e, u0, v1);
      const k = hash01(i * 13 + row, o.seed);
      let col = tone(o.col, o.light + (k - 0.5) * 0.34);
      // Moss creeping up from the eave, gull-white weather near the ridge.
      const moss =
        fbm(p2[0] / 60, p2[1] / 26, o.seed + 3, 2) - 0.58 + v0 * 0.12;
      col = mix(col, SHALLOWS.moss, clamp01(moss * 5 + (k - 0.5) * 0.3) * 0.55);
      c.beginPath();
      c.moveTo(p0[0], p0[1]);
      c.lineTo(p1[0], p1[1]);
      const drop = 3 + k * 3;
      c.lineTo(p2[0], p2[1] - drop);
      c.quadraticCurveTo(
        (p2[0] + p3[0]) / 2,
        (p2[1] + p3[1]) / 2 + drop,
        p3[0],
        p3[1] - drop,
      );
      c.closePath();
      const g = c.createLinearGradient(0, p0[1], 0, p2[1]);
      g.addColorStop(0, css(tone(col, -0.28)));
      g.addColorStop(0.45, css(col));
      g.addColorStop(1, css(tone(col, 0.16)));
      c.fillStyle = g;
      c.fill();
      ink(c, 1.1, 0.5);
    }
  }
  c.restore();
  trace(c, pts);
  ink(c, 2.4, 0.8);
}

export interface House {
  /** Its front wall's left and right corners. */
  x0: number;
  x1: number;
  /** Heights (y) of its floor, its wall's top and its roof's ridge. */
  floor: number;
  eave: number;
  ridge: number;
  /** Where its stilts stand on the sand. */
  sand: number;
  /** The tide is in round its stilts. */
  flooded?: boolean;
  /** How deep it runs, as a part of the way to the vanishing point. */
  deep: number;
  paint: RGB;
  trim: RGB;
  roof: RGB;
  seed: number;
  /** What the front wall holds, by its place across the wall (0..1). */
  door?: number;
  windows?: readonly number[];
  awning?: boolean;
  /** A blank hanging sign on the end that faces us. */
  sign?: boolean;
  lamp?: number;
  /** The rowboat the flood left on its ridge, `at` across the roof. */
  boat?: Rowboat & { at: number; size: number };
}

export interface Rowboat {
  band: RGB;
  tilt: number;
  seed: number;
  /** An oar laid over its side. */
  oar?: boolean;
}

/** A window: frame, four panes holding the sky, shutters, a full sill box. */
function windowAt(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  trim: RGB,
  seed: number,
) {
  const w = s * 0.72,
    h = s;
  for (const side of [-1, 1]) {
    const sx = x + side * (w * 0.5 + w * 0.24);
    boards(
      c,
      [
        [sx - w * 0.21, y - h * 0.5],
        [sx + w * 0.21, y - h * 0.5],
        [sx + w * 0.21, y + h * 0.5],
        [sx - w * 0.21, y + h * 0.5],
      ],
      {
        seed: seed + side,
        width: w * 0.14,
        upright: true,
        paint: trim,
        cover: 0.85,
        light: side < 0 ? 0.04 : -0.1,
        line: 1.8,
      },
    );
  }
  flat(
    c,
    [
      [x - w * 0.5, y - h * 0.54],
      [x + w * 0.5, y - h * 0.54],
      [x + w * 0.5, y + h * 0.54],
      [x - w * 0.5, y + h * 0.54],
    ],
    tone(SHALLOWS.paintCream, 0.1),
    2,
  );
  const g = c.createLinearGradient(
    x - w * 0.4,
    y - h * 0.4,
    x + w * 0.4,
    y + h * 0.4,
  );
  g.addColorStop(0, css(mix(SHALLOWS.skyHigh, SHALLOWS.foam, 0.35)));
  g.addColorStop(0.42, css(tone(SHALLOWS.seaDeep, -0.1)));
  g.addColorStop(1, css(tone(SHALLOWS.seaDeep, -0.45)));
  for (const [i, j] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ]) {
    const px = x - w * 0.42 + i * w * 0.44,
      py = y - h * 0.46 + j * h * 0.48;
    c.beginPath();
    c.rect(px, py, w * 0.4, h * 0.43);
    c.fillStyle = g;
    c.fill();
    ink(c, 1.4, 0.7);
  }
  // The sill box and what grows in it.
  const r = rng(seed);
  for (let i = 0; i < 12; i++) {
    const fx = x - w * 0.52 + (i / 11) * w * 1.04,
      fy = y + h * 0.6 - r() * h * 0.16;
    c.beginPath();
    c.arc(fx, fy, s * 0.085, 0, Math.PI * 2);
    c.fillStyle = css(tone(SHALLOWS.moss, (r() - 0.5) * 0.4));
    c.fill();
    if (i % 3 === 1) {
      c.beginPath();
      c.arc(fx, fy - s * 0.06, s * 0.055, 0, Math.PI * 2);
      c.fillStyle = css(i % 2 ? SHALLOWS.corals[0] : SHALLOWS.foam);
      c.fill();
    }
  }
  boards(
    c,
    [
      [x - w * 0.62, y + h * 0.6],
      [x + w * 0.62, y + h * 0.6],
      [x + w * 0.57, y + h * 0.78],
      [x - w * 0.57, y + h * 0.78],
    ],
    { seed: seed + 9, width: s * 0.12, line: 1.8 },
  );
}

/** A plank door with a porthole and a brass knob, round-headed. */
function doorAt(
  c: Ctx,
  x: number,
  floor: number,
  h: number,
  paint: RGB,
  seed: number,
) {
  const w = h * 0.5;
  const leaf = (grow: number) => {
    c.beginPath();
    c.moveTo(x - w / 2 - grow, floor);
    c.lineTo(x - w / 2 - grow, floor - h + w / 2);
    c.arc(x, floor - h + w / 2, w / 2 + grow, Math.PI, 0);
    c.lineTo(x + w / 2 + grow, floor);
    c.closePath();
  };
  leaf(h * 0.045);
  c.fillStyle = css(SHALLOWS.paintCream);
  c.fill();
  ink(c, 2, 0.75);
  leaf(0);
  c.fillStyle = css(paint);
  c.fill();
  leaf(0);
  grain(c, { x: x - w / 2, y: floor - h, w, h }, 1, (tx, ty) => {
    const b = (tx - x + w / 2) / (w / 5),
      into = b - Math.floor(b);
    let col = tone(
      paint,
      (fbm(tx / 2.4, ty / 40, seed, 3) - 0.5) * 0.4 - ((tx - x) / w) * 0.18,
    );
    if (fbm(tx / 5, ty / 24, seed + 2, 2) > 0.66)
      col = mix(col, SHALLOWS.woodLit, 0.6);
    if (into < 0.09) col = tone(col, -0.4);
    return [...col, 255] as [number, number, number, number];
  });
  leaf(0);
  ink(c, 2.2, 0.8);
  c.beginPath();
  c.arc(x, floor - h * 0.68, h * 0.095, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.brass);
  c.fill();
  ink(c, 1.8, 0.8);
  c.beginPath();
  c.arc(x, floor - h * 0.68, h * 0.065, 0, Math.PI * 2);
  c.fillStyle = css(tone(SHALLOWS.seaDeep, -0.25));
  c.fill();
  c.beginPath();
  c.arc(x - h * 0.02, floor - h * 0.7, h * 0.022, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.foam, 0.8);
  c.fill();
  c.beginPath();
  c.arc(x + w * 0.33, floor - h * 0.42, h * 0.028, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.brass);
  c.fill();
  ink(c, 1.4, 0.8);
}

/** Plank treads from a door down to the deck, each wider than the last. */
function stoop(
  c: Ctx,
  x: number,
  top: number,
  foot: number,
  w: number,
  seed: number,
) {
  const n = 3,
    rise = (foot - top) / n;
  for (let i = 0; i < n; i++) {
    const y = top + i * rise,
      hw = w * (0.42 + i * 0.07);
    boards(
      c,
      [
        [x - hw, y + rise * 0.42],
        [x + hw, y + rise * 0.42],
        [x + hw, y + rise],
        [x - hw, y + rise],
      ],
      { seed: seed + i, width: rise, light: -0.34, line: 1.8 },
    );
    boards(
      c,
      [
        [x - hw + 5, y],
        [x + hw - 5, y],
        [x + hw + 3, y + rise * 0.46],
        [x - hw - 3, y + rise * 0.46],
      ],
      { seed: seed + 5 + i, width: rise * 0.5, light: 0.12, line: 1.8 },
    );
  }
}

/** The awning on a wall `wall` tall: its size, its cloth, its scalloped hem. */
const AWNING = { size: 0.42, cloth: 0.56, hem: 0.16, under: 6 } as const;

/** A striped cloth awning with a scalloped hem over the bakery's front. */
function awning(
  c: Ctx,
  x0: number,
  x1: number,
  y: number,
  s: number,
  col: RGB,
) {
  const n = 11,
    drop = s * AWNING.cloth;
  const at = (u: number, v: number): Pt => [
    x0 + (x1 - x0) * u + (u - 0.5) * v * s * 0.3,
    y + v * drop,
  ];
  castShade(
    c,
    (g) => {
      trace(g, [at(0, 0.5), at(1, 0.5), at(1.04, 1.75), at(0.04, 1.75)]);
      g.fill();
    },
    5,
  );
  for (let i = 0; i < n; i++) {
    const u0 = i / n,
      u1 = (i + 1) / n;
    const base = i % 2 ? tone(SHALLOWS.paintCream, 0.2) : col;
    const [ax, ay] = at(u0, 0),
      [bx, by] = at(u1, 0),
      [dx, dy] = at(u1, 1),
      [ex, ey] = at(u0, 1);
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(bx, by);
    c.lineTo(dx, dy);
    c.quadraticCurveTo(
      (dx + ex) / 2 + s * 0.05,
      dy + s * AWNING.hem,
      (dx + ex) / 2,
      dy + s * AWNING.hem,
    );
    c.quadraticCurveTo((dx + ex) / 2 - s * 0.05, ey + s * AWNING.hem, ex, ey);
    c.closePath();
    const g = c.createLinearGradient(0, ay, 0, dy + s * AWNING.hem);
    g.addColorStop(0, css(tone(base, 0.18)));
    g.addColorStop(0.75, css(base));
    g.addColorStop(1, css(tone(base, -0.2)));
    c.fillStyle = g;
    c.fill();
    ink(c, 1.8, 0.7);
  }
}

/** A blank board shaped as a scallop with a pearl, hung plumb by two cords. */
function hangingSign(c: Ctx, x: number, y: number, s: number) {
  // The bracket out of the wall.
  c.beginPath();
  c.moveTo(x - s * 0.6, y);
  c.lineTo(x + s * 0.6, y);
  ink(c, 5, 0.9);
  for (const side of [-1, 1])
    slackRope(
      c,
      [x + side * s * 0.3, y],
      [x + side * s * 0.3, y + s * 0.36],
      0,
      3,
    );
  const cy = y + s * 0.98;
  const fan = () => {
    c.beginPath();
    c.moveTo(x - s * 0.16, cy + s * 0.32);
    for (let i = 0; i <= 5; i++) {
      const a = Math.PI + (i / 5) * Math.PI;
      c.quadraticCurveTo(
        x + Math.cos(a - 0.31) * s * 0.72,
        cy + Math.sin(a - 0.31) * s * 0.68,
        x + Math.cos(a) * s * 0.62,
        cy + Math.sin(a) * s * 0.6,
      );
    }
    c.lineTo(x + s * 0.16, cy + s * 0.32);
    c.closePath();
  };
  fan();
  c.fillStyle = css(mix(SHALLOWS.shell, SHALLOWS.corals[0], 0.35));
  c.fill();
  for (let i = 1; i < 5; i++) {
    const a = Math.PI + (i / 5) * Math.PI;
    c.beginPath();
    c.moveTo(x, cy + s * 0.26);
    c.lineTo(x + Math.cos(a) * s * 0.54, cy + Math.sin(a) * s * 0.52);
    ink(c, 1.6, 0.45);
  }
  fan();
  ink(c, 2.4, 0.85);
  c.beginPath();
  c.arc(x, cy + s * 0.1, s * 0.17, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.pearl);
  c.fill();
  ink(c, 1.8, 0.7);
  c.beginPath();
  c.arc(x - s * 0.05, cy + s * 0.04, s * 0.05, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.foam);
  c.fill();
}

/** A ship's lantern hanging plumb from a hook: brass cage, glass unlit. */
export function lantern(c: Ctx, x: number, y: number, s: number) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y + s * 0.4);
  ink(c, 2.4, 0.9);
  flat(
    c,
    [
      [x - s * 0.26, y + s * 0.58],
      [x - s * 0.1, y + s * 0.38],
      [x + s * 0.1, y + s * 0.38],
      [x + s * 0.26, y + s * 0.58],
    ],
    SHALLOWS.brass,
    1.8,
  );
  c.beginPath();
  c.rect(x - s * 0.2, y + s * 0.58, s * 0.4, s * 0.5);
  const g = c.createLinearGradient(x - s * 0.2, 0, x + s * 0.2, 0);
  g.addColorStop(0, css(SHALLOWS.foam));
  g.addColorStop(1, css(mix(SHALLOWS.sunGlow, SHALLOWS.woodShade, 0.3)));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.8, 0.85);
  c.beginPath();
  c.moveTo(x, y + s * 0.58);
  c.lineTo(x, y + s * 1.08);
  ink(c, 1.4, 0.7);
  c.beginPath();
  c.rect(x - s * 0.26, y + s * 1.06, s * 0.52, s * 0.12);
  c.fillStyle = css(tone(SHALLOWS.brass, -0.15));
  c.fill();
  ink(c, 1.8, 0.85);
}

/** Where a house's lamp and windows are, and how big: what an evening lights. */
export function lightsOf(o: House) {
  const w = o.x1 - o.x0,
    wall = o.floor - o.eave;
  return {
    /** Where an awning's hem ends: it hides the windows' tops above it. */
    hem: o.awning
      ? o.eave + AWNING.under + wall * AWNING.size * (AWNING.cloth + AWNING.hem)
      : o.eave,
    windows: (o.windows ?? []).map((u) => ({
      x: o.x0 + w * u,
      y: o.eave + wall * 0.45,
      s: wall * 0.36,
    })),
    lamp:
      o.lamp === undefined
        ? undefined
        : { x: o.x0 + w * o.lamp, y: o.eave + 16 + wall * 0.2, s: wall * 0.24 },
  };
}

/** Its ridge, end to end: over the middle of the house's depth. */
const ridgeOf = ({ x0, x1, ridge, deep }: House) =>
  [back([x0, ridge], deep / 2), back([x1, ridge], deep / 2)] as const;

/** Where the boat on its ridge has its keel, if there is one. */
const keelOf = (o: House, at: number): readonly [number, number] => {
  const [x, y] = lerp(...ridgeOf(o), at);
  return [x, y - 6];
};

/** The boat on a house's roof alone, just as `stiltHouse` leaves it there:
 *  to lay over who sits in it. */
export function boatOnRoof(c: Ctx, o: House) {
  if (!o.boat) return;
  const [x, y] = keelOf(o, o.boat.at);
  rowboat(c, x, y - 1, o.boat.size, o.boat);
}

/** One house on its stilts, whole: legs, end wall, front, roof, fittings. */
export function stiltHouse(c: Ctx, o: House) {
  const { x0, x1, floor, eave, ridge, sand, deep } = o;
  // The end nearer the frame's middle is the one we see.
  const right = (x0 + x1) / 2 > W / 2;
  const near = right ? x0 : x1,
    away = right ? x1 : x0;
  const w = x1 - x0;
  // Shade on the sand under and beside it.
  if (!o.flooded)
    castShade(c, (s) => {
      s.beginPath();
      s.ellipse((x0 + x1) / 2 + 34, sand + 1, w * 0.62, 15, 0, 0, Math.PI * 2);
      s.fill();
    });
  // Stilts: the far row first, then cross-braces, then the near row.
  const legs = [0.03, 0.36, 0.67, 0.97];
  for (const u of legs) {
    const [bx, by] = back([x0 + w * u, sand], deep);
    if (!o.flooded) contact(c, bx + 3, by, 15, 4);
    post(c, bx, floor + 2, by, 13, {
      seed: o.seed + 20,
      wet: 26,
      far: 0.12,
      cap: false,
    });
    if (o.flooded) lapping(c, bx, by - 2, 24, SHALLOWS.foam);
  }
  const under = back([near, floor], deep);
  trace(c, [
    [near, floor + 14],
    [away, floor + 14],
    [away, sand - 6],
    [near, sand - 6],
    [under[0], sand - 10],
    [under[0], under[1] + 10],
  ]);
  const dim = c.createLinearGradient(0, floor, 0, sand);
  dim.addColorStop(0, css(SHALLOWS.woodDeep, 0.62));
  dim.addColorStop(1, css(SHALLOWS.woodDeep, 0.05));
  c.fillStyle = dim;
  c.fill();
  legs.forEach((u, i) => {
    const x = x0 + w * u;
    contact(c, x + 4, sand, 20, 5);
    post(c, x, floor + 4, sand + 2, 19, {
      seed: o.seed + 30 + i,
      wet: 34,
      cap: false,
    });
  });
  // The end wall, up into its gable, then the front.
  const nf: Pt = [near, floor],
    nt: Pt = [near, eave];
  const bf = back(nf, deep),
    bt = back(nt, deep);
  const peak = back([near, ridge], deep / 2);
  boards(c, [nf, nt, peak, bt, bf], {
    seed: o.seed + 1,
    width: 15,
    upright: true,
    paint: o.paint,
    cover: 0.74,
    light: right ? 0.12 : -0.3,
  });
  const front: Pts = [
    [x0, eave],
    [x1, eave],
    [x1, floor],
    [x0, floor],
  ];
  boards(c, front, {
    seed: o.seed + 2,
    width: 19,
    upright: true,
    paint: o.paint,
    cover: 0.8,
    light: -0.02,
  });
  // The flood's mark along its foot: boards darkened, a line of weed.
  c.save();
  trace(c, front);
  c.clip();
  grain(c, { x: x0, y: floor - 40, w, h: 40 }, 1.5, (tx, ty) => {
    const top = floor - 24 - (fbm(tx / 34, 0, o.seed + 6, 2) - 0.5) * 22;
    // Fades up from the foot, a green line where the weed took hold.
    const under = ty - top;
    const a =
      under < 0
        ? 0
        : clamp01(under / 9) * (0.2 + clamp01(under / 30) * 0.2) +
          clamp01(1 - Math.abs(under - 5) / 5) * 0.22;
    return [
      66,
      78,
      52,
      a * 255 * (0.7 + fbm(tx / 5, ty / 14, o.seed, 2) * 0.6),
    ];
  });
  c.restore();
  // The eave's shade on the wall, falling with the sun.
  const shade = c.createLinearGradient(0, eave, 0, eave + 34);
  shade.addColorStop(0, css([46, 34, 34], 0.52));
  shade.addColorStop(0.6, css([46, 34, 34], 0.3));
  shade.addColorStop(1, css([46, 34, 34], 0));
  c.fillStyle = shade;
  c.fillRect(x0, eave, w, 34);
  // Corner posts and the floor beam.
  for (const x of [x0 + 5, x1 - 5])
    boards(
      c,
      [
        [x - 6, eave],
        [x + 6, eave],
        [x + 6, floor],
        [x - 6, floor],
      ],
      {
        seed: o.seed + 7,
        width: 12,
        upright: true,
        paint: SHALLOWS.paintCream,
        line: 1.8,
      },
    );
  boards(
    c,
    [
      bf,
      nf,
      [away, floor],
      [away, floor + 14],
      [near, floor + 14],
      [bf[0], bf[1] + 11],
    ],
    { seed: o.seed + 8, width: 14, light: -0.12 },
  );
  // What the wall holds.
  const wall = floor - eave;
  for (const [i, u] of (o.windows ?? []).entries())
    windowAt(
      c,
      x0 + w * u,
      eave + wall * 0.45,
      wall * 0.36,
      o.trim,
      o.seed + 50 + i * 5,
    );
  if (o.door !== undefined) {
    const dx = x0 + w * o.door;
    doorAt(c, dx, floor, wall * 0.8, o.trim, o.seed + 60);
    stoop(c, dx, floor + 12, sand + 10, wall * 0.5, o.seed + 70);
  }
  if (o.awning)
    awning(
      c,
      x0 + w * 0.03,
      x0 + w * 0.72,
      eave + AWNING.under,
      wall * AWNING.size,
      SHALLOWS.paintCoral,
    );
  // The roof: the slope we face, over the eave; then the verge board.
  const over = 20;
  const ox0 = x0 - (right ? 12 : over),
    ox1 = x1 + (right ? over : 12);
  const [r0, r1] = ridgeOf(o);
  const drop = 15;
  shingles(c, r0, r1, [ox0, eave + drop], [ox1, eave + drop], {
    col: o.roof,
    seed: o.seed + 11,
    rows: Math.max(6, Math.round((eave - ridge) / 15)),
    light: 0.06,
  });
  const nearEave: Pt = right ? [ox0, eave + drop] : [ox1, eave + drop];
  const farEave = back([nearEave[0], nearEave[1]], deep);
  const top = right ? r0 : r1;
  const verge = (a: Pt, b: Pt, k: number) => {
    const g: Pts = [a, b, [b[0], b[1] + 12], [a[0], a[1] + 12]];
    boards(c, g, {
      seed: o.seed + k,
      width: 12,
      paint: SHALLOWS.paintCream,
      light: right ? 0.08 : -0.2,
      line: 1.8,
    });
  };
  verge(top, farEave, 13);
  // The ridge cap.
  boards(
    c,
    [
      [r0[0] - 4, r0[1] - 6],
      [r1[0] + 4, r1[1] - 6],
      [r1[0] + 4, r1[1] + 5],
      [r0[0] - 4, r0[1] + 5],
    ],
    { seed: o.seed + 14, width: 11, line: 2 },
  );
  if (o.boat) {
    const slope: Pts = [r0, r1, [ox1, eave + drop], [ox0, eave + drop]];
    parkedBoat(c, ...keelOf(o, o.boat.at), o.boat, slope);
  }
  // The sign on its bracket, over the end wall, clear of the door.
  if (o.sign) hangingSign(c, near + (right ? -46 : 46), eave + 34, wall * 0.29);
  if (o.lamp !== undefined) lantern(c, x0 + w * o.lamp, eave + 16, wall * 0.24);
}

/**
 * A rowboat seen from the side and from below its rail (it sits on a roof,
 * over the eye's height, so nothing of its inside shows), keel at (x, y),
 * `s` long: three lapped strakes, a painted band.
 */
export function rowboat(c: Ctx, x: number, y: number, s: number, o: Rowboat) {
  c.save();
  c.translate(x, y);
  c.rotate(o.tilt);
  const h = s * 0.25;
  // The sheer line dips amidships; stem and stern rise.
  const sheer = (u: number) => -h * (0.72 + 0.5 * (2 * u - 1) ** 2);
  const keel = (u: number) => -h * 0.62 * Math.abs(2 * u - 1) ** 3.2;
  const xAt = (u: number, v: number) => (u - 0.5) * s * (1 - v * 0.17);
  const strake = (v0: number, v1: number) => {
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const py = sheer(u) + (keel(u) - sheer(u)) * v0;
      if (i) c.lineTo(xAt(u, v0), py);
      else c.moveTo(xAt(u, v0), py);
    }
    for (let i = 24; i >= 0; i--) {
      const u = i / 24;
      c.lineTo(xAt(u, v1), sheer(u) + (keel(u) - sheer(u)) * v1);
    }
    c.closePath();
  };
  const rows: readonly [number, number, RGB][] = [
    [0, 0.34, o.band],
    [0.32, 0.68, SHALLOWS.woodLit],
    [0.66, 1, SHALLOWS.wood],
  ];
  for (const [i, [v0, v1, col]] of rows.entries()) {
    strake(v0, v1);
    c.fillStyle = css(col);
    c.fill();
    strake(v0, v1);
    grain(c, { x: -s / 2, y: -h * 1.4, w: s, h: h * 1.5 }, 1, (tx, ty) => {
      const u = tx / s + 0.5;
      let k = tone(
        col,
        0.16 - u * 0.34 + (fbm(tx / 30, ty / 2, o.seed + i, 3) - 0.5) * 0.4,
      );
      if (!i && fbm(tx / 12, ty / 6, o.seed + 9, 2) > 0.66)
        k = mix(k, SHALLOWS.woodLit, 0.7);
      return [...k, 255] as [number, number, number, number];
    });
    strake(v0, v1);
    ink(c, 1.8, 0.75);
  }
  // The rub rail, and the keel's line.
  c.beginPath();
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const px = xAt(u, 0) * 1.012;
    if (i) c.lineTo(px, sheer(u));
    else c.moveTo(px, sheer(u));
  }
  ink(c, Math.max(3, s * 0.03), 0.85);
  if (o.oar) oarOver(c, s * 0.12, sheer(0.62), h);
  c.restore();
}

/**
 * An oar laid over a boat's side at (x, y) on its rail: the grip up inside,
 * the blade down outside, whole and in front of the hull. `h` is the hull's
 * height.
 */
function oarOver(c: Ctx, x: number, y: number, h: number) {
  c.save();
  c.translate(x, y);
  c.rotate(0.42);
  c.beginPath();
  c.roundRect(-h * 1.05, -h * 0.05, h * 1.7, h * 0.1, h * 0.05);
  c.fillStyle = css(SHALLOWS.woodLit);
  c.fill();
  ink(c, 1.8, 0.85);
  c.beginPath();
  c.moveTo(h * 0.5, -h * 0.06);
  c.quadraticCurveTo(h * 0.72, -h * 0.17, h * 1.16, -h * 0.13);
  c.quadraticCurveTo(h * 1.24, 0, h * 1.16, h * 0.13);
  c.quadraticCurveTo(h * 0.72, h * 0.17, h * 0.5, h * 0.06);
  c.closePath();
  c.fillStyle = css(SHALLOWS.paintCream);
  c.fill();
  ink(c, 1.8, 0.85);
  c.restore();
}

/**
 * A boat parked along a roof's ridge by the flood, the ridge's top at
 * (x, ridge): two wooden chocks under its bilges, its shade on the `slope`
 * that faces us and nowhere else.
 */
function parkedBoat(
  c: Ctx,
  x: number,
  ridge: number,
  o: NonNullable<House["boat"]>,
  slope: Pts,
) {
  const s = o.size;
  c.save();
  trace(c, slope);
  c.clip();
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + s * 0.09, ridge + 22, s * 0.42, 15, 0, 0, Math.PI * 2);
      g.fill();
    },
    7,
  );
  c.restore();
  rowboat(c, x, ridge - 1, s, o);
  for (const side of [-1, 1])
    boards(
      c,
      [
        [x + side * s * 0.2 - 10, ridge - s * 0.055],
        [x + side * s * 0.2 + 10, ridge - s * 0.055],
        [x + side * s * 0.2 + 15, ridge + 2],
        [x + side * s * 0.2 - 15, ridge + 2],
      ],
      { seed: o.seed + 3, width: 9, line: 2 },
    );
}

/** Weed the flood hung over an edge at (x, y): ribbons that fall plumb. */
export function hangingWeed(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  seed: number,
) {
  const r = rng(seed);
  for (let i = 0; i < Math.round(w / 5); i++) {
    const wx = x + r() * w,
      len = 14 + r() * 30,
      th = 1.6 + r() * 1.6;
    c.beginPath();
    c.moveTo(wx - th, y);
    c.quadraticCurveTo(wx - th * 1.6, y + len * 0.6, wx, y + len);
    c.quadraticCurveTo(wx + th * 1.6, y + len * 0.6, wx + th, y);
    c.closePath();
    c.fillStyle = css(
      tone(i % 2 ? SHALLOWS.weed : SHALLOWS.moss, (r() - 0.6) * 0.4),
    );
    c.fill();
  }
}

/** The near ladder's picture size (anchored to the panel's left foot). */
export const LADDER_SIZE = { w: 760, h: 900 } as const;

/**
 * Near: the head of the ladder you came down (panel 1, "from the ladder's
 * top"): two stout posts out of the frame's foot, a rung between them, a
 * coil of rope hung over the nearer one. Big and a little dark, so close.
 */
export function ladderHead(c: Ctx) {
  const foot = LADDER_SIZE.h + 10;
  const a = 170,
    b = 420;
  for (const [y, k] of [
    [748, 1],
    [868, 2],
  ] as const)
    boards(
      c,
      [
        [a - 20, y],
        [b + 20, y],
        [b + 20, y + 34],
        [a - 20, y + 34],
      ],
      { seed: 140 + k, width: 17, light: -0.08, line: 3 },
    );
  post(c, a, 560, foot, 66, { seed: 141 });
  post(c, b, 600, foot, 66, { seed: 142 });
  // The coil, hung on the nearer post: turns that fall plumb under it.
  for (let i = 0; i < 6; i++) {
    const dx = (i - 2.5) * 6,
      drop = 178 + (i % 3) * 16 - Math.abs(i - 2.5) * 5;
    ropeStroke(c, 12, () => {
      c.beginPath();
      c.moveTo(a - 40 + dx * 0.4, 640 + i * 3);
      c.bezierCurveTo(
        a - 86 + dx,
        640 + drop * 0.5,
        a - 56 + dx,
        650 + drop,
        a + dx * 0.8,
        652 + drop,
      );
      c.bezierCurveTo(
        a + 58 + dx,
        650 + drop,
        a + 88 + dx,
        640 + drop * 0.5,
        a + 40 + dx * 0.4,
        640 + i * 3,
      );
    });
  }
  // The turns over the front of the post that hold it.
  for (let i = 0; i < 3; i++)
    ropeStroke(c, 12, () => {
      c.beginPath();
      c.moveTo(a - 42, 636 + i * 13);
      c.quadraticCurveTo(a, 650 + i * 13, a + 42, 636 + i * 13);
    });
}
