/**
 * The tram's rail from close to the ground (chapter 7): one wet rail running
 * off toward the Ring, its joint, its spikes, the stones it lies in. Nobody
 * is there: it is what they hear and cannot see that matters.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  ink,
  mix,
  rng,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import { plate, stormShade } from "./coilworks-form";
import { layer } from "./coilworks-frame";
import { COIL } from "./coilworks-palette";
import type { ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
type Pt = [number, number];

/** The eye, in metres over the stones, right by the left rail. */
const EYE = { x: W * 0.54, up: 0.44, f: 1000 } as const;
/** A point `across`, `up` and `away` (metres) on the picture. */
const at = (across: number, up: number, away: number): Pt => [
  EYE.x + (across * EYE.f) / away,
  HY + 26 + ((EYE.up - up) * EYE.f) / away,
];
/** Where the picture's foot is, and where the rails are lost in the haze. */
const NEAR = 0.8;
const FAR = 26;
/** Past this many metres no single stone shows. */
const STONES = 8;
const RAILS = [
  { x: 1.12, near: false },
  { x: -0.3, near: true },
] as const;
const RAIL = { head: 0.072, foot: 0.15, tall: 0.16, bed: 0.05 } as const;

/** Broken stone, each with a lit top, a dark side and its own pen line. */
function ballast(c: Ctx) {
  c.fillStyle = css(mix(COIL.cinder, COIL.night, 0.45));
  c.fillRect(0, HY + 34, W, H);
  // Far off, stones are only a grain.
  texture(c, 0, HY + 34, W, H, 2.5, (x, y) => {
    const k = clamp01((y - HY - 30) / 90);
    const n = fbm(x / (5 + k * 20), y / (1.6 + k * 8), 23, 3) - 0.46;
    const to = n > 0 ? COIL.steelLit : COIL.night;
    return [to[0], to[1], to[2], Math.abs(n) * 330];
  });
  const r = rng(517);
  // As many to a square metre everywhere.
  const stones = Array.from({ length: 34000 }, () => {
    const away = Math.sqrt(NEAR ** 2 + (STONES ** 2 - NEAR ** 2) * r());
    const span = (W / EYE.f) * away;
    return {
      away,
      x: (r() - 0.54) * span * 1.06,
      s: 0.02 + r() * 0.026,
      turn: r() * Math.PI,
      tone: r(),
      seed: r(),
    };
  }).sort((a, b) => b.away - a.away);
  for (const st of stones) {
    // They sink into the grain, with no line where they start.
    c.globalAlpha = clamp01((STONES - st.away) / 3.5);
    stone(c, st);
  }
  c.globalAlpha = 1;
}

function stone(
  c: Ctx,
  {
    away,
    x,
    s,
    turn,
    tone,
    seed,
  }: {
    away: number;
    x: number;
    s: number;
    turn: number;
    tone: number;
    seed: number;
  },
) {
  const [px, py] = at(x, 0, away);
  const k = (s * EYE.f) / away;
  if (px < -k * 2 || px > W + k * 2) return;
  const n = 6 + Math.floor(seed * 3);
  const pts: Pt[] = Array.from({ length: n }, (_, i) => {
    const a = turn + (i / n) * Math.PI * 2;
    const rr = 0.78 + 0.3 * Math.abs(Math.sin(a * 2.3 + seed * 9));
    return [
      px + Math.cos(a) * k * rr,
      py - k * 0.3 + Math.sin(a) * k * 0.62 * rr,
    ];
  });
  const haze = Math.min(0.75, away / 26);
  const base = mix(
    mix(COIL.slate, tone > 0.8 ? COIL.rust : COIL.steelDeep, tone * 0.6),
    COIL.haze,
    haze,
  );
  const path = (list: Pt[]) => {
    c.beginPath();
    list.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.closePath();
  };
  path(pts);
  c.fillStyle = css(mix(base, COIL.night, 0.42));
  c.fill();
  // Its top, wet: the sky's light on the face turned up to it.
  const top = pts.map(([qx, qy]): Pt => [
    px + (qx - px) * 0.74 - k * 0.06,
    py - k * 0.42 + (qy - (py - k * 0.3)) * 0.62,
  ]);
  path(top);
  const light: RGB = px < W / 2 ? COIL.westCore : COIL.eastCore;
  c.fillStyle = css(mix(base, light, 0.16 + tone * 0.12));
  c.fill();
  if (k > 5) {
    path(pts);
    ink(c, Math.min(2.2, 0.8 + k * 0.03), 0.75 * (1 - haze));
  }
}

/** Sleepers from far to near: a worn top, an end grain face. */
function sleepers(c: Ctx) {
  const deep = 0.24;
  for (let away = 13; away > 0.7; away -= 0.62) {
    const [x0, x1] = [-0.85, 1.7];
    const face = mix(COIL.woodDeep, COIL.haze, Math.min(0.6, away / 26));
    plate(
      c,
      [
        at(x0, RAIL.bed, away + deep),
        at(x1, RAIL.bed, away + deep),
        at(x1, RAIL.bed, away),
        at(x0, RAIL.bed, away),
      ],
      mix(COIL.wood, COIL.haze, Math.min(0.6, away / 26)),
      { line: 2.2, grain: 0.9, brushed: "along", foot: 0, round: 0.4 },
    );
    plate(
      c,
      [
        at(x0, RAIL.bed, away),
        at(x1, RAIL.bed, away),
        at(x1, -0.02, away),
        at(x0, -0.02, away),
      ],
      face,
      { line: 2.2, grain: 0.8, brushed: "along", foot: 0.5, round: 0.4 },
    );
  }
}

