/**
 * The things the lantern festival's people handle (chapter 6's comics):
 * Cindrake's teapot, an ember on its way down, a wish lantern lit and let
 * go, and the long red string: up in the air, slack between two, and what
 * is left of it coiled on the stone. Each a picture of its own (a prop).
 */
import {
  bloom,
  castShade,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { flameWithin } from "./lantern-flame";
import { DUSK, NIGHT, PEAKS, ROOFS, aired, peaksShade } from "./peaks-light";
import { paperLantern } from "./peaks-props";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { teapot } from "./teapot";

type Pt = readonly [number, number];

const POT = { w: 300, h: 214 } as const;

// ── the ember ──

const EMBER = { w: 150, h: 220 } as const;
/**
 * A coal about (x, y), still hot at its heart, and the last of its flame
 * going up from it, thinner and redder, `tail` high.
 */
function coal(c: Ctx, x: number, y: number, tail: number) {
  const r = 26;
  for (const [k, col, a] of [
    [1, PEAKS.lavaDeep, 0.75],
    [0.66, PEAKS.lava, 0.9],
    [0.34, PEAKS.lavaCore, 0.95],
  ] as const) {
    c.beginPath();
    c.moveTo(x - r * 0.9 * k, y);
    c.bezierCurveTo(
      x - r * 1.1 * k,
      y - 60 * k * tail,
      x + r * 0.5 * k,
      y - 70 * k * tail,
      x + 8,
      y - 26 - 104 * k * tail,
    );
    c.bezierCurveTo(
      x + r * 1.3 * k,
      y - 62 * k * tail,
      x + r * 1.1 * k,
      y - 30 * k * tail,
      x + r * 0.9 * k,
      y,
    );
    c.closePath();
    const g = c.createLinearGradient(0, y, 0, y - 26 - 104 * k * tail);
    g.addColorStop(0, css(col, a));
    g.addColorStop(1, css(col, 0));
    c.fillStyle = g;
    c.fill();
  }
  // The lump: broken, its crust dark where the air has cooled it.
  const lump: Pt[] = [
    [x - 25, y - 6],
    [x - 14, y - 23],
    [x + 9, y - 26],
    [x + 25, y - 10],
    [x + 23, y + 12],
    [x + 6, y + 25],
    [x - 17, y + 19],
  ];
  trace(c, lump);
  c.closePath();
  grain(c, { x: x - 30, y: y - 30, w: 60, h: 60 }, 1, (tx, ty) => {
    const edge = Math.hypot(tx - x + 3, ty - y + 4) / 29;
    const crack = fbm(tx / 9, ty / 9, 611, 3);
    const hot = Math.min(1, Math.max(0, 1.25 - edge - crack * 0.9) * 1.7);
    return [
      ...(hot > 0.5
        ? mix(PEAKS.lava, PEAKS.lavaCore, (hot - 0.5) * 2)
        : mix(PEAKS.basaltShade, PEAKS.lava, hot * 2)),
      255,
    ];
  });
  trace(c, lump);
  c.closePath();
  ink(c, 2.4, 0.8);
}

/** One in the air, on its way down: its flame trails behind it. */
function ember(c: Ctx) {
  const x = 75,
    y = 158;
  bloom(c, x, y - 14, 72, 84, PEAKS.lava, 0.42);
  coal(c, x, y, 1);
}

const LANDED = { w: 260, h: 170 } as const;
/** One that lies where it fell: its light on the sand, dark right under it. */
function landedEmber(c: Ctx) {
  const x = 130,
    y = 112,
    ground = y + 22;
  bloom(c, x, ground, 122, 30, PEAKS.lava, 0.5);
  bloom(c, x, y - 10, 66, 62, PEAKS.lava, 0.36);
  castShade(
    c,
    (s) => {
      s.beginPath();
      s.ellipse(x + 3, ground + 1, 27, 6, 0, 0, Math.PI * 2);
      s.fill();
    },
    2,
  );
  coal(c, x, y, 0.62);
}

// ── a lantern, lit ──

const LIT = { w: 220, h: 300 } as const;

/** A wish lantern on its way up: lit from inside, its cord let go. */
function litLantern(c: Ctx) {
  const x = LIT.w / 2,
    s = 230;
  bloom(c, x, 160, 106, 138, PEAKS.lava, 0.5);
  paperLantern(c, x, 22, s, 906, NIGHT);
  flameWithin(c, x);
}

// ── the red string ──

/** The festival's own red, brighter than the old cords on its poles. */
const RED: RGB = [196, 52, 44];

/** Points along a quadratic from `a` to `b`, pulled towards `by`. */
const bend = (a: Pt, by: Pt, b: Pt, n = 60): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      u = 1 - t;
    return [
      u * u * a[0] + 2 * u * t * by[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * by[1] + t * t * b[1],
    ];
  });

