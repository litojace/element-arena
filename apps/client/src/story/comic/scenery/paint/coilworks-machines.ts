/**
 * Coilworks' machines (chapter 7). The Conductor Ring's own props
 * (world-art/conductor-ring-parts.ts: tesla coils, transformers, cabinets)
 * stand here as the raid draws them; what the raid hasn't got is painted to
 * match: wires, poles, signal posts, levers, the Ring from afar.
 */
import type { Prop } from "../../../../world-art/conductor-ring-parts";
import { teslaCoil } from "../../../../world-art/conductor-ring-parts";
import { bloom, css, ink, inkCss, mix, pen, type Ctx, type RGB } from "./brush";
import { form, glowAt, plate, slab, underfoot } from "./coilworks-form";
import { COIL } from "./coilworks-palette";

type Pt = readonly [number, number];

/** One of the raid's props, its foot at (x, y), `k` of its size there. */
export function machine(
  c: Ctx,
  prop: Prop,
  x: number,
  y: number,
  k = 1,
  { glow = true } = {},
) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  prop.draw(c);
  if (glow) prop.glow?.(c);
  c.restore();
}

/**
 * The raid coil's own measures: its plinth's back edge, its lowest discs, and
 * the middle of its toroid's hole, with the cup and ball that stand there.
 */
const RAID_COIL = {
  plinthBack: -76,
  discs: [-53, -68],
  disc: 20.4,
  hole: -246,
  cup: { h: 7, foot: 10, top: 7.6 },
  ball: 9,
} as const;

/**
 * The raid's tesla coil at eye level, its foot at (x, y). The raid looks down
 * on its plinth; from here only a sliver of the plinth's top shows, so the
 * coil keeps the raid's column and stands on a plinth painted for this view.
 */
export function standingCoil(
  c: Ctx,
  x: number,
  y: number,
  k: number,
  seed: number,
  { glow = true } = {},
) {
  const half = 48 * k,
    front = 42 * k,
    deep = 15 * k,
    line = Math.min(2.4, 1 + k);
  plate(
    c,
    [
      [x - half * 0.9, y - front - deep],
      [x + half * 0.9, y - front - deep],
      [x + half, y - front],
      [x - half, y - front],
    ],
    COIL.steelLit,
    { line, brushed: "along", foot: 0.15 },
  );
  slab(c, x - half, y - front, half * 2, front, COIL.steel, {
    line,
    brushed: "along",
    foot: 0.4,
  });
  hazardBand(c, x - half, y - 13 * k, half * 2, 10 * k);
  for (const side of [-1, 1]) {
    c.beginPath();
    c.arc(x + side * half * 0.86, y - front + 7 * k, 1.9 * k, 0, Math.PI * 2);
    c.fillStyle = css(COIL.steelLit);
    c.fill();
    ink(c, line * 0.6);
  }
  const coil = teslaCoil(0, 0, seed);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.save();
  c.beginPath();
  c.rect(-400, -900, 800, 900 + RAID_COIL.plinthBack);
  c.rect(-8, RAID_COIL.plinthBack - 1, 16, 24);
  for (const at of RAID_COIL.discs) {
    c.moveTo(RAID_COIL.disc, at);
    c.ellipse(0, at + 0.6, RAID_COIL.disc, 8.2, 0, 0, Math.PI * 2);
  }
  c.clip();
  coil.draw(c);
  c.restore();
  dischargeBall(c, glow);
  if (glow) coil.glow?.(c);
  c.restore();
}

/**
 * The coil's ball, in the raid coil's own measures: seated in a steel cup
 * that stands in the toroid's hole (the raid draws it loose over the hole).
 * It shines only while the coil is live.
 */
