/**
 * Two yards by Coilworks' railway (chapter 7, panels 6 and 8). The
 * Switchyard: signal posts over fanned tracks, and the humming transformer
 * whose flat lid Auralynx sits on. The Magnet Yard is magnet-yard.ts.
 */
import {
  capBank,
  transformer,
} from "../../../../world-art/conductor-ring-parts";
import { FRAME, HORIZON, ROAD_TOP } from "../vale-frame";
import { bloom, css, ink, mix, pen, rng, type Ctx, type RGB } from "./brush";
import {
  footprint,
  plate,
  puddle,
  slab,
  stormShade,
  underfoot,
} from "./coilworks-form";
import { layer, leftPiece } from "./coilworks-frame";
import { cinders } from "./coilworks-ground";
import {
  hazardBand,
  insulators,
  machine,
  signalPost,
  switchLever,
  wire,
} from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import { magnetYard, nearBucket } from "./magnet-yard";
import type { ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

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
export function bigTransformer(c: Ctx) {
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
  soft: { "switchyard-soft": { from: "switchyard", blur: 9 } },
} satisfies ScenerySet;
