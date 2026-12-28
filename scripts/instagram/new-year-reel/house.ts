/**
 * One winter house at night, painted once: real walls seen a little from the
 * side (every house shows the wall that faces the fountain), a roof under
 * thick snow with its shingles showing where the snow has slid, icicles,
 * a chimney, lit windows. village.ts places them and gives them life.
 */
import {
  clamp01,
  ellipse,
  glow,
  hash,
  lerp,
  wave,
  type G,
} from "../christmas-reel/kit";

export type RGB = [number, number, number];
type P = [number, number];
export const css = (c: RGB, a = 1) =>
  `rgba(${c.map((v) => Math.round(v)).join(",")},${a})`;
export const mix = (a: RGB, b: RGB, k: number) =>
  a.map((v, i) => lerp(v, b[i], k)) as RGB;
/** What everything pales or darkens toward out there. */
export const NIGHT: RGB = [30, 38, 88];
const SNOW_LIT: RGB = [226, 234, 252];
const SNOW_LOW: RGB = [142, 158, 208];
const INK = "rgba(30,22,40,.8)";

export type House = {
  /** The front wall's middle, its foot, and its size. */
  x: number;
  foot: number;
  w: number;
  h: number;
  /** "gable": its pointed end faces us; "long": its roof slopes toward us. */
  roof: "gable" | "long";
  rise: number;
  wall: RGB;
  tiles: RGB;
  door: RGB;
  walls: "boards" | "timber" | "stone";
  /** Which way its side wall lies: 1 right, -1 left. */
  side: 1 | -1;
  /** How far away: 0 here, 1 lost in the haze. */
  far: number;
  /** Windows by column (-1 to 1 of the half width) and height (0 foot, 1 eave). */
  windows: [across: number, up: number, size?: number][];
  /** The door's place, as a window's; none if it can't be seen. */
  doorAt?: number;
  /** A round window high in the gable. */
  attic?: boolean;
  /** Along the roof, 0 to 1. */
  chimney?: number;
  salt: number;
};
export type Built = {
  /** Middles of its lit windows and their size, for the light that lives. */
  windows: { x: number; y: number; w: number; h: number; salt: number }[];
  /** The top of its chimney. */
  smoke?: { x: number; y: number; size: number };
  /** Its eaves' ends, where a string of lights can hang. */
  eaves: [P, P];
  /** The snow on its roof, for the fireworks' colors on it. */
  snow: Path2D;
  /** All of it, for what it hides. */
  solid: Path2D[];
};

const poly = (pts: P[]) => {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
};
const at = (a: P, b: P, k: number): P => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
];