export function dischargeBall(c: Ctx, live: boolean) {
  const { hole, cup, ball } = RAID_COIL;
  const top = hole - cup.h;
  plate(
    c,
    [
      [-cup.foot, hole + 2],
      [-cup.top, top],
      [cup.top, top],
      [cup.foot, hole + 2],
    ],
    COIL.steel,
    { line: 1.1, foot: 0.5, round: 0.7, grain: 0.2 },
  );
  const y = top - ball * 0.72;
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(0, y, ball, 0, Math.PI * 2);
    },
    { x: -ball, y: y - ball, w: ball * 2, h: ball * 2 },
    live ? COIL.westCore : mix(COIL.glassDark, COIL.steel, 0.35),
    { line: 1.1, grain: 0.1 },
  );
  bloom(
    c,
    -ball * 0.3,
    y - ball * 0.35,
    ball * (live ? 0.8 : 0.4),
    ball * (live ? 0.8 : 0.3),
    [255, 255, 255],
    live ? 0.95 : 0.4,
  );
}

/** A wire hung between two fixings, `sag` low in its middle. */
export function wire(
  c: Ctx,
  [x0, y0]: Pt,
  [x1, y1]: Pt,
  sag: number,
  w = 2.4,
  col: RGB = COIL.night,
) {
  const path = () => {
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1);
  };
  c.lineCap = "round";
  path();
  c.lineWidth = pen(w + 1.6);
  c.strokeStyle = inkCss(0.75);
  c.stroke();
  path();
  c.lineWidth = pen(w);
  c.strokeStyle = css(col);
  c.stroke();
}
/** Where a wire hung as above is at `t` of its way. */
export const onWire = (
  [x0, y0]: Pt,
  [x1, y1]: Pt,
  sag: number,
  t: number,
): Pt => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];

/** A stack of porcelain sheds, `n` of them, hanging or standing from (x, y). */
export function insulators(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  n: number,
  dir: 1 | -1 = 1,
  col: RGB = COIL.porcelain,
) {
  const step = r * 0.72;
  slab(
    c,
    x - r * 0.2,
    dir > 0 ? y : y - n * step,
    r * 0.4,
    n * step,
    COIL.iron,
    {
      line: 1.2,
      grain: 0,
    },
  );
  for (let i = 0; i < n; i++) {
    const cy = y + dir * step * (i + 0.55);
    form(
      c,
      (p) => {
        p.beginPath();
        p.ellipse(x, cy, r, r * 0.42, 0, 0, Math.PI * 2);
      },
      { x: x - r, y: cy - r * 0.42, w: r * 2, h: r * 0.84 },
      col,
      { line: 1.5, grain: 0, foot: 0.4 },
    );
  }
}

/** A steel pole with collars, its foot at (x, y). */
export function pole(c: Ctx, x: number, y: number, h: number, w: number) {
  slab(c, x - w / 2, y - h, w, h, COIL.steel, {
    line: 2,
    brushed: "upright",
    foot: 0.5,
    r: w * 0.2,
  });
  for (const t of [0.02, 0.34])
    slab(c, x - w * 0.8, y - h * t - w * 0.5, w * 1.6, w * 0.55, COIL.iron, {
      line: 1.8,
      grain: 0.2,
      r: w * 0.15,
    });
}

/** The tram's overhead wire on a bracket from a pole; `dir` its reach. */
export function catenaryPole(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  reach: number,
): Pt {
  const w = Math.max(6, h * 0.045);
  const top = y - h * 0.94;
  pole(c, x, y, h, w);
  // Its arm, and the stay that holds the arm up.
  c.beginPath();
  c.moveTo(x, y - h + w * 0.4);
  c.lineTo(x + reach, top);
  ink(c, w * 0.22 + 1.6);
  slab(
    c,
    Math.min(x, x + reach),
    top,
    Math.abs(reach),
    w * 0.42,
    COIL.steelLit,
    { line: 1.7, brushed: "along" },
  );
  insulators(c, x + reach * 0.92, top + w * 0.4, w * 0.5, 3);
  return [x + reach * 0.92, top + w * 1.5];
}

export type Aspect = "red" | "amber" | "blue" | "dark";
const ASPECTS: Record<Aspect, RGB> = {
  red: [255, 92, 76],
  amber: COIL.east,
  blue: COIL.west,
  dark: COIL.glassDark,
};

