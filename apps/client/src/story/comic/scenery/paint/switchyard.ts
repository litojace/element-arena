/**
 * Two yards by Coilworks' railway (chapter 7, panels 6 and 8). The
 * Switchyard: signal posts over fanned tracks, and the humming transformer
 * whose flat lid Auralynx sits on. The Magnet Yard's far gate: two horseshoe
 * magnets for gateposts, with everything metal stuck to them.
 */
import {
  capBank,
  transformer,
} from "../../../../world-art/conductor-ring-parts";
import { FRAME, HORIZON, ROAD_TOP } from "../vale-frame";
import {
  bloom,
  css,
  fbm,
  hex,
  ink,
  mix,
  pen,
  rng,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import {
  footprint,
  form,
  plate,
  puddle,
  slab,
  stormShade,
  thickness,
  underfoot,
} from "./coilworks-form";
import { layer, leftPiece } from "./coilworks-frame";
import { streetLamp } from "./coilworks-houses";
import {
  hazardBand,
  insulators,
  machine,
  signalPost,
  switchLever,
  wire,
} from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import type { ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** Wet cinders from the horizon down, stones close to the eye. */
function cinders(c: Ctx) {
  const top = HY + 34;
  c.fillStyle = css(COIL.cinder);
  c.fillRect(0, top, W, H - top);
  texture(c, 0, top, W, H - top, 3, (x, y) => {
    const k = (y - top + 14) / (H - top);
    const n = fbm(x / (110 * k + 14), y / (26 * k + 3), 61, 4) - 0.48;
    const to = n > 0 ? COIL.streetLit : COIL.night;
    return [to[0], to[1], to[2], Math.abs(n) * 240];
  });
  const r = rng(88);
  for (let i = 0; i < 900; i++) {
    const t = r() ** 0.6,
      x = r() * W,
      y = top + 6 + (H - top) * t,
      s = 1.6 + t * 7 * (0.5 + r());
    c.beginPath();
    c.ellipse(x, y, s, s * 0.6, r(), 0, Math.PI * 2);
    c.fillStyle = css(mix(COIL.cinder, COIL.steelLit, 0.05 + r() * 0.2));
    c.fill();
    ink(c, 1.2, 0.4);
  }
}

/** One track from far to near: sleepers, then the two rails over them. */
function track(c: Ctx, far: number, near: number, gauge: number) {
  const top = HY + 40;
  const at = (t: number, u: number): [number, number] => {
    const k = t * t * 0.82 + t * 0.18;
    return [
      far + (near - far) * k + u * gauge * (0.05 + 0.95 * k),
      top + (H + 30 - top) * k,
    ];
  };
  for (let t = 0.04; t < 1; t += 0.034) {
    const d = 0.012;
    plate(
      c,
      [at(t, -1.5), at(t, 1.5), at(t + d, 1.5), at(t + d, -1.5)],
      COIL.wood,
      { line: 0.8 + t * 1.6, grain: 0.7, foot: 0, round: 0.2 },
    );
  }
  for (const u of [-1, 1]) {
    // A rail lying nearly across the view still has its height.
    for (let t = 0; t < 1; t += 0.05) {
      c.beginPath();
      c.moveTo(...at(t, u));
      c.lineTo(...at(t + 0.05, u));
      c.lineWidth = pen(2 + t * 8);
      c.strokeStyle = css(COIL.steelDeep);
      c.stroke();
    }
    plate(
      c,
      [at(0, u - 0.05), at(0, u + 0.05), at(1, u + 0.05), at(1, u - 0.05)],
      COIL.steelLit,
      { line: 1.8, foot: 0, round: 0.4 },
    );
  }
}

/** A flat wagon or a boxcar standing far down the yard. */
function wagon(c: Ctx, x: number, y: number, w: number, col: RGB) {
  const h = w * 0.42;
  stormShade(c, (s) => footprint(s, x, y + 4, w * 1.02, h * 0.16));
  for (const d of [-0.34, -0.2, 0.2, 0.34]) {
    c.beginPath();
    c.arc(x + d * w, y - h * 0.09, h * 0.1, 0, Math.PI * 2);
    c.fillStyle = css(COIL.iron);
    c.fill();
    ink(c, 1.8);
  }
  slab(c, x - w / 2, y - h * 0.22, w, h * 0.1, COIL.iron, { line: 1.9 });
  slab(c, x - w * 0.48, y - h, w * 0.96, h * 0.8, mix(col, COIL.night, 0.35), {
    line: 2.2,
    grain: 0.8,
    foot: 0.4,
    far: 0.14,
    pattern: (p) => {
      for (let k = 1; k < 12; k++) {
        p.beginPath();
        p.moveTo(x - w * 0.48 + (k * w * 0.96) / 12, y - h);
        p.lineTo(x - w * 0.48 + (k * w * 0.96) / 12, y);
        ink(p, 1.4, 0.4);
      }
    },
  });
  slab(
    c,
    x - w * 0.13,
    y - h * 0.94,
    w * 0.26,
    h * 0.7,
    mix(col, COIL.night, 0.5),
    {
      line: 1.9,
      far: 0.14,
    },
  );
}

/** The transformer's lid: the middle of its flat top, where Auralynx sits. */
export const LID = { x: W * 0.385, y: 372, w: 560 } as const;

/** The big transformer, close: ribbed tank, bushings aside, a flat lid. */
function bigTransformer(c: Ctx) {
  const { x, y, w } = LID;
  const foot = H * ROAD_TOP - 18;
  stormShade(c, (s) => footprint(s, x, foot + 22, w * 1.16, 54));
  // Cooling pipes each side, then the tank between them.
  for (const side of [-1, 1]) {
    for (let k = 0; k < 4; k++)
      slab(
        c,
        x + side * (w * 0.47 + k * 24) - 9,
        y + 40,
        18,
        foot - y - 62,
        mix(COIL.verdigris, COIL.night, 0.3),
        {
          line: 2,
          r: 8,
          brushed: "upright",
        },
      );
    for (const yy of [y + 34, foot - 40])
      slab(c, x + side * (w * 0.47 + 36) - 58, yy, 116, 16, COIL.steelDeep, {
        line: 2,
        r: 6,
      });
    insulators(c, x + side * (w * 0.47 + 36), y + 32, 24, 4, -1, COIL.copper);
  }
  slab(
    c,
    x - w * 0.46,
    y + 16,
    w * 0.92,
    foot - y - 16,
    mix(COIL.verdigris, COIL.steelDeep, 0.45),
    {
      line: 2.8,
      foot: 0.5,
      grain: 0.8,
      pattern: (p) => {
        for (let k = 0; k < 21; k++) {
          const px = x - w * 0.42 + k * w * 0.04;
          p.fillStyle = css(COIL.night, 0.34);
          p.fillRect(px, y + 66, 8, foot - y - 128);
          p.fillStyle = css(COIL.steelLit, 0.2);
          p.fillRect(px + 8, y + 66, 4, foot - y - 128);
        }
      },
    },
  );
  slab(c, x - w / 2, y, w, 26, COIL.steelLit, {
    line: 2.8,
    r: 7,
    brushed: "along",
  });
  hazardBand(c, x - w * 0.46, foot - 42, w * 0.92, 34);
  slab(c, x - w * 0.5, foot - 10, w, 20, COIL.slate, { line: 2.4 });
  // Its warning plate: a bolt in a triangle, no words.
  plate(
    c,
    [
      [x, y + 96],
      [x + 50, y + 182],
      [x - 50, y + 182],
    ],
    COIL.hazard,
    { line: 3, foot: 0, grain: 0.4 },
  );
  c.beginPath();
  c.moveTo(x + 8, y + 116);
  c.lineTo(x - 14, y + 150);
  c.lineTo(x - 1, y + 150);
  c.lineTo(x - 8, y + 174);
  c.lineTo(x + 15, y + 141);
  c.lineTo(x + 2, y + 141);
  c.closePath();
  c.fillStyle = css(COIL.hazardDark);
  c.fill();
  bloom(c, x, y + 10, w * 0.5, 60, COIL.west, 0.2);
}

function switchyard(c: Ctx) {
  cinders(c);
  wagon(c, 420, HY + 84, 330, COIL.tram);
  wagon(c, 790, HY + 84, 330, COIL.steel);
  wagon(c, 2790, HY + 84, 330, COIL.copper);
  wagon(c, 3160, HY + 84, 330, COIL.verdigris);
  track(c, W * 0.47, -240, 190);
  track(c, W * 0.49, 1010, 200);
  track(c, W * 0.52, 2620, 200);
  track(c, W * 0.54, 3880, 190);
  for (const [x, y, h, lamps] of [
    [940, HY + 96, 300, ["dark", "blue"]],
    [2430, HY + 96, 300, ["amber", "dark"]],
    [640, HY + 150, 420, ["red", "dark"]],
    [2960, HY + 150, 420, ["dark", "amber"]],
  ] as const) {
    stormShade(c, (s) => underfoot(s, x, y, 60));
    signalPost(c, x, y, h, lamps);
  }
  for (const [x, y, k] of [
    [240, HY + 130, 1.5],
    [3260, HY + 130, 1.5],
  ] as const) {
    stormShade(c, (s) => underfoot(s, x + 75 * k, y, 160 * k));
    machine(c, transformer(0, 0, 150, 4), x, y, k);
  }
  machine(c, capBank(0, 0, 4, 1), 2190, HY + 134, 1.1);
  puddle(c, 1000, 800, 150, COIL.west);
  puddle(c, 2700, 780, 170, COIL.east);
  bigTransformer(c);
  // Its lines, from each side's transformer.
  const side = LID.w * 0.47 + 36;
  wire(c, [478, 313], [LID.x - side, LID.y - 30], 14, 4, COIL.copper);
  wire(c, [LID.x + side, LID.y - 30], [3363, 313], 34, 4, COIL.copper);
  for (const [x, thrown] of [
    [780, false],
    [2700, true],
  ] as const) {
    stormShade(c, (s) => underfoot(s, x, 682, 110));
    switchLever(c, x, 680, 130, thrown);
  }
}

/** The sheen down a horseshoe's round bar: bright by one edge, dark by the other. */
function barLight(
  c: Ctx,
  {
    x,
    foot,
    h,
    w,
    t,
  }: { x: number; foot: number; h: number; w: number; t: number },
) {
  const sheen = (g: CanvasGradient) => {
    g.addColorStop(0, css(COIL.night, 0.35));
    g.addColorStop(0.26, css(COIL.cream, 0.42));
    g.addColorStop(0.44, css(COIL.cream, 0));
    g.addColorStop(1, css(COIL.night, 0.5));
    return g;
  };
  const bend = foot - w * 0.5;
  for (const [from, to] of [
    [x - w / 2, x - w / 2 + t],
    [x + w / 2, x + w / 2 - t],
  ]) {
    c.fillStyle = sheen(c.createLinearGradient(from, 0, to, 0));
    c.fillRect(Math.min(from, to), foot - h, t, bend - (foot - h));
  }
  c.fillStyle = sheen(
    c.createRadialGradient(x, bend, w / 2, x, bend, w / 2 - t),
  );
  c.fillRect(x - w / 2, bend, w, w / 2);
}

/**
 * A horseshoe magnet on its cradle, `h` high: a gatepost. Its side shows
 * toward the gate (`inward`, 1 right or -1 left), away from the lamps.
 */
function horseshoe(
  c: Ctx,
  x: number,
  foot: number,
  h: number,
  col: RGB,
  inward: 1 | -1,
) {
  const w = h * 0.56,
    t = w * 0.29,
    deep = [inward * t * 0.42, -t * 0.26] as const;
  const path = (p: Ctx) => {
    p.beginPath();
    p.moveTo(x - w / 2, foot - h);
    p.lineTo(x - w / 2 + t, foot - h);
    p.lineTo(x - w / 2 + t, foot - w * 0.5);
    p.arc(x, foot - w * 0.5, w / 2 - t, Math.PI, 0, true);
    p.lineTo(x + w / 2 - t, foot - h);
    p.lineTo(x + w / 2, foot - h);
    p.lineTo(x + w / 2, foot - w * 0.5);
    p.arc(x, foot - w * 0.5, w / 2, 0, Math.PI);
    p.closePath();
  };
  thickness(c, path, mix(col, COIL.night, 0.55), deep, 3);
  // The ends of its two poles, bare steel, lit from the sky.
  for (const px of [x - w / 2, x + w / 2 - t])
    plate(
      c,
      [
        [px, foot - h],
        [px + deep[0], foot - h + deep[1]],
        [px + t + deep[0], foot - h + deep[1]],
        [px + t, foot - h],
      ],
      COIL.steelLit,
      { line: 3, foot: 0, round: 0.4 },
    );
  form(c, path, { x: x - w / 2, y: foot - h, w, h }, col, {
    line: 3,
    grain: 0.7,
    foot: 0.4,
    pattern: (p) => {
      p.fillStyle = css(COIL.steelLit);
      p.fillRect(x - w / 2, foot - h, w, h * 0.17);
      p.fillStyle = css(COIL.night, 0.5);
      p.fillRect(x - w / 2, foot - h * 0.83, w, 4);
      barLight(p, { x, foot, h, w, t });
    },
  });
  // The concrete cradle its bend stands in, bolted down.
  plate(
    c,
    [
      [x - w * 0.5, foot - w * 0.2],
      [x + w * 0.5, foot - w * 0.2],
      [x + w * 0.62, foot + 10],
      [x - w * 0.62, foot + 10],
    ],
    COIL.slate,
    { line: 2.6, grain: 0.8, foot: 0.4 },
  );
  for (const d of [-0.42, 0.42])
    slab(c, x + d * w - 9, foot - 14, 18, 12, COIL.steelLit, { line: 2, r: 4 });
}

/** A handcart, tipped `turn`, stuck by its iron. */
function cart(c: Ctx, x: number, y: number, s: number, turn: number, col: RGB) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  slab(c, -s * 0.86, -s * 0.36, s * 0.44, s * 0.05, COIL.iron, {
    line: 1.8,
    r: 3,
  });
  plate(
    c,
    [
      [-s * 0.5, -s * 0.42],
      [s * 0.5, -s * 0.42],
      [s * 0.4, 0],
      [-s * 0.4, 0],
    ],
    col,
    {
      line: 2.3,
      grain: 0.7,
      foot: 0.3,
      pattern: (p) => {
        for (const yy of [-0.28, -0.14]) {
          p.beginPath();
          p.moveTo(-s * 0.5, s * yy);
          p.lineTo(s * 0.5, s * yy);
          ink(p, 1.6, 0.5);
        }
      },
    },
  );
  slab(c, -s * 0.54, -s * 0.46, s * 1.08, s * 0.07, COIL.steelLit, {
    line: 2,
    r: 3,
  });
  for (const d of [-0.25, 0.25]) {
    const box = { x: s * d - s * 0.16, y: -s * 0.1, w: s * 0.32, h: s * 0.32 };
    form(
      c,
      (p) => {
        p.beginPath();
        p.arc(s * d, s * 0.06, s * 0.16, 0, Math.PI * 2);
      },
      box,
      COIL.iron,
      { line: 2.2, grain: 0.2 },
    );
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3 + turn;
      c.beginPath();
      c.moveTo(
        s * d - Math.cos(a) * s * 0.13,
        s * 0.06 - Math.sin(a) * s * 0.13,
      );
      c.lineTo(
        s * d + Math.cos(a) * s * 0.13,
        s * 0.06 + Math.sin(a) * s * 0.13,
      );
      c.lineWidth = pen(4);
      c.strokeStyle = css(COIL.steelLit, 0.8);
      c.stroke();
    }
  }
  c.restore();
}