export function paintHouse(g: G, o: House): Built {
  const u = o.w / 190;
  const dim = (c: RGB, k = 0) =>
    mix(mix(c, NIGHT, 0.4 + k), [86, 102, 168], o.far * 0.62);
  const [x0, x1] = [o.x - o.w / 2, o.x + o.w / 2];
  const top = o.foot - o.h;
  const s = o.side;
  const inner = s > 0 ? x1 : x0;
  const deep: P = [s * o.w * 0.34, -o.w * 0.085];
  const shift = ([x, y]: P, k = 1): P => [x + deep[0] * k, y + deep[1] * k];
  const over = 13 * u;
  const line = (p: Path2D, w = 1.5) => {
    g.lineWidth = w * Math.min(1, u) * (1 - 0.5 * o.far);
    g.strokeStyle = INK;
    g.lineJoin = "round";
    g.stroke(p);
  };

  // The side wall, in shade: it turns away from the square's light.
  const ridgeBack = shift([inner, top - o.rise], 0.5);
  const sideWall = poly(
    o.roof === "long"
      ? [
          [inner, o.foot],
          [inner, top],
          ridgeBack,
          shift([inner, top]),
          shift([inner, o.foot]),
        ]
      : [
          [inner, o.foot],
          [inner, top],
          shift([inner, top]),
          shift([inner, o.foot]),
        ],
  );
  g.fillStyle = css(dim(o.wall, 0.24));
  g.fill(sideWall);
  courses(g, sideWall, o, dim, inner, top, true, deep, u);
  line(sideWall);

  // The front wall.
  const apex: P = [o.x, top - o.rise];
  const front = poly(
    o.roof === "gable"
      ? [[x0, o.foot], [x0, top], apex, [x1, top], [x1, o.foot]]
      : [
          [x0, o.foot],
          [x0, top],
          [x1, top],
          [x1, o.foot],
        ],
  );
  const lit = g.createLinearGradient(0, top - o.rise, 0, o.foot);
  lit.addColorStop(0, css(dim(o.wall, 0.16)));
  lit.addColorStop(0.55, css(dim(o.wall)));
  lit.addColorStop(1, css(dim(mix(o.wall, [150, 170, 230], 0.18))));
  g.fillStyle = lit;
  g.fill(front);
  courses(g, front, o, dim, o.x, top, false, deep, u);
  // Shade under the eaves.
  g.save();
  g.clip(front);
  if (o.roof === "long") {
    const under = g.createLinearGradient(0, top, 0, top + 34 * u);
    under.addColorStop(0, "rgba(14,14,44,.62)");
    under.addColorStop(1, "rgba(14,14,44,0)");
    g.fillStyle = under;
    g.fillRect(x0, top, o.w, 34 * u);
  } else {
    g.strokeStyle = "rgba(14,14,44,.34)";
    g.lineWidth = 34 * u;
    g.beginPath();
    g.moveTo(x0, top);
    g.lineTo(...apex);
    g.lineTo(x1, top);
    g.stroke();
  }
  g.restore();
  line(front);

  // Windows and the door, each with its own warm light on the wall.
  const windows: Built["windows"] = [];
  const pane = (x: number, y: number, w: number, h: number, i: number) => {
    window_(g, x, y, w, h, u, dim(o.door), o.far);
    windows.push({ x, y, w, h, salt: o.salt + i });
  };
  o.windows.forEach(([across, up, size = 1], i) =>
    pane(
      o.x + (across * o.w) / 2,
      o.foot - up * o.h,
      25 * u * size,
      31 * u * size,
      i,
    ),
  );
  if (o.doorAt !== undefined) door(g, o, o.x + (o.doorAt * o.w) / 2, u, dim);
  if (o.attic) {
    const y = top - o.rise * 0.34,
      r = 11 * u;
    glow(g, o.x, y, r * 3, "255,178,84", 0.35 * (1 - o.far));
    ellipse(g, o.x, y, r + 2.4 * u, r + 2.4 * u, css(dim([96, 66, 60])));
    ellipse(g, o.x, y, r, r, "#ffc871");
    g.strokeStyle = css(dim([96, 66, 60]));
    g.lineWidth = 1.8 * u;
    g.beginPath();
    g.moveTo(o.x - r, y);
    g.lineTo(o.x + r, y);
    g.moveTo(o.x, y - r);
    g.lineTo(o.x, y + r);
    g.stroke();
    windows.push({ x: o.x, y, w: r * 2, h: r * 2, salt: o.salt + 9 });
  }

  // The roof's plane we see: from its eave (a, b) up to its ridge (c, d).
  const [a, b, c, d]: P[] =
    o.roof === "long"
      ? [
          [x0 - over, top + 5 * u],
          [x1 + over, top + 5 * u],
          shift([x1 + over, top - o.rise], 0.5),
          shift([x0 - over, top - o.rise], 0.5),
        ]
      : (() => {
          const eave: P = [inner + s * over, top + (o.rise * over) / (o.w / 2)];
          const near: P = [o.x, top - o.rise - 3 * u];
          return [eave, shift(eave), shift(near), near] as P[];
        })();
  // The chimney stands behind the roof's near face, on the ridge.
  let smoke: Built["smoke"];
  const stack = new Path2D();
  if (o.chimney !== undefined) {
    const [cx, cy] = at(d, c, o.chimney);
    const cw = 21 * u,
      ch = 44 * u;
    const box = new Path2D();
    box.rect(cx - cw / 2, cy - ch + 10 * u, cw, ch + 14 * u);
    g.fillStyle = css(dim([176, 98, 84]));
    g.fill(box);
    g.save();
    g.clip(box);
    g.strokeStyle = "rgba(24,18,44,.4)";
    g.lineWidth = 0.9 * u;
    for (let r = 0; r < 9; r++) {
      const y = cy - ch + 10 * u + r * 6.4 * u;
      g.beginPath();
      g.moveTo(cx - cw, y);
      g.lineTo(cx + cw, y);
      for (let k = -2; k < 3; k++) {
        const bx = cx + (k + (r % 2) / 2) * 9 * u;
        g.moveTo(bx, y);
        g.lineTo(bx, y + 6.4 * u);
      }
      g.stroke();
    }
    g.fillStyle = "rgba(14,14,44,.34)";
    g.fillRect(cx - (s * cw) / 2, cy - ch, (s * cw) / 2.4, ch * 2);
    g.restore();
    line(box);
    stack.addPath(box);
    const cap = 7 * u;
    snowLump(
      g,
      cx - cw / 2 - 3 * u,
      cx + cw / 2 + 3 * u,
      cy - ch + 10 * u,
      cap,
      o,
    );
    smoke = { x: cx, y: cy - ch + 4 * u, size: u };
  }

  const plane = poly([a, b, c, d]);
  g.fillStyle = css(dim(o.tiles, 0.04));
  g.fill(plane);
  shingles(g, plane, [a, b, c, d], u, o);
  // (A gable's far edge lies under its snow: no line there.)
  if (o.roof === "long") line(plane);
  // Snow over the roof: all of it up by the ridge, gone in tongues lower
  // down, and a fat lip hanging along the eave.
  const snow = new Path2D();
  const N = 40;
  const edge = (k: number) =>
    (o.roof === "long" ? 0.2 : 0.1) +
    (o.roof === "long" ? 0.32 : 0.16) * wave(k * 4 + o.salt, o.salt) +
    0.05 * wave(k * 11 + o.salt, o.salt + 3);
  snow.moveTo(...at(a, d, edge(0)));
  for (let i = 1; i <= N; i++) {
    const k = i / N;
    snow.lineTo(...at(at(a, b, k), at(d, c, k), edge(k)));
  }
  const puff = 7 * u;
  snow.lineTo(c[0] + s * 2, c[1]);
  for (let i = N; i >= 0; i--) {
    const [x, y] = at(d, c, i / N);
    snow.lineTo(x, y - puff * (0.7 + 0.6 * wave(i / 5 + o.salt, 7)));
  }
  snow.closePath();
  const y0 = Math.min(c[1], d[1]),
    y1 = Math.max(a[1], b[1]);
  const white = g.createLinearGradient(0, y0 - puff, 0, y1);
  const snowy = (k: RGB) => css(mix(k, [92, 108, 172], 0.12 + o.far * 0.55));
  white.addColorStop(0, snowy(SNOW_LIT));
  white.addColorStop(0.5, snowy(mix(SNOW_LIT, SNOW_LOW, 0.5)));
  white.addColorStop(1, snowy(SNOW_LOW));
  // Its thickness: a cool rim under its lower edge.
  g.save();
  g.translate(0, 4 * u);
  g.fillStyle = css(mix([70, 84, 148], NIGHT, 0.2), 0.85);
  g.clip(plane);
  g.fill(snow);
  g.restore();
  g.fillStyle = white;
  g.fill(snow);
  // Soft hollows in it, so it isn't one flat sheet.
  g.save();
  g.clip(snow);
  g.filter = `blur(${3.4 * u}px)`;
  for (let i = 0; i < 16; i++) {
    const [x, y] = at(
      at(a, b, hash(i, o.salt)),
      at(d, c, hash(i, o.salt)),
      0.3 + 0.7 * hash(i, o.salt + 1),
    );
    ellipse(
      g,
      x,
      y,
      (14 + 22 * hash(i, 2)) * u,
      (3 + 4 * hash(i, 3)) * u,
      i % 2 ? "rgba(96,112,176,.26)" : "rgba(255,255,255,.3)",
    );
  }
  g.restore();
  if (o.roof === "long") {
    snowLump(g, a[0] - 2 * u, b[0] + 2 * u, a[1], 11 * u, o);
    icicles(g, a[0], b[0], a[1] + 3 * u, u, o);
  } else {
    // Both slopes of the gable carry their snow, seen edge on.
    const outer: P = [
      o.x - s * (o.w / 2 + over),
      top + (o.rise * over) / (o.w / 2),
    ];
    slopeSnow(g, outer, d, u, o, snowy);
    slopeSnow(g, a, b, u, o, snowy);
    slopeSnow(g, a, d, u, o, snowy);
  }

  // The foot sinks into a bank of snow (village.ts lays it over this).
  const outerEave: P =
    o.roof === "long" ? a : [o.x - s * (o.w / 2 + over), top + 14 * u];
  return {
    windows,
    smoke,
    snow,
    solid: [sideWall, front, plane, stack],
    eaves: o.roof === "long" ? [a, b] : s > 0 ? [outerEave, a] : [a, outerEave],
  };
}

