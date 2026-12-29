/**
 * Sparkside's houses (chapter 7): brick and plate under copper roofs, with
 * coil chimneys, round windows and pipes down their fronts. A house is dark
 * or lit from within (coilworks-palette.ts, Power), and its door and awning
 * wear its half's color: blue in the west, yellow in the east.
 */
import {
  bloom,
  css,
  hash01,
  ink,
  mix,
  pen,
  rng,
  type Ctx,
  type RGB,
} from "./brush";
import { form, glowAt, plate, slab, type FormLook } from "./coilworks-form";
import { insulators } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";

export type Roof = "vault" | "gable" | "flat" | "spool";
export interface House {
  x: number;
  /** The ground its front stands on. */
  y: number;
  /** Its front's width; heights follow it. */
  s: number;
  /** Storeys. */
  floors: 1 | 2 | 3;
  roof: Roof;
  wall: "slate" | "plum" | "rust" | "teal" | "stucco";
  side: "west" | "east";
  seed: number;
  far?: number;
}

const storey = (s: number) => s * 0.46;
const wallTop = (h: House) => h.y - h.floors * storey(h.s) - h.s * 0.06;
/** How much of its roof shows over the front, from above. */
const DEEP = 0.34;
export const accent = (side: House["side"]) =>
  side === "west" ? COIL.west : COIL.east;

export function house(c: Ctx, h: House, lit: boolean) {
  const { x, y, s, seed, far = 0 } = h;
  const top = wallTop(h);
  const look: FormLook = { far, seed, foot: lit ? 0.25 : 0.55 };
  roofBehind(c, h, look);
  slab(c, x - s / 2, top, s, y - top, wallTone(COIL[h.wall], lit), {
    ...look,
    pattern: (p) => brickwork(p, h, top),
  });
  // Its corners: riveted steel, up to a gutter.
  for (const side of [-1, 1])
    slab(c, x + side * s * 0.47 - s * 0.03, top, s * 0.06, y - top, COIL.iron, {
      ...look,
      line: 1.5,
      brushed: "upright",
    });
  windows(c, h, top, lit);
  doorway(c, h, lit);
  downpipe(c, h, top);
  if (h.roof === "vault") gableEnd(c, h, look, lit);
  gutter(c, h, top, look);
  if (lit) spill(c, h);
}

const wallTone = (col: RGB, lit: boolean) =>
  lit ? mix(col, COIL.glassLit, 0.14) : mix(col, COIL.night, 0.34);

/** Courses of brick, a few of them paler, a few missing their edge. */
function brickwork(c: Ctx, h: House, top: number) {
  const { x, y, s, seed } = h;
  const bh = Math.max(4.4, s * 0.034),
    bw = bh * 2.6;
  for (let row = 0; row * bh < y - top; row++) {
    const by = top + row * bh;
    c.fillStyle = css(COIL.mortar, 0.42);
    c.fillRect(x - s / 2, by, s, bh * 0.16);
    for (let k = -1; k * bw < s; k++) {
      const bx = x - s / 2 + (k + (row % 2) * 0.5) * bw;
      const n = hash01(row * 57 + k, seed);
      c.fillStyle = css(COIL.mortar, 0.34);
      c.fillRect(bx, by, bh * 0.16, bh);
      if (n > 0.8) {
        c.fillStyle = css(n > 0.9 ? COIL.steelLit : COIL.night, 0.2);
        c.fillRect(bx + bh * 0.16, by + bh * 0.16, bw - bh * 0.16, bh * 0.84);
      }
    }
  }
}

function roofTone(h: House): RGB {
  const roofs = [COIL.copper, COIL.verdigris, COIL.steel, COIL.copperDeep];
  return roofs[h.seed % roofs.length];
}