/** A tin bucket, `s` high, tipped `turn`. */
function bucket(c: Ctx, x: number, y: number, s: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.beginPath();
  c.arc(0, -s * 0.94, s * 0.44, Math.PI * 1.06, Math.PI * 1.94);
  ink(c, s * 0.03 + 2, 0.95);
  plate(
    c,
    [
      [-s * 0.46, -s],
      [s * 0.46, -s],
      [s * 0.33, 0],
      [-s * 0.33, 0],
    ],
    COIL.steelLit,
    {
      line: 2.6,
      brushed: "upright",
      foot: 0.4,
      pattern: (p) => {
        for (const yy of [-0.72, -0.22]) {
          p.beginPath();
          p.moveTo(-s * 0.5, s * yy);
          p.quadraticCurveTo(0, s * (yy + 0.07), s * 0.5, s * yy);
          ink(p, 2, 0.5);
        }
      },
    },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(0, -s, s * 0.47, s * 0.12, 0, 0, Math.PI * 2);
    },
    { x: -s * 0.47, y: -s * 1.12, w: s * 0.94, h: s * 0.24 },
    COIL.steelDeep,
    { line: 2.6, grain: 0.3 },
  );
  c.restore();
}

/** A claw hammer held to the magnet by its head at (x, y), its wood hanging. */
function hammer(c: Ctx, x: number, y: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  slab(c, -7, 0, 14, 112, COIL.woodLit, {
    line: 2.2,
    r: 6,
    brushed: "upright",
  });
  slab(c, -8.5, 66, 17, 48, COIL.tram, { line: 2, r: 7 });
  // Its head: the claw curling down to the left, the face to the right.
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(-10, -13);
      p.quadraticCurveTo(-34, -14, -44, 12);
      p.quadraticCurveTo(-28, 0, -10, 10);
      p.lineTo(16, 10);
      p.lineTo(18, 6);
      p.lineTo(28, 6);
      p.lineTo(28, 13);
      p.lineTo(40, 13);
      p.lineTo(40, -16);
      p.lineTo(28, -16);
      p.lineTo(28, -9);
      p.lineTo(18, -9);
      p.lineTo(16, -13);
      p.closePath();
    },
    { x: -44, y: -16, w: 84, h: 29 },
    COIL.steelLit,
    {
      line: 2.4,
      foot: 0.6,
      pattern: (p) => {
        p.fillStyle = css(COIL.cream, 0.6);
        p.fillRect(-26, -10, 42, 4);
        p.fillRect(29.5, -13, 9, 4);
      },
    },
  );
  c.restore();
}

