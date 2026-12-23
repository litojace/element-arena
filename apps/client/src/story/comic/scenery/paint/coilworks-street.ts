/**
 * Coilworks' main street at eye level (chapter 7, panels 2 and 5): the storm
 * line runs up it, and across it hangs Auntie Rinse's washing, blue socks on the west half of the line and
 * yellow on the east. Painted for each state of its power it is shown in, as
 * the town from above is (coilworks-wide.ts).
 */
import { FRAME, HORIZON, ROAD_TOP } from "../vale-frame";
import {
  bloom,
  css,
  fbm,
  ink,
  mix,
  pen,
  texture,
  trace,
  type Ctx,
} from "./brush";
import {
  form,
  lightPool,
  puddle,
  plate,
  slab,
  stormShade,
  underfoot,
} from "./coilworks-form";
import { laundryBasket } from "./coilworks-basket";
import { closeBy } from "./coilworks-close";
import { layer, leftPiece } from "./coilworks-frame";
import { accent, house, streetLamp, type House } from "./coilworks-houses";
import { sock } from "./coilworks-sock";
import { insulators, onWire, pole, wire } from "./coilworks-machines";
import { COIL, powered, type Power } from "./coilworks-palette";
import type { ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** Where the street runs out of sight, and its half width at the frame's foot. */
const END = { x: W * 0.52, y: HY + 42 } as const;
const FOOT = { x: W * 0.5, half: 760 } as const;

/** The ground: wet setts closing on the street's end, a curb each side. */
function street(c: Ctx) {
  const top = END.y - 8;
  c.fillStyle = css(COIL.cinder);
  c.fillRect(0, top, W, H - top);
  texture(c, 0, top, W, H - top, 3, (x, y) => {
    const k = (y - top + 20) / (H - top);
    const n = fbm(x / (120 * k + 16), y / (24 * k + 4), 17, 3) - 0.48;
    const to = n > 0 ? COIL.streetLit : COIL.night;
    return [to[0], to[1], to[2], Math.abs(n) * 170];
  });
  const at = (t: number, u: number): [number, number] => {
    const k = t * t * 0.8 + t * 0.2;
    return [
      END.x + (FOOT.x - END.x) * k + u * (26 + (FOOT.half - 26) * k),
      END.y + (H + 20 - END.y) * k,
    ];
  };
  // Paving each side, big worn slabs, a puddle here and there.
  for (let i = 0; i < 13; i++) {
    const t = i / 13;
    for (const side of [-1, 1])
      for (let k = 0; k < 9; k++) {
        const u = side * (1.1 + (k + (i % 2) * 0.5) * 0.34);
        c.beginPath();
        c.moveTo(...at(t, u));
        c.lineTo(...at((i + 1) / 13, u));
        ink(c, 0.8 + t * 2, 0.4);
      }
    c.beginPath();
    c.moveTo(0, at(t, 0)[1]);
    c.lineTo(W, at(t, 0)[1]);
    ink(c, 0.8 + t * 2, 0.4);
  }
  for (const [x, y, w, col] of [
    [700, 790, 170, COIL.west],
    [1120, 712, 100, COIL.west],
    [2760, 770, 180, COIL.east],
    [3240, 850, 200, COIL.east],
    [260, 850, 190, COIL.west],
  ] as const)
    puddle(c, x, y, w, col);
  trace(c, [at(0, -1), at(0, 1), at(1, 1), at(1, -1)]);
  c.fillStyle = css(COIL.street);
  c.fill();
  c.save();
  c.clip();
  texture(c, 900, top, 1900, H - top, 3, (x, y) => {
    const n = fbm(x / 70, y / 13, 23, 3) - 0.45;
    const to = n > 0 ? COIL.streetLit : COIL.night;
    return [to[0], to[1], to[2], Math.abs(n) * 200];
  });
  // Setts: courses across, and joints between them that close on the end.
  const rows = 26;
  for (let i = 0; i < rows; i++) {
    const t = i / rows,
      [x0, y] = at(t, -1),
      [x1] = at(t, 1);
    c.beginPath();
    c.moveTo(x0, y);
    c.lineTo(x1, y);
    ink(c, 0.8 + t * 1.8, 0.42);
    const n = 22;
    for (let k = 0; k <= n; k++) {
      const u = ((k + (i % 2) * 0.5) / n) * 2 - 1;
      c.beginPath();
      c.moveTo(...at(t, u));
      c.lineTo(...at((i + 1) / rows, u));
      ink(c, 0.7 + t * 1.5, 0.34);
    }
  }
  c.restore();
  for (const side of [-1, 1]) {
    plate(
      c,
      [at(0, side), at(0, side * 1.1), at(1, side * 1.1), at(1, side)],
      COIL.steel,
      { line: 2, round: 0.3, foot: 0.2 },
    );
  }
  // The storm line down the middle: a copper strip, blue one side of it,
  // yellow the other.
  for (const [u, w, col, a] of [
    [-0.01, 0.014, COIL.west, 0.6],
    [0.01, 0.014, COIL.east, 0.6],
    [0, 0.007, COIL.copperLit, 1],
  ] as const) {
    trace(c, [at(0, u - w), at(0, u + w), at(1, u + w), at(1, u - w)]);
    c.fillStyle = css(col, a);
    c.fill();
  }
  for (let t = 0.05; t < 1; t += 0.08) {
    const [x, y] = at(t, 0);
    const r = 30 + 300 * t;
    bloom(c, x - r * 0.4, y, r, r * 0.13, COIL.west, 0.24);
    bloom(c, x + r * 0.4, y, r, r * 0.13, COIL.east, 0.2);
  }
}

const row = (
  side: House["side"],
  at: readonly (readonly [number, number, number])[],
): House[] =>
  at.map(([x, y, s], k) => ({
    x,
    y,
    s,
    floors: ([2, 2, 1, 2] as const)[k % 4],
    roof: (["gable", "vault", "flat", "gable", "vault"] as const)[
      (k + (side === "east" ? 1 : 0)) % 5
    ],
    wall: (["rust", "slate", "teal", "plum"] as const)[
      (k + (side === "east" ? 1 : 0)) % 4
    ],
    side,
    seed: (side === "west" ? 330 : 351) + k,
    far: Math.max(0, 0.24 - s / 1200),
  }));
/** Both sides of the street, far to near. */
const WEST = row("west", [
  [1650, 560, 88],
  [1520, 574, 112],
  [1352, 594, 146],
  [1130, 620, 196],
  [826, 650, 262],
  [430, 682, 340],
  [-20, 706, 400],
]);
const EAST = row("east", [
  [2090, 560, 88],
  [2222, 574, 112],
  [2390, 594, 146],
  [3310, 694, 360],
]);
const LAUNDRY = { x: 2800, y: 660, w: 560, h: 330 } as const;
/** Its three drums: their middles, and how wide their glass is. */
const DRUMS = [-0.32, -0.08, 0.16].map((dx) => ({
  x: LAUNDRY.x + dx * LAUNDRY.w,
  y: LAUNDRY.y - LAUNDRY.h * 0.4,
  r: LAUNDRY.w * 0.096,
}));

/** Auntie Rinse's laundry: a low vault, drums turning behind round glass. */
export function laundry(c: Ctx) {
  const { x, y, w, h } = LAUNDRY;
  const top = y - h;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - w * 0.54, top + 16);
      p.bezierCurveTo(
        x - w * 0.5,
        top - h * 0.62,
        x + w * 0.5,
        top - h * 0.62,
        x + w * 0.54,
        top + 16,
      );
      p.closePath();
    },
    { x: x - w * 0.54, y: top - h * 0.5, w: w * 1.08, h: h * 0.56 },
    COIL.verdigris,
    {
      line: 2.6,
      foot: 0.2,
      pattern: (p) => {
        for (let k = -6; k <= 6; k++) {
          p.beginPath();
          p.moveTo(x + k * w * 0.05, top - h * 0.5);
          p.lineTo(x + k * w * 0.085, top + 16);
          ink(p, 1.8, 0.4);
        }
      },
    },
  );
  slab(c, x - w / 2, top, w, h, mix(COIL.stucco, COIL.night, 0.3), {
    line: 2.4,
    foot: 0.5,
    seed: 5,
  });
  slab(c, x - w * 0.53, top - 4, w * 1.06, 22, COIL.copperDeep, {
    line: 2.2,
    r: 6,
    brushed: "along",
  });
  // Three drums behind glass, and the door between them and the street.
  for (const [i, { x: cx, y: cy, r }] of DRUMS.entries()) {
    for (const [k, col] of [
      [1.22, COIL.steel],
      [1, COIL.glassDark],
    ] as const)
      form(
        c,
        (p) => {
          p.beginPath();
          p.arc(cx, cy, r * k, 0, Math.PI * 2);
        },
        { x: cx - r * k, y: cy - r * k, w: r * k * 2, h: r * k * 2 },
        col,
        {
          line: 2.2,
          grain: 0.2,
          pattern: (p) => {
            if (k !== 1) return;
            // Washing, wet and heaped at the foot of the drum.
            for (const [j, tone] of [
              COIL.west,
              COIL.east,
              COIL.cream,
              COIL.tram,
            ].entries()) {
              p.beginPath();
              p.ellipse(
                cx + (j - 1.5) * r * 0.42,
                cy + r * (0.62 - ((j + i) % 2) * 0.2),
                r * 0.42,
                r * 0.3,
                (j + i) * 0.7,
                0,
                Math.PI * 2,
              );
              p.fillStyle = css(mix(tone, COIL.night, 0.35));
              p.fill();
              ink(p, 1.6, 0.6);
            }
          },
        },
      );
    c.beginPath();
    c.arc(cx, cy, r * 0.78, Math.PI * 1.1, Math.PI * 1.42);
    c.lineWidth = pen(5);
    c.lineCap = "round";
    c.strokeStyle = css(COIL.westCore, 0.55);
    c.stroke();
  }
  const dx = x + w * 0.37,
    dw = w * 0.15,
    dh = h * 0.62;
  slab(c, dx - dw * 0.58, y - dh - 8, dw * 1.16, dh + 8, COIL.steelDeep, {
    line: 2,
  });
  slab(c, dx - dw / 2, y - dh, dw, dh, mix(accent("east"), COIL.night, 0.5), {
    line: 2,
    brushed: "upright",
  });
  // An awning along the front, striped, dark.
  plate(
    c,
    [
      [x - w * 0.49, top + 40],
      [x + w * 0.49, top + 40],
      [x + w * 0.52, top + 92],
      [x - w * 0.52, top + 92],
    ],
    mix(accent("east"), COIL.night, 0.42),
    {
      line: 2.4,
      foot: 0.4,
      pattern: (p) => {
        p.fillStyle = css(COIL.cream, 0.3);
        for (let k = -8; k < 9; k += 2) {
          trace(p, [
            [x + (k / 17) * w * 0.98, top + 40],
            [x + ((k + 1) / 17) * w * 0.98, top + 40],
            [x + ((k + 1) / 17) * w * 1.04, top + 92],
            [x + (k / 17) * w * 1.04, top + 92],
          ]);
          p.fill();
        }
      },
    },
  );
  // Its steam pipe, up the wall and out over the roof.
  slab(c, x - w * 0.46, top - 74, 20, h * 0.62, COIL.copper, {
    line: 2,
    brushed: "upright",
  });
  insulators(c, x - w * 0.46 + 10, top - 70, 19, 2, -1, COIL.steelLit);
}