/** What the wall is made of. */
function courses(
  g: G,
  wall: Path2D,
  o: House,
  dim: (c: RGB, k?: number) => RGB,
  x: number,
  top: number,
  side: boolean,
  deep: P,
  u: number,
) {
  g.save();
  g.clip(wall);
  const lean = side ? deep[1] / deep[0] : 0;
  const w = side ? deep[0] : o.w;
  const from = side ? x : x - o.w / 2;
  const across = (y: number, draw: (px: number, py: number) => void) =>
    draw(from + w, y + lean * w);
  const step = (o.walls === "stone" ? 13 : 11) * u;
  g.lineWidth = 1.1 * u;
  let row = 0;
  for (let y = o.foot; y > top - o.rise - 10; y -= step, row++) {
    g.strokeStyle = "rgba(20,18,50,.3)";
    if (o.walls !== "timber") {
      g.beginPath();
      g.moveTo(from, y);
      across(y, (px, py) => g.lineTo(px, py));
      g.stroke();
      g.strokeStyle = "rgba(190,205,255,.1)";
      g.beginPath();
      g.moveTo(from, y + 1.3 * u);
      across(y + 1.3 * u, (px, py) => g.lineTo(px, py));
      g.stroke();
    }
    if (o.walls === "stone")
      for (let k = 0; k < 9; k++) {
        const px =
          from +
          w * ((k + (row % 2) * 0.5 + 0.2 * hash(k + row * 9, o.salt)) / 8);
        const py = y + lean * (px - from);
        g.fillStyle = `rgba(${hash(k * 7 + row, o.salt) > 0.5 ? "200,212,255" : "16,16,48"},${0.05 + 0.1 * hash(k + row * 5, 4)})`;
        g.fillRect(Math.min(px, px + w / 9), py - step, Math.abs(w / 9), step);
        g.strokeStyle = "rgba(20,18,50,.32)";
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px, py - step);
        g.stroke();
      }
  }
  if (o.walls === "timber") {
    const beam = css(dim([92, 60, 52]));
    g.strokeStyle = beam;
    g.lineWidth = 6.5 * u;
    const post = (k: number) => {
      const px = from + w * k;
      g.beginPath();
      g.moveTo(px, o.foot + lean * (px - from));
      g.lineTo(px, top - (side || o.roof === "long" ? 0 : o.rise));
      g.stroke();
    };
    for (const k of side ? [0.02, 0.98] : [0.02, 0.36, 0.66, 0.98]) post(k);
    for (const y of [top + 2 * u, o.foot - o.h * 0.52]) {
      g.beginPath();
      g.moveTo(from, y);
      across(y, (px, py) => g.lineTo(px, py));
      g.stroke();
    }
    if (!side) {
      g.lineWidth = 5 * u;
      g.beginPath();
      g.moveTo(from + w * 0.02, o.foot - o.h * 0.52);
      g.lineTo(from + w * 0.18, top);
      g.moveTo(from + w * 0.98, o.foot - o.h * 0.52);
      g.lineTo(from + w * 0.82, top);
      g.stroke();
    }
  }
  // Damp and frost low on the wall.
  const frost = g.createLinearGradient(0, o.foot - 40 * u, 0, o.foot);
  frost.addColorStop(0, "rgba(190,206,250,0)");
  frost.addColorStop(1, "rgba(190,206,250,.3)");
  g.fillStyle = frost;
  g.fillRect(
    Math.min(from, from + w) - 5,
    o.foot - 60 * u,
    Math.abs(w) + 10,
    80 * u,
  );
  g.restore();
}

