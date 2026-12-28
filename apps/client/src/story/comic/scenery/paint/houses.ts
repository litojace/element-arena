/**
 * Pillarfoot's houses at comic size (square.ts), and any other village's:
 * a stone front with a tiled roof seen from the square, its door open or
 * shut, shuttered windows with flowers, a chimney. The Vale's own cottage
 * (vale-props.ts) is drawn for far off.
 */
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { timber } from "./camp-props";
import { VALE } from "./palette";
import { masonryAt } from "./stonework";

export interface House {
  /** The middle of its foot. */
  x: number;
  y: number;
  /** Its front's width and wall height. */
  w: number;
  h: number;
  seed: number;
  roof: RGB;
  /** The painted wood: door and shutters. */
  paint: RGB;
  /** Its door stands open (someone has come out). */
  open?: boolean;
  far?: number;
}

/** Curved roof tiles in overlapping rows, per texel. */
function tileAt(x: number, y: number, s: number, seed: number, base: RGB): RGB {
  const row = Math.floor(y / s);
  const along = x / (s * 1.05) + (row % 2) * 0.5;
  const u = ((along % 1) + 1) % 1,
    v = (((y % s) + s) % s) / s;
  const id = hash01(Math.floor(along), row + seed);
  let col = tone(
    base,
    (id - 0.5) * 0.3 + (0.5 - Math.abs(u - 0.42)) * 0.34 - 0.08,
  );
  // Each tile's round lip, and the shade it throws on the row below.
  const lip = 0.8 + Math.sin(u * Math.PI) * 0.17;
  if (v > lip) col = tone(col, -0.42);
  if (u < 0.05 || u > 0.95) col = tone(col, -0.2);
  col = tone(col, (fbm(x / 13, y / 11, seed + 1, 3) - 0.5) * 0.3);
  if (fbm(x / 70, y / 40, seed + 2, 3) > 0.62) col = mix(col, VALE.moss, 0.35);
  return col;
}

/** Its front wall, per texel: fitted stone, shaded under the eave. */
const wallAt =
  ({ x, y, w, h, seed, far = 0 }: House) =>
  (tx: number, ty: number): [number, number, number, number] => {
    const top = y - h;
    const under = clamp01(1 - (ty - top) / (h * 0.16));
    let col = masonryAt(tx, ty, {
      course: h * 0.105,
      block: h * 0.2,
      seed: seed + 3,
      base: tone(VALE.stone, 0.08),
      moss: clamp01((ty - y + h * 0.2) / (h * 0.2)) * 0.4,
    });
    col = tone(col, 0.08 - ((tx - (x - w / 2)) / w) * 0.2 - under * 0.36);
    return [...mix(col, VALE.haze, far), 255];
  };

/** A window's middle and top, its width and height; `d` which side. */
const windowOf = ({ x, y, w, h }: House, d: number) => ({
  x: x + d * w * 0.31,
  y: y - h * 0.72,
  w: w * 0.12,
  h: h * 0.32,
});

/** Its door: half its width and its height, arch and all. */
const doorOf = ({ w, h }: House) => ({ half: w * 0.13, high: h * 0.7 });

/** The door's arched outline, `k` times as wide as the opening. */
function doorway(c: Ctx, o: House, k: number) {
  const { half, high } = doorOf(o);
  c.beginPath();
  c.moveTo(o.x - half * k, o.y);
  c.lineTo(o.x - half * k, o.y - high + half);
  c.arc(o.x, o.y - high + half, half * k, Math.PI, 0);
  c.lineTo(o.x + half * k, o.y);
  c.closePath();
}

/** The door's leaf shut: planks, a brass knob. */
function shutDoor(c: Ctx, o: House) {
  const { x, y, w, seed, paint, far = 0 } = o;
  const { half: dw, high: dh } = doorOf(o);
  const air = (col: RGB) => mix(col, VALE.haze, far);
  doorway(c, o, 1);
  grain(c, { x: x - dw, y: y - dh, w: dw * 2, h: dh }, 1.5, (tx, ty) => {
    const plank = ((((tx - x) / (dw * 0.4)) % 1) + 1) % 1;
    return [
      ...air(
        tone(
          paint,
          0.1 -
            (tx - x) / (dw * 9) -
            (plank < 0.08 ? 0.45 : 0) +
            (fbm(tx / 4, ty / 50, seed, 3) - 0.5) * 0.4,
        ),
      ),
      255,
    ];
  });
  doorway(c, o, 1);
  ink(c, 2.4, 0.85);
  c.beginPath();
  c.arc(x + dw * 0.66, y - dh * 0.42, w * 0.011, 0, Math.PI * 2);
  c.fillStyle = css(air(VALE.amber));
  c.fill();
  ink(c, 1.6, 0.8);
}