/** A twisted cord along `pts`, `w` thick: its strands catch the light in turn. */
function twisted(c: Ctx, pts: readonly Pt[], w: number) {
  const light = DUSK;
  const line = () => {
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y);
    c.lineCap = "round";
    c.lineJoin = "round";
  };
  line();
  ink(c, w + 3.4, 0.8);
  line();
  c.lineWidth = pen(w);
  c.strokeStyle = css(aired(light, RED, 0.12));
  c.stroke();
  // Each strand's shaded side, across the cord at a slant.
  let gone = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1],
      [bx, by] = pts[i];
    const long = Math.hypot(bx - ax, by - ay);
    if (!long) continue;
    const ux = (bx - ax) / long,
      uy = (by - ay) / long;
    for (; gone < long; gone += w * 1.05) {
      const px = ax + ux * gone,
        py = ay + uy * gone,
        h = w * 0.27;
      for (const [off, k, wide] of [
        [0, -0.42, 0.2],
        [w * 0.4, 0.62, 0.13],
      ] as const) {
        c.beginPath();
        c.moveTo(px + ux * (off - h) - uy * h, py + uy * (off - h) + ux * h);
        c.lineTo(px + ux * (off + h) + uy * h, py + uy * (off + h) - ux * h);
        c.lineWidth = pen(w * wide * 1.6);
        c.strokeStyle = css(aired(light, RED, k), 0.9);
        c.stroke();
      }
    }
    gone -= long;
  }
}

/** Both ends are on the picture's middle line, top and foot. */
const RISE = { w: 120, h: 900 } as const;
const rising = (c: Ctx) => twisted(c, bend([60, 6], [104, 520], [60, 894]), 11);

/** Slack between two who are near: its ends at the picture's top corners. */
const SLACK = { w: 520, h: 150 } as const;
const slack = (c: Ctx) => twisted(c, bend([10, 12], [250, 262], [510, 12]), 11);

const COIL = { w: 420, h: 190 } as const;
/** What is left of it: turn on turn, laid down by hand, its end run out. */
function coil(c: Ctx) {
  const x = 190,
    y = 112;
  castShade(
    c,
    (s) => {
      s.fillStyle = css(PEAKS.basaltDeep, 0.6);
      s.beginPath();
      s.ellipse(x + 12, y + 30, 152, 40, 0, 0, Math.PI * 2);
      s.fill();
    },
    10,
  );
  twisted(
    c,
    bend([x + 120, y + 22], [x + 196, y + 58], [COIL.w - 12, y + 26]),
    12,
  );
  const r = rng(617);
  for (let turn = 0; turn < 6; turn++) {
    const rx = 134 - turn * 9 + r() * 14,
      ry = 34 - turn * 2 + r() * 5,
      up = turn * 10,
      off = (r() - 0.5) * 14;
    twisted(
      c,
      Array.from({ length: 73 }, (_, i): Pt => {
        const a = (i / 72) * Math.PI * 2 - Math.PI / 2;
        return [
          x + off + Math.cos(a) * rx,
          y + 22 - up + Math.sin(a) * ry * (1 + 0.05 * Math.sin(a * 3 + turn)),
        ];
      }),
      12,
    );
  }
}

/** A teapot on the floor, its shade under it and to the right. */
function standingPot(c: Ctx) {
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(154, 189, 74, 11, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.6,
    5,
  );
  teapot(c, 142, 190, 74, ROOFS.brick, DUSK);
}

export const FESTIVAL_THINGS_SET = {
  id: "festival-things",
  pictures: {
    "festival-teapot": {
      ...POT,
      paint: standingPot,
    },
    "festival-ember": { ...EMBER, paint: ember },
    "festival-ember-landed": { ...LANDED, paint: landedEmber },
    "festival-lantern-lit": { ...LIT, paint: litLantern },
    "festival-string": { ...RISE, scale: DEN_SCALE, paint: rising },
    "festival-string-slack": { ...SLACK, paint: slack },
    "festival-coil": { ...COIL, paint: coil },
  },
} satisfies ScenerySet;