/** The roof as seen from in front and above, behind the wall's top edge. */
function roofBehind(c: Ctx, h: House, look: FormLook) {
  const { x, s, seed } = h;
  const top = wallTop(h);
  const col = roofTone(h);
  const deep = s * DEEP;
  const ribs =
    (n: number, x0: number, x1: number, dx: number, y1: number) => (p: Ctx) => {
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        p.beginPath();
        p.moveTo(x0 + (x1 - x0) * t, top);
        p.lineTo(x0 + dx + (x1 - x0 - dx * 2) * t, y1);
        ink(p, 1.6, 0.4);
        p.beginPath();
        p.moveTo(x0 + (x1 - x0) * t + 3, top);
        p.lineTo(x0 + dx + (x1 - x0 - dx * 2) * t + 3, y1);
        p.lineWidth = pen(1.6);
        p.strokeStyle = css(COIL.steelLit, 0.28);
        p.stroke();
      }
    };
  if (h.roof === "gable") {
    chimney(c, x + s * 0.27, top - deep * 1.05, s, look);
    plate(
      c,
      [
        [x - s * 0.56, top + s * 0.03],
        [x - s * 0.44, top - deep * 1.35],
        [x + s * 0.44, top - deep * 1.35],
        [x + s * 0.56, top + s * 0.03],
      ],
      col,
      {
        ...look,
        foot: 0.2,
        pattern: ribs(
          9,
          x - s * 0.56,
          x + s * 0.56,
          s * 0.12,
          top - deep * 1.35,
        ),
      },
    );
    slab(c, x - s * 0.46, top - deep * 1.4, s * 0.92, s * 0.05, COIL.iron, {
      ...look,
      line: 1.8,
      r: 3,
    });
  } else if (h.roof === "flat") {
    plate(
      c,
      [
        [x - s * 0.5, top],
        [x - s * 0.45, top - deep * 0.7],
        [x + s * 0.45, top - deep * 0.7],
        [x + s * 0.5, top],
      ],
      COIL.cinder,
      { ...look, foot: 0 },
    );
    tank(c, x - s * 0.2, top - deep * 0.22, s * 0.34, look);
    mast(c, x + s * 0.3, top - deep * 0.3, s * 0.62);
  } else if (h.roof === "spool") {
    spoolTower(c, x, top, s, look, seed);
  } else {
    // The far end of the barrel, then its length toward us.
    chimney(c, x - s * 0.3, top - deep * 0.9, s, look);
    form(
      c,
      (p) => {
        const r = s * 0.53;
        p.beginPath();
        p.moveTo(x - r, top + s * 0.02);
        p.lineTo(x - r * 0.9, top - deep);
        p.bezierCurveTo(
          x - r * 0.84,
          top - deep - r * 0.86,
          x + r * 0.84,
          top - deep - r * 0.86,
          x + r * 0.9,
          top - deep,
        );
        p.lineTo(x + r, top + s * 0.02);
        p.closePath();
      },
      { x: x - s * 0.54, y: top - s * 0.95, w: s * 1.08, h: s },
      col,
      { ...look, foot: 0.2 },
    );
  }
}

/** A vault's front: the arch over the wall, its ribs, a round window. */
function gableEnd(c: Ctx, h: House, look: FormLook, lit: boolean) {
  const { x, s } = h;
  const top = wallTop(h);
  const arch = (p: Ctx, r: number) => {
    p.beginPath();
    p.moveTo(x - r, top + s * 0.02);
    p.bezierCurveTo(
      x - r * 0.96,
      top - r * 0.94,
      x + r * 0.96,
      top - r * 0.94,
      x + r,
      top + s * 0.02,
    );
    p.closePath();
  };
  const box = { x: x - s * 0.55, y: top - s * 0.42, w: s * 1.1, h: s * 0.44 };
  form(c, (p) => arch(p, s * 0.53), box, roofTone(h), { ...look, line: 2.4 });
  form(c, (p) => arch(p, s * 0.44), box, wallTone(COIL[h.wall], lit), {
    ...look,
    line: 1.6,
    pattern: (p) => brickwork(p, { ...h, y: top + s * 0.02 }, top - s * 0.42),
  });
  porthole(c, x, top - s * 0.13, s * 0.105, lit, h);
}

function gutter(c: Ctx, h: House, top: number, look: FormLook) {
  const { x, s } = h;
  slab(c, x - s * 0.54, top - s * 0.012, s * 1.08, s * 0.05, COIL.copperDeep, {
    ...look,
    brushed: "along",
    line: 2,
    foot: 0,
    r: s * 0.02,
  });
}

/** Glass: warm and lit from inside, or dark with the sky's light in it. */
function glass(
  c: Ctx,
  path: (p: Ctx) => void,
  box: { x: number; y: number; w: number; h: number },
  lit: boolean,
) {
  path(c);
  if (lit) {
    const cx = box.x + box.w / 2,
      cy = box.y + box.h * 0.62;
    const g = c.createRadialGradient(
      cx,
      cy,
      0,
      cx,
      cy,
      Math.max(box.w, box.h) * 0.8,
    );
    g.addColorStop(0, css(COIL.glassCore));
    g.addColorStop(1, css(COIL.glassLit));
    c.fillStyle = g;
  } else {
    const g = c.createLinearGradient(
      box.x,
      box.y,
      box.x + box.w,
      box.y + box.h,
    );
    g.addColorStop(0, css(mix(COIL.glassDark, COIL.west, 0.4)));
    g.addColorStop(0.45, css(COIL.glassDark));
    g.addColorStop(1, css(mix(COIL.glassDark, COIL.east, 0.14)));
    c.fillStyle = g;
  }
  c.fill();
  path(c);
  ink(c, 1.8);
}