const RUST = hex("#7c4a35");
function magnetYard(c: Ctx) {
  cinders(c);
  // A fence of rail ends to each side, and the gate in the middle of it.
  for (let x = 20; x < W; x += 74) {
    if (x > 1210 && x < 2400) continue;
    slab(c, x, HY - 40, 17, 168, COIL.steelDeep, {
      line: 2,
      brushed: "upright",
      foot: 0.5,
      far: 0.1,
    });
  }
  for (const [x, w] of [
    [-10, 1250],
    [2380, W - 2370],
  ] as const)
    for (const dy of [-14, 74])
      slab(c, x, HY + dy, w, 15, COIL.steel, { line: 2, brushed: "along" });
  const foot = HY + 158;
  stormShade(c, (s) => {
    for (const x of [1290, 2310]) underfoot(s, x, foot, 330);
    footprint(s, 480, foot + 36, 760, 50);
    footprint(s, 3110, foot + 36, 760, 50);
  });
  for (const x of [1290, 2310])
    horseshoe(
      c,
      x,
      foot,
      420,
      x < W / 2 ? COIL.tram : mix(COIL.west, COIL.night, 0.35),
      x < W / 2 ? 1 : -1,
    );
  // Carts on carts, by the heap, against each side of the fence.
  for (const [x, y, s, turn, col] of [
    [250, foot + 8, 230, 0.04, COIL.wood],
    [520, foot + 14, 240, -0.05, RUST],
    [770, foot + 10, 220, 0.1, COIL.steel],
    [380, foot - 112, 220, 0.24, COIL.verdigris],
    [640, foot - 108, 220, -0.3, COIL.wood],
    [510, foot - 214, 200, 0.6, COIL.copperDeep],
    [2870, foot + 10, 220, -0.08, COIL.copperDeep],
    [3110, foot + 14, 240, 0.05, COIL.steel],
    [3370, foot + 8, 230, -0.04, COIL.wood],
    [2990, foot - 110, 220, 0.28, RUST],
    [3250, foot - 112, 220, -0.2, COIL.verdigris],
    [3120, foot - 216, 200, -0.55, COIL.wood],
  ] as const)
    cart(c, x, y, s, turn, col);
  // Small iron on the magnets' feet: buckets, a wheel, spanners.
  // Each bucket's flat bottom sits on a limb's straight side.
  bucket(c, 1175, HY - 40, 84, -1.52);
  bucket(c, 2425, HY - 6, 84, 1.52);
  bucket(c, 1336, foot - 6, 74, 0.5);
  hammer(c, 1373, HY - 96, 0.32);
  hammer(c, 2228, HY - 62, -0.28);
  hammer(c, 2394, HY - 158, 0.42);
  stormShade(c, (s) => underfoot(s, 2620, foot + 26, 90));
  streetLamp(c, 2620, foot + 24, 430, "east", true, -1);
  puddle(c, 1010, 800, 160, COIL.west);
  puddle(c, 2640, 812, 190, COIL.east);
}