/** Rows of round-ended shingles, following the roof's slope. */
function shingles(g: G, plane: Path2D, [a, b, c, d]: P[], u: number, o: House) {
  g.save();
  g.clip(plane);
  const rows = Math.max(
      6,
      Math.round(Math.hypot(d[0] - a[0], d[1] - a[1]) / (9 * u)),
    ),
    n = Math.max(
      4,
      Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (10 * u)),
    );
  for (let r = rows; r >= 0; r--)
    for (let i = -1; i <= n; i++) {
      const k = (i + (r % 2) / 2) / n;
      const p = at(at(a, b, k), at(d, c, k), r / rows);
      const q = at(at(a, b, k + 1 / n), at(d, c, k + 1 / n), r / rows);
      const mid = at(p, q, 0.5);
      const rx = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2;
      g.beginPath();
      g.ellipse(
        mid[0],
        mid[1],
        rx,
        9 * u,
        Math.atan2(q[1] - p[1], q[0] - p[0]),
        0,
        Math.PI * 2,
      );
      const h = hash(i + r * 31, o.salt);
      g.fillStyle =
        h > 0.5
          ? `rgba(200,210,255,${0.06 * h})`
          : `rgba(12,10,40,${0.16 * (1 - h)})`;
      g.fill();
      g.strokeStyle = "rgba(16,12,40,.42)";
      g.lineWidth = 0.9 * u;
      g.stroke();
    }
  g.restore();
}