function porthole(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  lit: boolean,
  h: House,
) {
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(x, y, r * 1.26, 0, Math.PI * 2);
    },
    { x: x - r * 1.3, y: y - r * 1.3, w: r * 2.6, h: r * 2.6 },
    COIL.copper,
    { line: 1.6, grain: 0.2, far: h.far },
  );
  glass(
    c,
    (p) => {
      p.beginPath();
      p.arc(x, y, r, 0, Math.PI * 2);
    },
    { x: x - r, y: y - r, w: r * 2, h: r * 2 },
    lit,
  );
  c.beginPath();
  c.moveTo(x - r, y);
  c.lineTo(x + r, y);
  c.moveTo(x, y - r);
  c.lineTo(x, y + r);
  ink(c, 1.6, 0.75);
}

function windows(c: Ctx, h: House, top: number, lit: boolean) {
  const { x, y, s, floors, seed } = h;
  const r = rng(seed * 13 + 5);
  const st = storey(s);
  const cols = s > 150 ? 3 : 2;
  for (let f = 0; f < floors; f++) {
    const wy = y - st * f - st * 0.8;
    for (let k = 0; k < cols; k++) {
      // The ground floor keeps its door's place.
      if (f === 0 && k === doorCol(h, cols)) continue;
      const wx = x + ((k + 0.5) / cols - 0.5) * s * 0.88;
      const w = (s * 0.5) / cols,
        hh = st * 0.52;
      // Someone is always already in bed.
      const on = lit && r() > 0.12;
      slab(
        c,
        wx - w / 2 - s * 0.018,
        wy - s * 0.018,
        w + s * 0.036,
        hh + s * 0.036,
        COIL.steelDeep,
        {
          line: 1.7,
          grain: 0.2,
          far: h.far,
          r: 3,
        },
      );
      const box = { x: wx - w / 2, y: wy, w, h: hh };
      glass(
        c,
        (p) => {
          p.beginPath();
          p.roundRect(box.x, box.y, w, hh, 2);
        },
        box,
        on,
      );
      if (on && r() > 0.45) curtains(c, box, seed + k);
      c.beginPath();
      c.moveTo(wx, wy);
      c.lineTo(wx, wy + hh);
      c.moveTo(wx - w / 2, wy + hh * 0.42);
      c.lineTo(wx + w / 2, wy + hh * 0.42);
      ink(c, 1.7, 0.85);
      slab(
        c,
        wx - w * 0.6,
        wy + hh + s * 0.012,
        w * 1.2,
        s * 0.026,
        COIL.steel,
        {
          line: 1.4,
          grain: 0,
          far: h.far,
        },
      );
    }
  }
  void top;
}

function curtains(
  c: Ctx,
  b: { x: number; y: number; w: number; h: number },
  seed: number,
) {
  const col = [COIL.rust, COIL.teal, COIL.plum][seed % 3];
  c.fillStyle = css(mix(col, COIL.glassLit, 0.35), 0.85);
  for (const side of [0, 1]) {
    const x0 = b.x + side * b.w,
      d = side ? -1 : 1;
    c.beginPath();
    c.moveTo(x0, b.y);
    c.lineTo(x0 + d * b.w * 0.36, b.y);
    c.quadraticCurveTo(
      x0 + d * b.w * 0.3,
      b.y + b.h * 0.6,
      x0 + d * b.w * 0.12,
      b.y + b.h,
    );
    c.lineTo(x0, b.y + b.h);
    c.closePath();
    c.fill();
  }
}

const doorCol = (h: House, cols: number) => h.seed % cols;

