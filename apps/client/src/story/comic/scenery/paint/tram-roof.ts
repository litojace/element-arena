/**
 * On top of Coilworks' tram (chapter 7, after stage 4): its curved roof with
 * the running boards down it, its vents, and the trolley pole up to the wire,
 * where Old Ampere is stuck by its crown. Dark, then lit once it has power.
 */
import { FRAME } from "../vale-frame";
import { bloom, css, ink, mix, pen, type Ctx } from "./brush";
import {
  form,
  glowAt,
  plate,
  slab,
  stormShade,
  underfoot,
} from "./coilworks-form";
import { layer } from "./coilworks-frame";
import { insulators } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import { spark } from "./coilworks-spark";
import type { ScenerySet } from "./scene-picture";

const { h: H } = FRAME;
type Pt = readonly [number, number];

/** The roof: its ends, its far edge, its ridge and its near eave. */
const ROOF = { x0: 560, x1: 3040, far: 640, eave: 826 } as const;
const MID = (ROOF.x0 + ROOF.x1) / 2;
/** The pole's swivel on the roof, and its wheel on the wire (coilworks-stop.ts). */
const SWIVEL: Pt = [2190, 704];
const WHEEL: Pt = [2570, 208];
/** The windows' tops under the eave, and the lamps at its two shoulders. */
const PANES = Array.from({ length: 9 }, (_, k) => ROOF.x0 + 170 + k * 246);
const PANE = { y: 868, w: 172 } as const;
const LAMPS: readonly Pt[] = [
  [ROOF.x0 + 70, 800],
  [ROOF.x1 - 70, 800],
];

/** The roof's outline: flat along, rounded down at both ends. */
const roofPath = (p: Ctx) => {
  const { x0, x1, far, eave } = ROOF;
  p.beginPath();
  p.moveTo(x0, eave);
  p.bezierCurveTo(x0 + 6, far + 70, x0 + 90, far, x0 + 260, far);
  p.lineTo(x1 - 260, far);
  p.bezierCurveTo(x1 - 90, far, x1 - 6, far + 70, x1, eave);
  p.closePath();
};

/** How far down the curve `t` is (0 the far edge, 1 the eave), in the frame. */
const down = (t: number) =>
  ROOF.far + (ROOF.eave - ROOF.far) * (1 - Math.cos((t * Math.PI) / 2)) ** 0.8;

function roof(c: Ctx) {
  const { x0, x1, far, eave } = ROOF;
  form(
    c,
    roofPath,
    { x: x0, y: far, w: x1 - x0, h: eave - far },
    mix(COIL.steel, COIL.steelLit, 0.1),
    {
      line: 3,
      grain: 0.7,
      brushed: "along",
      foot: 0,
      round: 0.5,
      pattern: (p) => {
        // The curve: sky on its crown, its near side falling into shade.
        const g = p.createLinearGradient(0, far, 0, eave);
        g.addColorStop(0, css(COIL.steelLit, 0.5));
        g.addColorStop(0.35, css(COIL.steelLit, 0.12));
        g.addColorStop(0.6, css(COIL.night, 0.12));
        g.addColorStop(1, css(COIL.night, 0.55));
        p.fillStyle = g;
        p.fillRect(x0, far, x1 - x0, eave - far);
        seams(p);
      },
    },
  );
  runningBoard(c);
  // The gutter along the eave, copper gone green in places.
  slab(c, x0 - 8, eave - 9, x1 - x0 + 16, 21, COIL.copper, {
    line: 2.6,
    r: 9,
    brushed: "along",
    foot: 0.4,
    round: 0.6,
    pattern: (p) => {
      for (let k = 0; k < 11; k++)
        bloom(p, x0 + 120 + k * 233, eave + 4, 74, 10, COIL.verdigris, 0.5);
    },
  });
}

/** The welded seams over the curve, each with its row of rivets. */
function seams(c: Ctx) {
  for (let k = -4; k <= 4; k++) {
    const x = MID + k * 262,
      lean = k * 7;
    c.beginPath();
    c.moveTo(x, ROOF.far);
    c.quadraticCurveTo(x + lean * 0.4, down(0.6), x + lean, ROOF.eave);
    ink(c, 2.4, 0.6);
    for (let t = 0.12; t < 1; t += 0.11) {
      c.beginPath();
      c.arc(x + lean * t + 12, down(t), 2 + t, 0, Math.PI * 2);
      c.fillStyle = css(COIL.steelLit, 0.75);
      c.fill();
    }
  }
}