/** One slatted shutter leaf; `lit` over 0 on a west-turned side. */
function shutterLeaf(
  c: Ctx,
  { seed, paint, far = 0 }: House,
  leaf: { x: number; y: number; w: number; h: number; lit: number },
) {
  const { x, y, w, h, lit } = leaf;
  c.beginPath();
  c.rect(x, y, w, h);
  grain(c, leaf, 1.5, (tx, ty) => {
    const slat = ((((ty - y - 3) / ((h - 6) / 9)) % 1) + 1) % 1;
    const col = tone(
      paint,
      0.14 +
        lit * 0.07 -
        (slat > 0.8 ? 0.36 : slat * 0.12) +
        (fbm(tx / 5, ty / 30, seed, 2) - 0.5) * 0.3,
    );
    return [...mix(col, VALE.haze, far), 255];
  });
  c.beginPath();
  c.rect(x, y, w, h);
  ink(c, 2, 0.8);
}

/**
 * What a sleeping house shows instead, over `house` of the same: its
 * shutters folded in over the windows, its wall where they hung, its door
 * shut. A picture of its own, so a village can wake (paint/shutters.ts).
 */
export function shutHouse(c: Ctx, o: House) {
  for (const d of [-1, 1]) {
    const { x, y, w, h } = windowOf(o, d);
    const wall = { x: x - w * 1.08, y: y - 6, w: w * 2.16, h: h + 6 };
    c.beginPath();
    c.rect(wall.x, wall.y, wall.w, wall.h);
    grain(c, wall, 1.5, wallAt(o));
    for (const e of [-1, 1])
      shutterLeaf(c, o, {
        x: e < 0 ? x - w * 0.54 : x,
        y: y - 3,
        w: w * 0.54,
        h: h * 0.95,
        lit: -e,
      });
  }
  shutDoor(c, o);
}