function doorway(c: Ctx, h: House, lit: boolean) {
  const { x, y, s, side } = h;
  const cols = s > 150 ? 3 : 2;
  const dx = x + ((doorCol(h, cols) + 0.5) / cols - 0.5) * s * 0.88;
  const w = Math.min(s * 0.22, storey(s) * 0.5),
    hh = storey(s) * 0.76;
  const far = h.far;
  slab(
    c,
    dx - w * 0.6,
    y - hh - w * 0.1,
    w * 1.2,
    hh + w * 0.1,
    COIL.steelDeep,
    { line: 1.8, far, r: 2 },
  );
  slab(
    c,
    dx - w / 2,
    y - hh,
    w,
    hh,
    mix(accent(side), COIL.night, lit ? 0.42 : 0.6),
    {
      line: 1.7,
      far,
      grain: 0.5,
      brushed: "upright",
      pattern: (p) => {
        for (const t of [0.12, 0.56]) {
          p.beginPath();
          p.rect(dx - w * 0.32, y - hh * (1 - t), w * 0.64, hh * 0.32);
          ink(p, 1.4, 0.45);
        }
      },
    },
  );
  c.beginPath();
  c.arc(dx + w * 0.34, y - hh * 0.46, Math.max(1.5, w * 0.06), 0, Math.PI * 2);
  c.fillStyle = css(COIL.copperLit);
  c.fill();
  // An awning in the half's color, and a caged lamp over it.
  const aw = w * 1.7,
    ay = y - hh - w * 0.12;
  plate(
    c,
    [
      [dx - aw * 0.42, ay - w * 0.3],
      [dx + aw * 0.42, ay - w * 0.3],
      [dx + aw * 0.54, ay + w * 0.1],
      [dx - aw * 0.54, ay + w * 0.1],
    ],
    mix(accent(side), COIL.night, lit ? 0.22 : 0.5),
    {
      line: 1.8,
      far,
      pattern: (p) => {
        p.fillStyle = css(COIL.cream, lit ? 0.6 : 0.24);
        for (let k = -2; k <= 2; k += 2) {
          p.beginPath();
          p.moveTo(dx + (k - 0.5) * aw * 0.16, ay - w * 0.3);
          p.lineTo(dx + (k + 0.5) * aw * 0.16, ay - w * 0.3);
          p.lineTo(dx + (k + 0.5) * aw * 0.21, ay + w * 0.1);
          p.lineTo(dx + (k - 0.5) * aw * 0.21, ay + w * 0.1);
          p.closePath();
          p.fill();
        }
      },
    },
  );
  const step = w * 1.4;
  slab(c, dx - step / 2, y - s * 0.02, step, s * 0.035, COIL.steel, {
    line: 1.6,
    far,
    grain: 0.3,
  });
}

/** A drainpipe with a bend and brackets, on the side away from the door. */
function downpipe(c: Ctx, h: House, top: number) {
  const { x, y, s, seed } = h;
  const px = x + (seed % 2 ? 1 : -1) * s * 0.4,
    w = s * 0.034;
  slab(c, px - w / 2, top, w, y - top, COIL.copper, {
    line: 1.5,
    brushed: "upright",
    far: h.far,
  });
  for (const t of [0.2, 0.55, 0.86])
    slab(c, px - w * 0.9, top + (y - top) * t, w * 1.8, w * 0.6, COIL.iron, {
      line: 1.3,
      grain: 0,
      far: h.far,
    });
}

/** A chimney of stacked porcelain, as the coils wear: Sparkside's own. */
function chimney(c: Ctx, x: number, y: number, s: number, look: FormLook) {
  slab(c, x - s * 0.075, y - s * 0.2, s * 0.15, s * 0.34, COIL.rust, {
    ...look,
    line: 1.8,
  });
  insulators(
    c,
    x,
    y - s * 0.19,
    s * 0.09,
    3,
    -1,
    mix(COIL.porcelain, COIL.haze, look.far ?? 0),
  );
}

/** A small riveted water tank on legs. */
function tank(c: Ctx, x: number, y: number, s: number, look: FormLook) {
  for (const dx of [-0.36, 0.36]) {
    c.beginPath();
    c.moveTo(x + dx * s, y);
    c.lineTo(x + dx * s * 0.9, y - s * 0.4);
    ink(c, 4, 0.9);
  }
  slab(c, x - s * 0.42, y - s * 1.1, s * 0.84, s * 0.74, COIL.verdigris, {
    ...look,
    r: s * 0.06,
    line: 2,
    pattern: (p) => {
      for (const t of [0.25, 0.75]) {
        p.beginPath();
        p.moveTo(x - s * 0.42, y - s * (1.1 - 0.74 * t));
        p.lineTo(x + s * 0.42, y - s * (1.1 - 0.74 * t));
        ink(p, 1.6, 0.5);
      }
    },
  });
  plate(
    c,
    [
      [x - s * 0.48, y - s * 1.08],
      [x, y - s * 1.36],
      [x + s * 0.48, y - s * 1.08],
    ],
    COIL.copper,
    { ...look, line: 2 },
  );
}