/** The boards the crew walks on, down the middle of the roof. */
function runningBoard(c: Ctx) {
  const [y0, y1] = [684, 742];
  const [a, b] = [ROOF.x0 + 300, ROOF.x1 - 300];
  stormShade(
    c,
    (s) => {
      s.beginPath();
      s.rect(a - 10, y1 - 4, b - a + 20, 18);
      s.fill();
    },
    5,
  );
  for (let x = a + 60; x < b; x += 262)
    slab(c, x - 9, y1 - 4, 18, 15, COIL.iron, { line: 1.8 });
  const rows = 4;
  for (let i = 0; i < rows; i++) {
    const t0 = (i / rows) ** 1.15,
      t1 = ((i + 1) / rows) ** 1.15;
    const ya = y0 + (y1 - y0) * t0,
      yb = y0 + (y1 - y0) * t1;
    const joint = a + ((i * 397 + 380) % (b - a));
    for (const [from, to, tone] of [
      [a - i * 7, joint, 0],
      [joint, b + i * 7, 0.14],
    ])
      slab(
        c,
        from,
        ya,
        to - from,
        yb - ya - 2,
        mix(COIL.wood, i % 2 ? COIL.woodLit : COIL.woodDeep, 0.16 + tone),
        { line: 1.9, grain: 0.9, brushed: "along", foot: 0.15, round: 0.3 },
      );
  }
}

/** A roof vent: a louvred box with a rounded cowl, its foot at (x, y). */
function vent(c: Ctx, x: number, y: number, w: number) {
  const h = w * 0.42;
  stormShade(c, (s) => underfoot(s, x, y + 2, w * 1.05), 6);
  slab(c, x - w / 2, y - h, w, h, COIL.steel, {
    line: 2.2,
    foot: 0.5,
    brushed: "along",
    pattern: (p) => {
      for (let k = 0; k < 4; k++) {
        p.fillStyle = css(COIL.night, 0.6);
        p.fillRect(x - w * 0.4, y - h * (0.72 - k * 0.17), w * 0.8, h * 0.08);
        p.fillStyle = css(COIL.steelLit, 0.45);
        p.fillRect(x - w * 0.4, y - h * (0.64 - k * 0.17), w * 0.8, h * 0.03);
      }
    },
  });
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - w * 0.58, y - h * 0.94);
      p.bezierCurveTo(
        x - w * 0.5,
        y - h * 1.55,
        x + w * 0.5,
        y - h * 1.55,
        x + w * 0.58,
        y - h * 0.94,
      );
      p.closePath();
    },
    { x: x - w * 0.58, y: y - h * 1.42, w: w * 1.16, h: h * 0.5 },
    COIL.copper,
    { line: 2.4, brushed: "along", foot: 0.4 },
  );
}

/** The trolley pole: a sprung swivel on its base, the pole, its wheel. */
function trolley(c: Ctx) {
  const [x, y] = SWIVEL,
    [wx, wy] = WHEEL;
  stormShade(c, (s) => underfoot(s, x, y + 6, 260), 7);
  slab(c, x - 112, y - 22, 224, 30, COIL.iron, { line: 2.4, r: 5 });
  for (const d of [-88, 88]) {
    c.beginPath();
    c.arc(x + d, y - 8, 5, 0, Math.PI * 2);
    c.fillStyle = css(COIL.steelLit);
    c.fill();
    ink(c, 1.6);
  }
  for (const d of [-60, 60]) insulators(c, x + d, y - 22, 17, 2, -1);
  // The spring that pushes it up, stretched along its foot.
  const ang = Math.atan2(wy + 8 - (y - 50), wx - x);
  const at = (l: number, off = 0): Pt => [
    x + Math.cos(ang) * l - Math.sin(ang) * off,
    y - 50 + Math.sin(ang) * l + Math.cos(ang) * off,
  ];
  slab(c, x - 86, y - 58, 172, 20, COIL.steel, { line: 2.2, r: 8 });
  const len = Math.hypot(wx - x, wy + 8 - (y - 50));
  const thick = 9;
  plate(
    c,
    [at(-30, -thick), at(len, -4), at(len, 4), at(-30, thick)],
    COIL.steelLit,
    { line: 2.4, foot: 0, round: 0.4 },
  );
  for (let l = 34; l < 150; l += 9) {
    c.beginPath();
    c.moveTo(...at(l, -13));
    c.lineTo(...at(l + 5, 13));
    c.lineWidth = pen(6);
    c.strokeStyle = css(COIL.copperDeep);
    c.stroke();
    c.lineWidth = pen(3);
    c.strokeStyle = css(COIL.copperLit);
    c.stroke();
  }
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(x, y - 50, 21, 0, Math.PI * 2);
    },
    { x: x - 21, y: y - 71, w: 42, h: 42 },
    COIL.copper,
    { line: 2.4, grain: 0.3, foot: 0.4 },
  );
  // Its wheel, in a fork, its groove on the wire.
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(wx, wy + 8, 14, 0, Math.PI * 2);
    },
    { x: wx - 14, y: wy - 6, w: 28, h: 28 },
    COIL.copperLit,
    { line: 2.2, grain: 0.2, foot: 0.3 },
  );
  c.beginPath();
  c.arc(wx, wy + 8, 4.5, 0, Math.PI * 2);
  c.fillStyle = css(COIL.iron);
  c.fill();
  ink(c, 1.5);
}