/** A bucket stuck to a magnet's foot, close to the eye, bottom left. */
function nearBucket(c: Ctx) {
  // The top of the bar, then its face: the paint, and the bare pole.
  const [top, up, back] = [250, 34, 30];
  for (const [from, to, col] of [
    [-60, 190, mix(COIL.tram, COIL.cream, 0.32)],
    [190, 256, mix(COIL.steelLit, COIL.cream, 0.35)],
  ] as const)
    plate(
      c,
      [
        [from, top],
        [from - back, top - up],
        [to - back, top - up],
        [to, top],
      ],
      col,
      { line: 4, grain: 0.4, foot: 0, round: 0.4 },
    );
  const sheen = (p: Ctx) => {
    const g = p.createLinearGradient(0, top, 0, 510);
    g.addColorStop(0, css(COIL.cream, 0.1));
    g.addColorStop(0.14, css(COIL.cream, 0.34));
    g.addColorStop(0.32, css(COIL.cream, 0));
    p.fillStyle = g;
    p.fillRect(-60, top, 330, 260);
  };
  slab(c, -60, top, 250, 260, COIL.tram, {
    line: 4,
    grain: 0.7,
    foot: 0.55,
    pattern: sheen,
  });
  slab(c, 190, top, 66, 260, COIL.steelLit, {
    line: 4,
    brushed: "upright",
    foot: 0.55,
    pattern: sheen,
  });
  bucket(c, 257, 370, 230, 1.57);
}

/** Rain close to the eye, thin and leaning, over any storm scene. */
function rain(c: Ctx) {
  const r = rng(417);
  c.lineCap = "round";
  for (let i = 0; i < 620; i++) {
    const x = r() * (W + 200) - 100,
      y = r() * H,
      l = 26 + r() * 62;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - l * 0.2, y + l);
    c.lineWidth = pen(1.6 + r() * 2.1);
    c.strokeStyle = css(
      x < W / 2 ? COIL.westCore : COIL.steelLit,
      0.14 + r() * 0.22,
    );
    c.stroke();
  }
}

export const SWITCHYARD_SET = {
  id: "switchyard",
  pictures: {
    switchyard: layer(switchyard),
    "magnet-yard": layer(magnetYard),
    "magnet-bucket": leftPiece(610, 500, nearBucket),
    "coilworks-rain": layer(rain),
  },
} satisfies ScenerySet;