/** The bars of a window's frame, over whoever stands behind them. */
export function bars(g: G, x: number, y: number, w: number, h: number) {
  const u = w / 25;
  g.fillStyle = "#4a3440";
  g.fillRect(x - 1.1 * u, y - h / 2, 2.2 * u, h);
  g.fillRect(x - w / 2, y - h * 0.1, w, 2 * u);
}

/** A soft roll of snow from x0 to x1 lying on y. */
export function snowLump(
  g: G,
  x0: number,
  x1: number,
  y: number,
  thick: number,
  o: { salt: number; far: number },
) {
  const n = Math.max(6, Math.round((x1 - x0) / 7));
  const p = new Path2D();
  p.moveTo(x0, y);
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const round = Math.sin(
      Math.PI * clamp01(Math.min(k, 1 - k) * 9 + 0.05) * 0.5,
    );
    p.lineTo(
      lerp(x0, x1, k),
      y - thick * round * (0.55 + 0.4 * wave(k * (n / 5) + o.salt, 11)),
    );
  }
  for (let i = n; i >= 0; i--) {
    const k = i / n;
    p.lineTo(
      lerp(x0, x1, k),
      y + thick * (0.16 + 0.42 * wave(k * (n / 4) + o.salt, 12)),
    );
  }
  p.closePath();
  const f = g.createLinearGradient(0, y - thick, 0, y + thick * 0.6);
  const pale = (c: RGB) => css(mix(c, [92, 108, 172], 0.08 + o.far * 0.55));
  f.addColorStop(0, pale(SNOW_LIT));
  f.addColorStop(0.55, pale(mix(SNOW_LIT, SNOW_LOW, 0.45)));
  f.addColorStop(1, pale([112, 128, 188]));
  g.fillStyle = f;
  g.fill(p);
}
function slopeSnow(
  g: G,
  low: P,
  high: P,
  u: number,
  o: House,
  snowy: (k: RGB) => string,
) {
  const n = 24;
  const p = new Path2D();
  p.moveTo(...low);
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(low, high, i / n);
    p.lineTo(x, y - (6 + 7 * wave(i / 3.5 + o.salt, 13)) * u);
  }
  for (let i = n; i >= 0; i--) {
    const [x, y] = at(low, high, i / n);
    p.lineTo(x, y + (3 + 4 * wave(i / 2.8 + o.salt, 14)) * u);
  }
  p.closePath();
  const f = g.createLinearGradient(0, high[1], 0, low[1]);
  f.addColorStop(0, snowy(SNOW_LIT));
  f.addColorStop(1, snowy(mix(SNOW_LIT, SNOW_LOW, 0.55)));
  g.fillStyle = f;
  g.fill(p);
}
function icicles(g: G, x0: number, x1: number, y: number, u: number, o: House) {
  const n = Math.round((x1 - x0) / (9 * u));
  for (let i = 0; i < n; i++) {
    if (hash(i, o.salt + 21) < 0.45) continue;
    const x = lerp(x0 + 6 * u, x1 - 6 * u, i / n),
      long = (6 + 13 * hash(i, o.salt + 22)) * u,
      w = (1.5 + 1.1 * hash(i, o.salt + 23)) * u;
    const f = g.createLinearGradient(0, y, 0, y + long);
    f.addColorStop(0, "rgba(206,220,255,.85)");
    f.addColorStop(1, "rgba(206,220,255,.25)");
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.3, y + long * 0.5, x, y + long);
    g.quadraticCurveTo(x + w * 0.3, y + long * 0.5, x + w, y);
    g.fill();
  }
}