/** Only its light, over it while its half has power: in the drums, on the wet street. */
function laundryLit(c: Ctx) {
  const { x, y, w } = LAUNDRY;
  for (const drum of DRUMS) {
    c.save();
    c.beginPath();
    c.arc(drum.x, drum.y, drum.r, 0, Math.PI * 2);
    c.clip();
    bloom(
      c,
      drum.x,
      drum.y - drum.r * 0.3,
      drum.r * 1.5,
      drum.r * 1.3,
      COIL.glassLit,
      0.85,
    );
    c.restore();
    bloom(c, drum.x, drum.y, drum.r * 2.1, drum.r * 2, COIL.glassLit, 0.2);
  }
  bloom(c, x, y + 14, w * 0.62, 40, COIL.glassLit, 0.34);
}

/** A wooden peg over the line. */
function peg(c: Ctx, x: number, y: number, s: number) {
  slab(c, x - s * 0.05, y - s * 0.12, s * 0.1, s * 0.26, COIL.woodLit, {
    line: 1.5,
    r: 2,
    grain: 0.3,
  });
}

const LINE_FROM = [1440, 384] as const,
  LINE_TO = [2390, 372] as const,
  SAG = 22;
/** Where along the line each sock hangs, and whose it is. */
const SOCKS: readonly (readonly [number, "west" | "east"])[] = [
  [0.07, "west"],
  [0.16, "west"],
  [0.25, "west"],
  [0.34, "west"],
  [0.43, "west"],
  [0.59, "east"],
  [0.68, "east"],
  [0.77, "east"],
  [0.86, "east"],
  [0.94, "east"],
];
const SOCK = 62;