/** A railway signal: a post, a hooded head with two lamps, a ladder. */
export function signalPost(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  lamps: readonly [Aspect, Aspect],
) {
  const w = h * 0.05;
  // The ladder up its back.
  for (const dx of [w * 1.3, w * 3.1]) {
    c.beginPath();
    c.moveTo(x + dx, y);
    c.lineTo(x + dx, y - h * 0.7);
    ink(c, 2.6, 0.9);
  }
  for (let k = 1; k < 13; k++) {
    c.beginPath();
    c.moveTo(x + w * 1.3, y - (h * 0.7 * k) / 13);
    c.lineTo(x + w * 3.1, y - (h * 0.7 * k) / 13);
    ink(c, 2, 0.85);
  }
  pole(c, x, y, h * 0.74, w);
  const hw = h * 0.17,
    hh = h * 0.32,
    top = y - h;
  slab(c, x - hw / 2, top, hw, hh, COIL.steelDeep, { r: hw * 0.45, line: 2.4 });
  lamps.forEach((aspect, i) => {
    const ly = top + hh * (0.29 + i * 0.42),
      r = hw * 0.25;
    const lit = aspect !== "dark";
    c.beginPath();
    c.arc(x, ly, r, 0, Math.PI * 2);
    const g = c.createRadialGradient(x, ly, 0, x, ly, r);
    g.addColorStop(
      0,
      css(lit ? mix(ASPECTS[aspect], [255, 255, 255], 0.7) : COIL.glassDark),
    );
    g.addColorStop(1, css(ASPECTS[aspect]));
    c.fillStyle = g;
    c.fill();
    ink(c, 1.8);
    // Its hood, a peak over the glass.
    c.beginPath();
    c.arc(x, ly, r * 1.32, Math.PI * 1.02, Math.PI * 1.98);
    ink(c, 5, 0.95);
    if (lit) glowAt(c, x, ly, r * 1.2, ASPECTS[aspect], 0.8);
  });
}

/** The switch's box: a lit lid, a front and a shaded side, bolted together. */
function switchBox(c: Ctx, x: number, y: number, s: number) {
  const left = x - s * 0.24,
    right = x + s * 0.24,
    top = y - s * 0.5;
  const back = s * 0.075,
    up = s * 0.085;
  plate(
    c,
    [
      [right, top],
      [right + back, top - up],
      [right + back, y - up],
      [right, y],
    ],
    COIL.steelDeep,
    { line: 2.6, brushed: "along", round: 0.4, foot: 0.5 },
  );
  plate(
    c,
    [
      [left, top],
      [left + back, top - up],
      [right + back, top - up],
      [right, top],
    ],
    COIL.steelLit,
    { line: 2.6, brushed: "along", round: 0.5, foot: 0 },
  );
  slab(c, left, top, s * 0.48, s * 0.5, COIL.steel, {
    line: 2.6,
    brushed: "along",
  });
  // The lid's light caught along the front's top edge.
  c.fillStyle = css(COIL.steelLit, 0.7);
  c.fillRect(left + s * 0.012, top + s * 0.012, s * 0.456, s * 0.012);
  hazardBand(c, left, y - s * 0.12, s * 0.48, s * 0.09);
  // The cover round the slot, and its four bolts.
  slab(c, x - s * 0.205, y - s * 0.465, s * 0.41, s * 0.12, COIL.steelLit, {
    r: s * 0.02,
    line: 1.8,
    brushed: "along",
  });
  for (const bx of [-0.19, 0.19])
    for (const by of [-0.28, -0.17]) {
      c.beginPath();
      c.arc(x + s * bx, y + s * by, s * 0.014, 0, Math.PI * 2);
      c.fillStyle = css(COIL.steelLit);
      c.fill();
      ink(c, 1.4);
    }
}

/**
 * A district switch: a copper lever as tall as a person on a slotted box.
 * `thrown` leans it right, waiting leans it left.
 */
