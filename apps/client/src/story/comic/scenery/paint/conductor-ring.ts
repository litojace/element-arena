/**
 * The Conductor Ring, where the Storm Twins conduct (chapter 7, panels 9 to
 * 17): its lower deck with switch three's lever; its top, behind the copper
 * barrier, with a coil at each side; and its south stair at dawn
 * (conductor-ring-south.ts). Its machines are the raid arena's own (world-art/conductor-ring-parts.ts).
 */
import { RING_CAP } from "../ring-cap";
import {
  capBank,
  desk,
  spool,
  teslaCoil,
} from "../../../../world-art/conductor-ring-parts";
import { FRAME, HORIZON } from "../vale-frame";
import { bloom, css, fbm, ink, mix, pen, type Ctx, type RGB } from "./brush";
import { closeBy } from "./coilworks-close";
import { plate, slab, stormShade, underfoot } from "./coilworks-form";
import { layer, leftPiece } from "./coilworks-frame";
import { cut } from "./cut-picture";
import { slabFloor } from "./coilworks-ground";
import { house } from "./coilworks-houses";
import {
  copperBarrier,
  dischargeBall,
  hazardBand,
  machine,
  standingCoil,
  switchLever,
} from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import { south, stair } from "./conductor-ring-south";
import type { ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** Where the deck meets the barrier. */
const DECK = HY + 92;

/** The town far below, past the barrier: its roofs, its lit windows. */
function townBelow(c: Ctx, y: number) {
  for (let row = 0; row < 3; row++)
    for (
      let x = -20 + row * 24, k = 0;
      x < W + 50;
      x += 58 + row * 12 + (k % 3) * 8, k++
    )
      house(
        c,
        {
          x,
          y: y - 92 + row * 38,
          s: 50 + row * 13 + (k % 4) * 4,
          floors: ([1, 2, 1] as const)[k % 3],
          roof: (["gable", "vault", "flat", "gable", "spool"] as const)[k % 5],
          wall: (["slate", "plum", "teal", "rust"] as const)[k % 4],
          side: x < W / 2 ? "west" : "east",
          seed: 700 + row * 90 + k,
          far: 0.5 - row * 0.13,
        },
        true,
      );
  bloom(c, W / 2, y - 60, W * 0.7, 70, COIL.haze, 0.35);
}

const deckFloor = (c: Ctx, top: number, col: RGB) =>
  slabFloor(c, {
    top,
    rows: [top + 30, top + 74, top + 132, top + 206, H],
    col,
    lit: COIL.steelLit,
    pitch: 190,
    widen: 360,
    grain: [160, 5],
    riveted: true,
  });

/** The deck's painted ring and its live copper rail, blue then yellow. */
function deckRing(c: Ctx) {
  const x = W / 2,
    y = DECK + 150;
  for (const [rx, ry, w, col, a] of [
    [1180, 98, 34, COIL.copperDeep, 0.9],
    [1180, 98, 16, COIL.copperLit, 0.9],
    [1010, 80, 7, COIL.copper, 0.55],
  ] as const) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.lineWidth = pen(w);
    c.strokeStyle = css(col, a);
    c.stroke();
  }
  bloom(c, x - 900, y, 700, 110, COIL.west, 0.22);
  bloom(c, x + 900, y, 700, 110, COIL.east, 0.18);
}

const COILS = [
  { x: 560, k: 2.05, seed: 3 },
  { x: 3040, k: 2.05, seed: 8 },
] as const;
const coilAt = (
  c: Ctx,
  { x, k, seed }: (typeof COILS)[number],
  y: number,
  glow: boolean,
) => standingCoil(c, x, y, k, seed, { glow });

/** A coil's copper strap, from its plinth's foot down to the deck's ring. */
function strap(c: Ctx, x: number) {
  const inward = x < W / 2 ? 1 : -1;
  const ends = [x + inward * 74, DECK + 56, x + inward * 128, DECK + 122];
  for (const [w, col] of [
    [13, COIL.copperDeep],
    [8, COIL.copperLit],
  ] as const) {
    c.beginPath();
    c.moveTo(ends[0], ends[1]);
    c.quadraticCurveTo(ends[0] + inward * 10, ends[1] + 42, ends[2], ends[3]);
    c.lineWidth = pen(w);
    c.strokeStyle = css(col);
    c.stroke();
  }
}

function top(c: Ctx) {
  townBelow(c, DECK - 66);
  hazardBand(c, -10, DECK - 12, W + 20, 26);
  deckFloor(c, DECK + 12, mix(COIL.steel, COIL.night, 0.18));
  deckRing(c);
  copperBarrier(c, -20, DECK + 8, W + 40, 128, 17);
  stormShade(c, (s) => {
    for (const { x } of COILS) underfoot(s, x, DECK + 64, 210);
  });
  for (const at of COILS) {
    strap(c, at.x);
    coilAt(c, at, DECK + 60, false);
  }
}

/** Only the light at the two back coils: over the top while they're live. */
function topLive(c: Ctx) {
  for (const { x, k, seed } of COILS) {
    c.save();
    c.translate(x, DECK + 60);
    c.scale(k, k);
    dischargeBall(c, true);
    teslaCoil(0, 0, seed).glow?.(c);
    c.restore();
  }
}

/** A coil close to the eye, at the frame's left; live, or silent. */
const NEAR_COIL = { w: 900, h: 900, x: 270, k: 3.1 } as const;
const nearCoil = (glow: boolean) => (c: Ctx) => {
  const { w, h, x, k } = NEAR_COIL;
  standingCoil(c, x, h - 18, k, 5, { glow });
  if (!glow) return;
  // Its light thins out before the picture's edge.
  const g = c.createLinearGradient(w - 260, 0, w, 0);
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "source-over";
};