/** One rail: its flat foot, its waist in shade, its bright worn head. */
function rail(c: Ctx, x: number) {
  const { head, foot, tall, bed } = RAIL;
  // The side turned to us: the one nearer the eye.
  const s = x < 0 ? 1 : -1;
  const z0 = 0.62;
  const face = (
    a: number,
    ya: number,
    b: number,
    yb: number,
    col: RGB,
    line = 2.6,
  ) =>
    plate(
      c,
      [at(a, ya, FAR), at(b, yb, FAR), at(b, yb, z0), at(a, ya, z0)],
      col,
      { line, foot: 0, round: 0.2, grain: 0.5 },
    );
  const top = bed + tall;
  stormShade(c, (d) => {
    d.beginPath();
    [
      at(x - 0.14, bed, FAR),
      at(x + 0.14, bed, FAR),
      at(x + 0.13, bed, z0),
      at(x - 0.13, bed, z0),
    ].forEach((p, i) => (i ? d.lineTo(...p) : d.moveTo(...p)));
    d.fill();
  });
  face(x - foot / 2, bed + 0.012, x + foot / 2, bed + 0.012, COIL.steelDeep);
  face(
    x + s * 0.012,
    bed + 0.015,
    x + s * 0.012,
    top - 0.004,
    mix(COIL.rust, COIL.night, 0.55),
  );
  face(
    x + (s * head) / 2,
    top - 0.04,
    x + (s * head) / 2,
    top - 0.008,
    COIL.steel,
  );
  face(x - head / 2, top, x + head / 2, top, COIL.steelLit, 3);
  shine(c, x, top);
}

/** The worn strip on the rail's head: wet, with both skies lying in it. */
function shine(c: Ctx, x: number, top: number) {
  const { head } = RAIL;
  const strip = (from: number, to: number, a: number, col: RGB) => {
    const pts = [
      at(x + head * from, top, FAR),
      at(x + head * to, top, FAR),
      at(x + head * to, top, 0.62),
      at(x + head * from, top, 0.62),
    ];
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.closePath();
    const g = c.createLinearGradient(0, HY + 30, 0, H);
    g.addColorStop(0, css(col, a));
    g.addColorStop(0.45, css(col, a * 0.75));
    g.addColorStop(1, css(col, a * 0.35));
    c.fillStyle = g;
    c.fill();
  };
  strip(-0.34, 0.02, 0.75, COIL.westCore);
  strip(-0.26, -0.12, 0.9, [255, 255, 255]);
  strip(0.12, 0.34, 0.6, COIL.east);
}

/** Where two lengths of the near rail are bolted together. */
function joint(c: Ctx, x: number) {
  const [a, b, mid] = [1.62, 1.16, 1.38];
  const side = x + 0.018;
  const y0 = RAIL.bed + 0.03,
    y1 = RAIL.bed + 0.112;
  plate(
    c,
    [at(side, y1, a), at(side, y1, b), at(side, y0, b), at(side, y0, a)],
    COIL.iron,
    {
      line: 2.8,
      grain: 0.7,
      foot: 0.3,
    },
  );
  for (const away of [1.55, 1.46, 1.3, 1.22]) {
    const [bx, by] = at(side + 0.004, (y0 + y1) / 2, away);
    const r = (0.013 * EYE.f) / away;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * Math.PI * 2;
      const p: Pt = [bx + Math.cos(t) * r * 0.75, by + Math.sin(t) * r];
      if (i) c.lineTo(...p);
      else c.moveTo(...p);
    }
    c.closePath();
    c.fillStyle = css(COIL.copper);
    c.fill();
    ink(c, 2);
    bloom(c, bx - r * 0.2, by - r * 0.4, r * 0.5, r * 0.4, COIL.copperLit, 0.9);
  }
  // The gap itself, across the head.
  c.beginPath();
  c.moveTo(...at(x - RAIL.head / 2, RAIL.bed + RAIL.tall, mid));
  c.lineTo(...at(x + RAIL.head / 2, RAIL.bed + RAIL.tall, mid));
  c.lineTo(...at(x + RAIL.head / 2, RAIL.bed + RAIL.tall - 0.04, mid));
  ink(c, 4, 0.95);
}

/** Two spikes hold the rail's foot to each sleeper. */
function spikes(c: Ctx, x: number) {
  for (let away = 13; away > 0.7; away -= 0.62) {
    const z = away + 0.12;
    if (z > 7) continue;
    const k = EYE.f / z;
    const [sx, sy] = at(x + 0.092, RAIL.bed + 0.012, z);
    plate(
      c,
      [
        [sx - k * 0.022, sy],
        [sx - k * 0.026, sy - k * 0.016],
        [sx + k * 0.012, sy - k * 0.024],
        [sx + k * 0.018, sy],
      ],
      COIL.steel,
      { line: 2, grain: 0.3, foot: 0.3 },
    );
  }
}

function railClose(c: Ctx) {
  ballast(c);
  sleepers(c);
  for (const { x, near } of RAILS) {
    rail(c, x);
    if (!near) continue;
    spikes(c, x);
    joint(c, x);
  }
  // Far off it all goes into wet air.
  bloom(c, EYE.x, HY + 34, W * 0.6, 46, COIL.haze, 0.9);
  bloom(c, W * 0.2, HY + 60, W * 0.3, 80, COIL.west, 0.2);
  bloom(c, W * 0.86, HY + 60, W * 0.3, 80, COIL.east, 0.16);
}

export const RAIL_CLOSE_SET = {
  id: "rail-close",
  pictures: { "rail-close": layer(railClose) },
} satisfies ScenerySet;