export function switchLever(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  thrown: boolean,
) {
  const a = (thrown ? 1 : -1) * 0.5;
  const slot = { x: x - s * 0.17, y: y - s * 0.44, w: s * 0.34, h: s * 0.07 };
  const lip = slot.y + slot.h;
  // It turns on a pin well inside the box, below the slot's lip.
  const px = x - Math.sin(a) * s * 0.1,
    py = lip + s * 0.06;
  const tip: Pt = [px + Math.sin(a) * s * 0.72, py - Math.cos(a) * s * 0.72];
  const nx = Math.cos(a) * s * 0.035,
    ny = Math.sin(a) * s * 0.035;
  switchBox(c, x, y, s);
  // The slot it swings in.
  slab(c, slot.x, slot.y, slot.w, slot.h, COIL.night, {
    r: s * 0.035,
    line: 1.6,
    grain: 0,
  });
  // The slot's lip hides its foot, and the dark inside climbs up it.
  c.save();
  c.beginPath();
  c.rect(x - s, y - s * 2, s * 2, lip - (y - s * 2));
  c.clip();
  plate(
    c,
    [
      [px - nx * 1.3, py - ny * 1.3],
      [tip[0] - nx, tip[1] - ny],
      [tip[0] + nx, tip[1] + ny],
      [px + nx * 1.3, py + ny * 1.3],
    ],
    COIL.copper,
    { line: 2.4, brushed: "upright", foot: 0.45 },
  );
  const dark = c.createLinearGradient(0, slot.y, 0, lip);
  dark.addColorStop(0, css(COIL.night, 0));
  dark.addColorStop(1, css(COIL.night, 0.95));
  c.fillStyle = dark;
  c.fillRect(slot.x + slot.h / 2, slot.y, slot.w - slot.h, slot.h);
  c.restore();
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(tip[0], tip[1], s * 0.075, 0, Math.PI * 2);
    },
    { x: tip[0] - s * 0.08, y: tip[1] - s * 0.08, w: s * 0.16, h: s * 0.16 },
    COIL.copperLit,
    { line: 2.4, grain: 0.2 },
  );
}

/** Black and yellow stripes, worn, across a box. */
export function hazardBand(c: Ctx, x: number, y: number, w: number, h: number) {
  slab(c, x, y, w, h, COIL.hazard, {
    line: 1.6,
    grain: 0.8,
    round: 0.6,
    foot: 0.2,
    pattern: (p) => {
      p.fillStyle = css(COIL.hazardDark, 0.92);
      for (let s = -h; s < w + h; s += h * 1.7) {
        p.beginPath();
        p.moveTo(x + s, y + h);
        p.lineTo(x + s + h * 0.85, y + h);
        p.lineTo(x + s + h * 1.85, y);
        p.lineTo(x + s + h, y);
        p.closePath();
        p.fill();
      }
    },
  });
}

/** A rounded rail of copper on porcelain, the Ring's barrier, along y. */
export function copperBarrier(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  posts: number,
) {
  slab(c, x, y - h * 0.62, w, h * 0.62, COIL.steel, {
    brushed: "along",
    line: 2.2,
    foot: 0.5,
    round: 0.6,
    pattern: (p) => {
      // Riveted plates.
      for (let k = 1; k < posts * 2; k++) {
        const px = x + (w * k) / (posts * 2);
        p.beginPath();
        p.moveTo(px, y - h * 0.62);
        p.lineTo(px, y);
        ink(p, 1.4, 0.5);
      }
    },
  });
  for (let k = 0; k <= posts; k++)
    insulators(
      c,
      x + h * 0.2 + ((w - h * 0.4) * k) / posts,
      y - h * 0.6,
      h * 0.13,
      2,
      -1,
    );
  slab(c, x - h * 0.1, y - h, w + h * 0.2, h * 0.24, COIL.copper, {
    brushed: "along",
    line: 2.4,
    r: h * 0.12,
    round: 0.8,
    pattern: (p) => {
      p.fillStyle = css(COIL.copperLit, 0.75);
      p.fillRect(x - h * 0.1, y - h * 0.95, w + h * 0.2, h * 0.05);
    },
  });
}

/**
 * The Conductor Ring from afar: its deck `w` wide on a stepped rise, a coil
 * at each corner (`live`: sparking), the stair up its south face. (x, y) is
 * the middle of the deck's near edge.
 */