export function washing(c: Ctx) {
  for (const [x, top] of [LINE_FROM, LINE_TO]) {
    stormShade(c, (s) => underfoot(s, x, 668, 60));
    pole(c, x, 668, 668 - top + 26, 15);
    slab(c, x - 34, top - 9, 68, 12, COIL.wood, {
      line: 1.9,
      brushed: "along",
      r: 3,
    });
  }
  wire(c, LINE_FROM, LINE_TO, SAG, 2.6, COIL.cream);
  for (const [t, side] of SOCKS) {
    const [x, y] = onWire(LINE_FROM, LINE_TO, SAG, t);
    sock(c, x, y + 3, SOCK, accent(side));
    peg(c, x - 5, y, SOCK);
  }
}

/** The garden gate "you" stand at, left: iron, waist high. */
function gate(c: Ctx) {
  const y = 690;
  const bar = (x: number, h: number) => {
    slab(c, x - 4, y - h, 8, h, COIL.iron, { line: 1.8, brushed: "upright" });
    form(
      c,
      (p) => {
        p.beginPath();
        p.arc(x, y - h - 5, 8, 0, Math.PI * 2);
      },
      { x: x - 8, y: y - h - 13, w: 16, h: 16 },
      COIL.copper,
      { line: 1.7, grain: 0 },
    );
  };
  stormShade(c, (s) => underfoot(s, 700, y + 4, 420));
  for (let x = 500; x <= 900; x += 40) bar(x, 118);
  for (const dy of [30, 96])
    slab(c, 486, y - dy, 430, 9, COIL.iron, { line: 1.8, brushed: "along" });
  for (const x of [486, 916]) {
    slab(c, x - 15, y - 160, 30, 160, COIL.slate, { line: 2.2 });
    slab(c, x - 21, y - 172, 42, 16, COIL.steelLit, { line: 2, r: 4 });
  }
}