/** A lightning rod: thin, stayed, a small copper ball at its tip. */
export function mast(c: Ctx, x: number, y: number, h: number) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - h);
  ink(c, 3.6, 0.95);
  c.beginPath();
  c.moveTo(x - h * 0.16, y);
  c.lineTo(x, y - h * 0.5);
  c.lineTo(x + h * 0.16, y);
  ink(c, 1.4, 0.7);
  for (const t of [0.62, 0.78]) {
    c.beginPath();
    c.moveTo(x - h * 0.09, y - h * t);
    c.lineTo(x + h * 0.09, y - h * t);
    ink(c, 2, 0.9);
  }
  c.beginPath();
  c.arc(x, y - h, Math.max(2.4, h * 0.03), 0, Math.PI * 2);
  c.fillStyle = css(COIL.copperLit);
  c.fill();
  ink(c, 1.4);
}

/** A roof that is a giant copper winding under a steel cap. */
function spoolTower(
  c: Ctx,
  x: number,
  top: number,
  s: number,
  look: FormLook,
  seed: number,
) {
  const w = s * 0.5,
    hh = s * 0.36;
  const y0 = top - s * 0.05;
  slab(c, x - s * 0.44, y0 - s * 0.05, s * 0.88, s * 0.12, COIL.steel, {
    ...look,
    r: 4,
    line: 2,
  });
  slab(c, x - w / 2, y0 - hh, w, hh, COIL.copper, {
    ...look,
    seed,
    grain: 0.2,
    foot: 0.2,
    pattern: (p) => {
      for (let k = 0; k * 7 < hh; k++) {
        p.beginPath();
        p.ellipse(x, y0 - k * 7, w / 2, 5, 0, 0, Math.PI);
        ink(p, 2, 0.5);
        p.beginPath();
        p.ellipse(x, y0 - k * 7 - 3, w / 2, 5, 0, 0.2, Math.PI - 0.2);
        p.lineWidth = pen(1.8);
        p.strokeStyle = css(COIL.copperLit, 0.55);
        p.stroke();
      }
    },
  });
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(x, y0 - hh, s * 0.34, s * 0.09, 0, 0, Math.PI * 2);
    },
    { x: x - s * 0.34, y: y0 - hh - s * 0.09, w: s * 0.68, h: s * 0.18 },
    COIL.steelLit,
    { ...look, line: 2.2, brushed: "along" },
  );
  mast(c, x, y0 - hh - s * 0.03, s * 0.42);
}

/** What a lit house gives the street: its windows' bloom and a pool. */
function spill(c: Ctx, h: House) {
  const { x, y, s, floors } = h;
  const mid = y - (floors * storey(s)) / 2;
  bloom(c, x, mid, s * 0.78, floors * storey(s) * 0.7, COIL.glassLit, 0.13);
  bloom(c, x, y + s * 0.05, s * 0.6, s * 0.12, COIL.glassLit, 0.36);
}

/** A street lamp: a globe on an iron crook, in its half's light. */
export function streetLamp(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  side: House["side"],
  lit: boolean,
  dir: -1 | 1 = 1,
) {
  slab(c, x - h * 0.022, y - h * 0.84, h * 0.044, h * 0.84, COIL.iron, {
    line: 1.9,
    brushed: "upright",
  });
  slab(c, x - h * 0.05, y - h * 0.09, h * 0.1, h * 0.09, COIL.iron, {
    line: 1.8,
    r: 2,
  });
  c.beginPath();
  c.moveTo(x, y - h * 0.8);
  c.bezierCurveTo(
    x,
    y - h * 1.05,
    x + dir * h * 0.2,
    y - h * 1.05,
    x + dir * h * 0.2,
    y - h * 0.86,
  );
  ink(c, h * 0.04 + 2.4, 0.95);
  const lx = x + dir * h * 0.2,
    ly = y - h * 0.76,
    r = h * 0.075;
  const col = accent(side);
  c.beginPath();
  c.arc(lx, ly, r, 0, Math.PI * 2);
  const g = c.createRadialGradient(lx, ly, 0, lx, ly, r);
  g.addColorStop(0, css(lit ? [255, 255, 255] : COIL.glassDark));
  g.addColorStop(
    1,
    css(
      lit
        ? mix(col, [255, 255, 255], 0.3)
        : mix(COIL.glassDark, COIL.steel, 0.4),
    ),
  );
  c.fillStyle = g;
  c.fill();
  ink(c, 1.8);
  slab(c, lx - r * 0.7, ly - r * 1.35, r * 1.4, r * 0.5, COIL.iron, {
    line: 1.6,
    r: 2,
    grain: 0,
  });
  if (lit) glowAt(c, lx, ly, r * 1.3, col, 0.9);
}