export function ringFromAfar(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  far = 0.2,
  { live = true } = {},
) {
  const k = w / 560;
  const d = 62 * k;
  // The rise: three plated terraces, each wider and lower.
  const steps: [number, number, number][] = [
    [1.62, 128, 74],
    [1.34, 70, 64],
    [1.12, 14, 62],
  ];
  for (const [i, [wide, down, tall]] of steps.entries()) {
    const half = (w / 2) * wide;
    const top = y + down * k,
      foot = top + tall * k;
    plate(
      c,
      [
        [x - half * 0.95, top],
        [x + half * 0.95, top],
        [x + half * 1.04, foot],
        [x - half * 1.04, foot],
      ],
      i === 0 ? COIL.iron : COIL.slate,
      {
        far,
        seed: 3 + i,
        foot: 0.6,
        pattern: (p) => {
          for (let q = -9; q <= 9; q++) {
            p.beginPath();
            p.moveTo(x + (q / 9.5) * half * 0.95, top);
            p.lineTo(x + (q / 9.5) * half * 1.04, foot);
            ink(p, 1.4, 0.35);
          }
          p.fillStyle = css(COIL.steelLit, 0.35);
          p.fillRect(x - half * 1.04, top, half * 2.08, 3 * k);
        },
      },
    );
    // A row of small working lamps along each terrace.
    for (let q = -4; q <= 4; q++) {
      if (!q) continue;
      const lx = x + (q / 4.6) * half * 0.94,
        ly = top + tall * k * 0.4;
      c.beginPath();
      c.arc(lx, ly, 2.6 * k, 0, Math.PI * 2);
      c.fillStyle = css(COIL.glassCore, 0.95);
      c.fill();
      bloom(c, lx, ly, 15 * k, 13 * k, COIL.glassLit, 0.45);
    }
  }
  // Coils at the back corners, the back rail, the deck, then the front.
  const coil = (dx: number, dy: number, s: number, seed: number) =>
    standingCoil(c, x + dx * w, y + dy, s * k, seed, { glow: live });
  coil(-0.4, -d + 6 * k, 0.52, 3);
  coil(0.4, -d + 6 * k, 0.52, 9);
  copperBarrier(c, x - w * 0.42, y - d, w * 0.84, 20 * k, 6);
  plate(
    c,
    [
      [x - w * 0.43, y - d],
      [x + w * 0.43, y - d],
      [x + w * 0.52, y],
      [x - w * 0.52, y],
    ],
    COIL.steel,
    {
      far: far * 0.5,
      brushed: "along",
      foot: 0.1,
      pattern: (p) => {
        bloom(p, x, y - d * 0.5, w * 0.34, d * 0.42, COIL.westCore, 0.35);
        p.beginPath();
        p.ellipse(x, y - d * 0.5, w * 0.26, d * 0.3, 0, 0, Math.PI * 2);
        p.lineWidth = pen(4 * k);
        p.strokeStyle = css(COIL.copperLit, 0.8);
        p.stroke();
      },
    },
  );
  copperBarrier(c, x - w * 0.52, y + 12 * k, w * 1.04, 28 * k, 8);
  coil(-0.5, 16 * k, 0.72, 5);
  coil(0.5, 16 * k, 0.72, 14);
  // The south stair, lit at its foot.
  const run = 200 * k;
  plate(
    c,
    [
      [x - 26 * k, y + 12 * k],
      [x + 26 * k, y + 12 * k],
      [x + 52 * k, y + run],
      [x - 52 * k, y + run],
    ],
    COIL.steelLit,
    {
      far,
      round: 0.6,
      foot: 0.45,
      pattern: (p) => {
        for (let q = 0; q < 17; q++) {
          const t = (q / 17) ** 1.1;
          p.fillStyle = css(COIL.night, 0.42);
          p.fillRect(
            x - 60 * k,
            y + 12 * k + (run - 12 * k) * t,
            120 * k,
            4 * k * (0.6 + t),
          );
        }
      },
    },
  );
}

/** A thing's soft shade straight under it, on a wet floor. */
export const feet = (
  s: Ctx,
  at: readonly (readonly [number, number, number])[],
) => at.forEach(([x, y, w]) => underfoot(s, x, y, w));