function mid(c: Ctx, power: Power) {
  street(c);
  for (const h of [...WEST, ...EAST]) {
    stormShade(c, (s) => underfoot(s, h.x, h.y, h.s * 0.92));
    house(c, h, powered(power, h.side));
  }
  stormShade(c, (s) => underfoot(s, LAUNDRY.x, LAUNDRY.y, LAUNDRY.w * 0.94));
  laundry(c);
  if (powered(power, "east")) laundryLit(c);
  for (const [x, y, h, side] of [
    [1555, 600, 150, "west"],
    [1300, 652, 228, "west"],
    [2140, 600, 150, "east"],
    [2470, 652, 228, "east"],
  ] as const) {
    const lit = powered(power, side),
      dir = side === "west" ? 1 : -1;
    if (lit) lightPool(c, x + 30 * dir, y + 6, h * 0.8, accent(side), 0.42);
    streetLamp(c, x, y, h, side, lit, dir);
  }
  gate(c);
  washing(c);
  // The road under the cast stays open and plain.
  bloom(c, W * 0.5, H * (ROAD_TOP + 0.08), W * 0.3, 60, COIL.streetLit, 0.16);
}

/** Rooftops round the sky, seen from the street: tall at each side, and no light in any, as they are shown once the town is out. */
const ROOFTOPS: House[] = [
  [1010, 800, 220, "flat", "slate"],
  [1240, 800, 220, "vault", "teal"],
  [1470, 800, 220, "gable", "plum"],
  [1700, 800, 220, "vault", "rust"],
  [1930, 800, 220, "gable", "slate"],
  [2160, 800, 220, "flat", "teal"],
  [2390, 800, 220, "vault", "plum"],
  [2620, 800, 220, "gable", "rust"],
  [1120, 930, 300, "gable", "teal"],
  [1450, 960, 290, "vault", "plum"],
  [1790, 975, 290, "gable", "slate"],
  [2130, 960, 290, "vault", "rust"],
  [2470, 930, 300, "gable", "slate"],
  [740, 940, 430, "vault", "rust"],
  [2870, 940, 430, "gable", "plum"],
  [260, 980, 560, "gable", "slate"],
  [3350, 980, 560, "vault", "teal"],
].map(([x, y, s, roof, wall], k) => ({
  x,
  y,
  s,
  floors: 1,
  roof,
  wall,
  side: (x as number) < W / 2 ? "west" : "east",
  seed: 480 + k,
  far: k < 8 ? 0.26 : k < 13 ? 0.1 : 0,
})) as House[];