/** The barrier's copper cap, across the foot of the frame. */
function nearCap(c: Ctx) {
  const y = H - 74;
  slab(c, -20, y + 18, W + 40, 80, COIL.steel, {
    line: 3,
    brushed: "along",
    foot: 0.5,
  });
  slab(c, -20, y, W + 40, 34, COIL.copper, {
    line: 3.4,
    r: 14,
    brushed: "along",
    round: 0.8,
    foot: 0.3,
    pattern: (p) => {
      for (let k = 0; k < 40; k++) {
        const x = fbm(k * 3.1, 2, 7, 2) * W * 1.4 - W * 0.2;
        bloom(p, x, y + 22, 60, 12, COIL.verdigris, 0.4);
      }
    },
  });
  for (let x = 160; x < W; x += 480)
    slab(c, x - 26, y - 5, 52, 46, COIL.steelLit, { line: 2.8, r: 7 });
}

/** The lower deck: the upper terrace's wall behind, its stair, its lamps. */
function lower(c: Ctx) {
  const foot = DECK + 6,
    wall = 236;
  const cap = foot - wall;
  // The top deck's barrier, over the wall's edge, and its coils past it.
  for (const [x, seed] of [
    [980, 4],
    [2620, 9],
  ] as const)
    standingCoil(c, x, cap - 4, 1.05, seed);
  copperBarrier(c, -20, cap + 6, W + 40, 76, 21);
  slab(c, -10, cap, W + 20, wall, mix(COIL.steelDeep, COIL.steel, 0.35), {
    line: 0,
    grain: 0.6,
    brushed: "upright",
    foot: 0.5,
    round: 0.3,
    pattern: (p) => {
      for (let x = 60; x < W; x += 226) {
        p.beginPath();
        p.moveTo(x, cap);
        p.lineTo(x, foot);
        ink(p, 2.4, 0.55);
        for (let yy = cap + 22; yy < foot; yy += 38) {
          p.beginPath();
          p.arc(x + 14, yy, 3, 0, Math.PI * 2);
          p.fillStyle = css(COIL.steelLit, 0.6);
          p.fill();
        }
      }
    },
  });
  slab(c, -10, cap - 6, W + 20, 18, COIL.steelLit, {
    line: 2.4,
    brushed: "along",
  });
  for (let x = 170; x < W; x += 452) {
    if (Math.abs(x - W / 2) < 330) continue;
    slab(c, x - 15, cap + 58, 30, 16, COIL.iron, { line: 2, r: 4 });
    c.beginPath();
    c.arc(x, cap + 80, 11, 0, Math.PI * 2);
    c.fillStyle = css(COIL.glassCore);
    c.fill();
    ink(c, 1.8);
    bloom(c, x, cap + 120, 150, 120, COIL.glassLit, 0.34);
  }
  deckFloor(c, foot, mix(COIL.steel, COIL.night, 0.1));
  hazardBand(c, -10, foot - 16, W + 20, 24);
  frontStair(c, W / 2, foot + 22, cap - 6, 440);
  for (const [prop, x, y, k] of [
    [capBank(0, 0, 5, 1), 2560, foot + 34, 1.5],
    [desk(0, 0, 90, 3), 3020, foot + 40, 1.7],
    [spool(0, 0, 40, "#ffc53d"), 3370, foot + 64, 1.5],
  ] as const) {
    stormShade(c, (s) => underfoot(s, x + 60 * k, y, 130 * k));
    machine(c, prop, x, y, k);
  }
}

/** A steel stair seen from its foot, `w` wide, climbing from y to top. */
function frontStair(c: Ctx, x: number, y: number, up: number, w: number) {
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = i / n,
      half = (w / 2) * (1 - t * 0.2);
    const y0 = y + (up - y) * t,
      rise = (y - up) / n;
    slab(c, x - half, y0 - rise, half * 2, rise * 0.4, COIL.steelLit, {
      line: 1.8,
      brushed: "along",
    });
    slab(c, x - half, y0 - rise * 0.6, half * 2, rise * 0.62, COIL.steelDeep, {
      line: 1.8,
      foot: 0.4,
    });
  }
  for (const side of [-1, 1])
    plate(
      c,
      [
        [x + side * w * 0.53, y + 4],
        [x + side * w * 0.48, y + 4],
        [x + side * w * 0.385, up - 60],
        [x + side * w * 0.42, up - 60],
      ],
      COIL.copper,
      { line: 2.4, foot: 0.2 },
    );
}

const leverPiece = (c: Ctx) => {
  stormShade(c, (s) => underfoot(s, 230, 520, 320));
  switchLever(c, 230, 516, 430, true);
};

export const CONDUCTOR_RING_SET = {
  id: "conductor-ring",
  soft: {
    "ring-top-soft": { from: "ring-top", blur: 9 },
    "ring-lower-soft": { from: "ring-lower", blur: 9 },
    "ring-south-soft": { from: "ring-south", blur: 9 },
  },
  pictures: {
    "ring-top": layer(top),
    "ring-top-live": layer(topLive),
    "ring-lower": layer(lower),
    "ring-cap": cut(RING_CAP, nearCap),
    "ring-south": layer(south, { opaque: true }),
    "ring-stair": layer(stair),
    // Someone from the chest up on that stair's deck: its floor under them.
    "ring-deck-close": closeBy(stair, 2.3),
    "ring-coil": leftPiece(NEAR_COIL.w, NEAR_COIL.h, nearCoil(true)),
    "ring-coil-still": leftPiece(NEAR_COIL.w, NEAR_COIL.h, nearCoil(false)),
    "ring-lever": leftPiece(460, 540, leverPiece),
  },
} satisfies ScenerySet;