export function house(c: Ctx, o: House) {
  const { x, y, w, h, seed, roof, paint, open = false, far = 0 } = o;
  const air = (col: RGB) => mix(col, VALE.haze, far);
  const r = rng(seed);
  const x0 = x - w / 2,
    x1 = x + w / 2,
    top = y - h;
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + w * 0.22, y, w * 0.62, h * 0.07, 0, 0, Math.PI * 2);
    g.fill();
  });
  // The chimney, behind the roof, a thread of smoke leaning east.
  const cx = x + w * (seed % 2 ? 0.27 : -0.24),
    rise = h * 0.62,
    ct = top - rise * 1.12;
  for (let k = 0; k < 8; k++)
    blob(
      c,
      cx + k * h * 0.06 + r() * 6,
      ct - h * (0.06 + k * 0.06),
      h * (0.055 + k * 0.022),
      h * (0.045 + k * 0.017),
      air(VALE.cloudLit),
      0.6 - k * 0.06,
    );
  c.beginPath();
  c.rect(cx - w * 0.055, ct, w * 0.11, rise * 0.8);
  grain(
    c,
    { x: cx - w * 0.06, y: ct, w: w * 0.12, h: rise * 0.8 },
    1.5,
    (tx, ty) => [
      ...air(
        tone(
          masonryAt(tx, ty, {
            course: h * 0.075,
            block: h * 0.12,
            seed,
            base: VALE.stoneShade,
          }),
          0.2 - ((tx - cx) / (w * 0.055)) * 0.2,
        ),
      ),
      255,
    ],
  );
  c.beginPath();
  c.rect(cx - w * 0.055, ct, w * 0.11, rise * 0.8);
  ink(c, 2.2, 0.8);
  c.beginPath();
  c.rect(cx - w * 0.07, ct - h * 0.035, w * 0.14, h * 0.05);
  c.fillStyle = css(air(tone(VALE.stone, 0.1)));
  c.fill();
  ink(c, 2.2, 0.8);
  // The front wall.
  c.beginPath();
  c.rect(x0, top, w, h);
  grain(c, { x: x0, y: top, w, h }, 1.5, wallAt(o));
  c.beginPath();
  c.rect(x0, top, w, h);
  ink(c, 2.6, 0.85);
  // Windows either side of the door: a lintel, shutters, a flower box.
  for (const d of [-1, 1]) {
    const { x: wx, y: wy, w: ww, h: wh } = windowOf(o, d);
    c.beginPath();
    c.rect(wx - ww / 2, wy, ww, wh);
    const pane = c.createLinearGradient(0, wy, 0, wy + wh);
    pane.addColorStop(0, css(air([58, 46, 52])));
    pane.addColorStop(1, css(air([122, 92, 70])));
    c.fillStyle = pane;
    c.fill();
    ink(c, 2.4, 0.85);
    c.beginPath();
    c.moveTo(wx, wy);
    c.lineTo(wx, wy + wh);
    c.moveTo(wx - ww / 2, wy + wh * 0.48);
    c.lineTo(wx + ww / 2, wy + wh * 0.48);
    c.lineWidth = pen(w * 0.016);
    c.strokeStyle = css(air(VALE.woodLit));
    c.stroke();
    for (const e of [-1, 1])
      shutterLeaf(c, o, {
        x: wx + e * ww * 0.78 - ww * 0.25,
        y: wy - 3,
        w: ww * 0.5,
        h: wh + 6,
        lit: -e,
      });
    timber(
      c,
      [
        [wx - ww * 0.72, wy + wh + h * 0.09],
        [wx - ww * 0.8, wy + wh + h * 0.02],
        [wx + ww * 0.8, wy + wh + h * 0.02],
        [wx + ww * 0.72, wy + wh + h * 0.09],
      ],
      seed + 9 + d,
      [1, 0],
    );
    for (let k = 0; k < 11; k++) {
      const fx = wx - ww * 0.72 + (k / 10) * ww * 1.44,
        fy = wy + wh + h * 0.012 - r() * h * 0.045;
      blob(c, fx, fy + 4, h * 0.03, h * 0.03, air(VALE.leaf), 1);
      c.beginPath();
      c.arc(fx, fy, h * 0.014, 0, Math.PI * 2);
      c.fillStyle = css(air(VALE.flowers[(seed + k) % VALE.flowers.length]));
      c.fill();
    }
  }
  // The door under its stone arch, a step before it.
  const { half: dw, high: dh } = doorOf(o);
  const door = (k: number) => doorway(c, o, k);
  door(1.3);
  grain(
    c,
    { x: x - dw * 1.4, y: y - dh - dw, w: dw * 2.8, h: dh + dw },
    1.5,
    (tx, ty) => {
      const a = Math.atan2(ty - (y - dh + dw), tx - x);
      const n = ty > y - dh + dw ? ty / (h * 0.1) : (a / Math.PI) * 9;
      const seam = ((n % 1) + 1) % 1;
      return [
        ...air(
          tone(
            VALE.stone,
            0.22 -
              (tx - x) / (dw * 7) +
              (hash01(Math.floor(n), seed) - 0.5) * 0.2 -
              (seam < 0.07 ? 0.4 : 0),
          ),
        ),
        255,
      ];
    },
  );
  door(1.3);
  ink(c, 2.2, 0.8);
  door(1);
  if (open) {
    const g = c.createLinearGradient(x - dw, 0, x + dw, 0);
    g.addColorStop(0, css(air([112, 78, 54])));
    g.addColorStop(1, css(air([56, 38, 36])));
    c.fillStyle = g;
    c.fill();
    ink(c, 2.4, 0.85);
    // The leaf, swung in against the east jamb.
    trace(c, [
      [x + dw, y],
      [x + dw, y - dh + dw * 0.6],
      [x + dw * 0.5, y - dh + dw * 0.42],
      [x + dw * 0.5, y - h * 0.03],
    ]);
    c.fillStyle = css(air(tone(paint, -0.25)));
    c.fill();
    ink(c, 2, 0.8);
  } else {
    shutDoor(c, o);
  }
  // The roof, hanging over the wall, bowed a little with age.
  const eave = top + h * 0.05,
    ridge = top - rise,
    over = w * 0.07;
  const slope = () => {
    c.beginPath();
    c.moveTo(x0 - over, eave);
    c.lineTo(x0 + w * 0.09, ridge);
    c.quadraticCurveTo(x, ridge + h * 0.05, x1 - w * 0.09, ridge);
    c.lineTo(x1 + over, eave);
    c.quadraticCurveTo(x, eave + h * 0.035, x0 - over, eave);
    c.closePath();
  };
  slope();
  grain(
    c,
    { x: x0 - over, y: ridge - 4, w: w + over * 2, h: eave - ridge + h * 0.06 },
    1.5,
    (tx, ty) => [
      ...air(
        tone(
          tileAt(tx - x0, ty - ridge, h * 0.095, seed, roof),
          0.14 - ((tx - x0) / w) * 0.22,
        ),
      ),
      255,
    ],
  );
  slope();
  ink(c, 2.8, 0.85);
  c.beginPath();
  c.moveTo(x0 + w * 0.08, ridge);
  c.quadraticCurveTo(x, ridge + h * 0.05, x1 - w * 0.08, ridge);
  c.lineCap = "round";
  c.lineWidth = pen(h * 0.1);
  c.strokeStyle = css(air(tone(roof, -0.55)));
  c.stroke();
  c.lineWidth = pen(h * 0.067);
  c.strokeStyle = css(air(tone(roof, 0.16)));
  c.stroke();
}