/** The rows between those roofs and the far town, hazier with distance. */
const MID_ROOFS: readonly { y: number; s: number; far: number }[] = [
  { y: HY + 92, s: 94, far: 0.4 },
  { y: HY + 176, s: 140, far: 0.32 },
];

function midRoofs(c: Ctx) {
  for (const [i, { y, s, far }] of MID_ROOFS.entries()) {
    for (let x = -30 + i * 40, k = 0; x < W + s; k++) {
      const size = s * (0.88 + ((k * 7 + i) % 5) * 0.06);
      const side = x < W / 2 ? "west" : "east";
      house(
        c,
        {
          x,
          y: y + ((k * 5 + i) % 3) * 8,
          s: size,
          floors: ([1, 2, 1, 1] as const)[(k + i) % 4],
          roof: (["vault", "gable", "flat", "gable", "spool"] as const)[
            (k * 3 + i) % 5
          ],
          wall: (["rust", "slate", "teal", "plum"] as const)[(k * 3 + i) % 4],
          side,
          seed: 560 + i * 60 + k,
          far,
        },
        false,
      );
      x += size * 1.12;
    }
    // Wet air pools at each row's foot, before the next row.
    bloom(c, W / 2, y + 16, W * 0.75, s * 0.5, COIL.haze, 0.5 - i * 0.16);
  }
  // Below them only the dark between the houses.
  const g = c.createLinearGradient(0, HY + 176, 0, HY + 290);
  g.addColorStop(0, css(COIL.night, 0));
  g.addColorStop(1, css(COIL.night, 0.92));
  c.fillStyle = g;
  c.fillRect(0, HY + 176, W, H);
}

function rooftops(c: Ctx) {
  // The far town's feet go into the haze over the next streets.
  bloom(c, W / 2, HY + 44, W * 0.75, 46, COIL.haze, 0.75);
  midRoofs(c);
  for (const h of ROOFTOPS) house(c, h, false);
  // The street's dark comes up over their walls.
  const g = c.createLinearGradient(0, H * 0.62, 0, H);
  g.addColorStop(0, css(COIL.night, 0));
  g.addColorStop(1, css(COIL.night, 0.72));
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
}

export const COILWORKS_STREET_SET = {
  id: "coilworks-street",
  pictures: {
    "coilworks-street": layer((c) => mid(c, "west")),
    "coilworks-street-whole": layer((c) => mid(c, "both")),
    "coilworks-street-out-close": closeBy((c) => mid(c, "none"), 1.07),
    "coilworks-rooftops": layer(rooftops),
    "coilworks-basket": leftPiece(430, 300, laundryBasket),
  },
  soft: { "coilworks-street-soft": { from: "coilworks-street", blur: 9 } },
} satisfies ScenerySet;