/** A lit window: a warm room behind bars, curtains, snow on its sill. */
function window_(
  g: G,
  x: number,
  y: number,
  w: number,
  h: number,
  u: number,
  frame: RGB,
  far: number,
) {
  const [l, t] = [x - w / 2, y - h / 2];
  g.fillStyle = css(mix(frame, [214, 205, 214], 0.35));
  g.beginPath();
  g.roundRect(l - 3 * u, t - 3 * u, w + 6 * u, h + 6 * u, 2.5 * u);
  g.fill();
  g.save();
  g.beginPath();
  g.roundRect(l, t, w, h, 1.5 * u);
  g.clip();
  // Brightest by the lamp in the room, dimmer in its corners.
  const room = g.createRadialGradient(x, y - h * 0.1, 1, x, y, h * 0.85);
  room.addColorStop(0, "#ffe3a0");
  room.addColorStop(0.55, "#ffbf63");
  room.addColorStop(1, "#d97b3a");
  g.fillStyle = room;
  g.fillRect(l, t, w, h);
  g.fillStyle = "rgba(170,74,52,.5)";
  for (const k of [-1, 1]) {
    const e = x + (k * w) / 2;
    g.beginPath();
    g.moveTo(e, t);
    g.lineTo(e - k * w * 0.36, t);
    g.quadraticCurveTo(e - k * w * 0.3, y, e - k * w * 0.1, t + h);
    g.lineTo(e, t + h);
    g.fill();
  }
  g.restore();
  g.fillStyle = css(mix(frame, [60, 40, 50], 0.4));
  g.fillRect(x - 1.1 * u, t, 2.2 * u, h);
  g.fillRect(l, y - h * 0.1, w, 2 * u);
  g.strokeStyle = INK;
  g.lineWidth = 1.1 * u;
  g.strokeRect(l, t, w, h);
  snowLump(g, l - 5 * u, l + w + 5 * u, t + h + 4 * u, 5.5 * u, {
    salt: x,
    far,
  });
}

/** A boarded door with a wreath, a lantern beside it and a cleared step. */
function door(
  g: G,
  o: House,
  x: number,
  u: number,
  dim: (c: RGB, k?: number) => RGB,
) {
  const w = 33 * u,
    h = 60 * u,
    y = o.foot;
  const arch = new Path2D();
  arch.moveTo(x - w / 2, y);
  arch.lineTo(x - w / 2, y - h + w / 2);
  arch.arc(x, y - h + w / 2, w / 2, Math.PI, 0);
  arch.lineTo(x + w / 2, y);
  arch.closePath();
  g.save();
  g.translate(x, y);
  g.scale(1.2, 1.08);
  g.translate(-x, -y);
  g.fillStyle = css(dim([150, 140, 150]));
  g.fill(arch);
  g.restore();
  g.fillStyle = css(dim(o.door, -0.12));
  g.fill(arch);
  g.save();
  g.clip(arch);
  g.strokeStyle = "rgba(18,12,30,.45)";
  g.lineWidth = 1.2 * u;
  for (let i = -2; i <= 2; i++) {
    g.beginPath();
    g.moveTo(x + i * 6.6 * u, y);
    g.lineTo(x + i * 6.6 * u, y - h);
    g.stroke();
  }
  g.restore();
  g.lineWidth = 1.4 * u;
  g.strokeStyle = INK;
  g.stroke(arch);
  const wy = y - h * 0.6;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    ellipse(
      g,
      x + Math.cos(a) * 8 * u,
      wy + Math.sin(a) * 8 * u,
      3 * u,
      3 * u,
      i % 2 ? "#2d6b58" : "#235246",
    );
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.5;
    ellipse(
      g,
      x + Math.cos(a) * 8 * u,
      wy + Math.sin(a) * 8 * u,
      1.5 * u,
      1.5 * u,
      "#e65a5a",
    );
  }
  ellipse(g, x + w * 0.32, y - h * 0.36, 1.8 * u, 1.8 * u, "#ffd98a");
  // The lantern hangs from an iron arm on the wall, under a little cap.
  const lx = x + (w / 2 + 14 * u) * (o.doorAt! > 0 ? -1 : 1),
    ly = y - h * 0.8;
  const iron = "#23233f";
  g.fillStyle = "#ffe6a6";
  g.beginPath();
  g.moveTo(lx - 4.4 * u, ly - 4 * u);
  g.lineTo(lx + 4.4 * u, ly - 4 * u);
  g.lineTo(lx + 3.2 * u, ly + 7 * u);
  g.lineTo(lx - 3.2 * u, ly + 7 * u);
  g.closePath();
  g.fill();
  g.strokeStyle = iron;
  g.lineWidth = 1.5 * u;
  g.stroke();
  g.fillStyle = iron;
  g.beginPath();
  g.moveTo(lx - 7 * u, ly - 4 * u);
  g.lineTo(lx, ly - 11 * u);
  g.lineTo(lx + 7 * u, ly - 4 * u);
  g.closePath();
  g.fill();
  glow(g, lx, ly + 1.5 * u, 46 * u, "255,186,96", 0.6 * (1 - o.far));
}