/** The tram's side under the eave: cream, and the tops of its windows. */
function side(c: Ctx) {
  const { x0, x1, eave } = ROOF;
  slab(c, x0 + 14, eave, x1 - x0 - 28, H - eave + 40, COIL.tramCream, {
    line: 2.6,
    grain: 0.35,
    foot: 0.2,
    round: 0.5,
    pattern: (p) => {
      const g = p.createLinearGradient(0, eave, 0, eave + 44);
      g.addColorStop(0, css(COIL.night, 0.6));
      g.addColorStop(1, css(COIL.night, 0.12));
      p.fillStyle = g;
      p.fillRect(x0, eave, x1 - x0, H - eave);
    },
  });
  for (const x of PANES) pane(c, x, false);
  for (const [x, y] of LAMPS) marker(c, x, y, false);
}

function pane(c: Ctx, x: number, lit: boolean) {
  const { y, w } = PANE;
  c.beginPath();
  c.roundRect(x, y, w, 120, 18);
  const g = c.createLinearGradient(0, y, 0, y + 60);
  g.addColorStop(
    0,
    css(lit ? COIL.glassLit : mix(COIL.glassDark, COIL.west, 0.3)),
  );
  g.addColorStop(1, css(lit ? COIL.glassCore : COIL.glassDark));
  c.fillStyle = g;
  c.fill();
  ink(c, 2.6);
}

/** A round marker lamp at the roof's shoulder. */
function marker(c: Ctx, x: number, y: number, lit: boolean) {
  const r = 17;
  slab(c, x - r * 1.2, y + r * 0.5, r * 2.4, r * 0.9, COIL.iron, {
    line: 2,
    r: 4,
  });
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  const g = c.createRadialGradient(x - 5, y - 6, 0, x, y, r);
  g.addColorStop(
    0,
    css(lit ? [255, 255, 255] : mix(COIL.glassDark, COIL.steelLit, 0.7)),
  );
  g.addColorStop(1, css(lit ? COIL.glassLit : COIL.glassDark));
  c.fillStyle = g;
  c.fill();
  ink(c, 2.2);
}

function dark(c: Ctx) {
  side(c);
  roof(c);
  vent(c, 1010, 676, 170);
  vent(c, 1470, 676, 170);
  vent(c, 2720, 676, 170);
  for (const [x, y] of LAMPS) marker(c, x, y, false);
  trolley(c);
}

/** What comes on with the power: windows, markers, a spark at the wheel. */
function power(c: Ctx) {
  for (const x of PANES) {
    pane(c, x, true);
    bloom(c, x + PANE.w / 2, PANE.y + 20, PANE.w * 0.8, 62, COIL.glassLit, 0.4);
  }
  for (const [x, y] of LAMPS) {
    marker(c, x, y, true);
    glowAt(c, x, y, 22, COIL.glassLit, 0.9);
  }
  const [x, y] = [WHEEL[0], WHEEL[1] + 6];
  bloom(c, x, y, 170, 160, COIL.west, 0.42);
  bloom(c, x, y, 74, 74, COIL.westCore, 0.85);
  for (const [seed, dx, dy] of [
    [3, -84, 30],
    [8, 74, 48],
    [15, -34, 78],
    [21, 92, -22],
    [27, -60, -40],
  ])
    spark(c, seed, [x, y], [x + dx, y + dy], {
      col: COIL.west,
      core: COIL.westCore,
      w: 5.3,
      forks: 2,
    });
}

export const TRAM_ROOF_SET = {
  id: "tram-roof",
  pictures: {
    "tram-roof": layer(dark),
    "tram-roof-power": layer(power),
  },
} satisfies ScenerySet;
