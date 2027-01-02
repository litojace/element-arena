/**
 * What the finale's last pages need beside the places they are in:
 * `vale-gates-lit`, the far Coliseum's gates open, very bright, laid over
 * the Vale's own (vale.ts, where they are shut); `suitcase-open`, somebody's
 * first day; and `cream`, what the last page fades to.
 */
import { FRAME } from "../vale-frame";
import {
  bloom,
  castShade,
  css,
  hex,
  ink,
  mix,
  pen,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

/** The great gate's part of the frame, its light round it (backdrops/vale.ts
 *  lays it there). */
const LIT = { x: 1822, y: 340, w: 240, h: 190 } as const;
/** The far Coliseum's doorway in `vale-far`, measured in the frame: its round
 *  arch, and the door within it, under a flat lintel. It is seen a little from
 *  the west, so more of its east jamb shows. */
const ARCH = { x: 1943.5, half: 38, spring: 422 } as const;
const DOOR = { left: 1911, right: 1972.5, top: 396.5, foot: 488 } as const;
/** How much of each open leaf shows, folded back on its jamb. */
const LEAVES = [
  { x: DOOR.left, w: 6, lit: 0.2 },
  { x: DOOR.right - 11, w: 11, lit: 0.42 },
] as const;
const WOOD: RGB = [128, 88, 64],
  LIGHT: RGB = [255, 214, 128];

/** The doorway: the door's own box, its corners cut by the arch. */
function doorway(c: Ctx) {
  c.beginPath();
  c.moveTo(ARCH.x - ARCH.half, DOOR.foot);
  c.lineTo(ARCH.x - ARCH.half, ARCH.spring);
  c.arc(ARCH.x, ARCH.spring, ARCH.half, Math.PI, 0);
  c.lineTo(ARCH.x + ARCH.half, DOOR.foot);
  c.closePath();
  c.clip();
  c.beginPath();
  c.rect(DOOR.left, DOOR.top, DOOR.right - DOOR.left, DOOR.foot - DOOR.top);
  c.clip();
}

function gatesLit(c: Ctx) {
  const middle = (DOOR.left + DOOR.right) / 2,
    high = DOOR.foot - DOOR.top;
  c.save();
  c.translate(-LIT.x, -LIT.y);
  // The light it throws on the porch and the steps…
  bloom(c, middle, DOOR.foot - 42, 116, 92, [255, 222, 130], 0.7);
  bloom(c, middle, DOOR.foot + 5, 76, 20, [255, 236, 170], 1);
  // … the doorway full of it, and its two leaves.
  c.save();
  doorway(c);
  c.fillStyle = css(LIGHT);
  c.fillRect(DOOR.left, DOOR.top, DOOR.right - DOOR.left, high);
  for (const { x, w, lit } of LEAVES) {
    c.fillStyle = css(mix(WOOD, LIGHT, lit));
    c.fillRect(x, DOOR.top, w, high);
    c.fillStyle = css(mix(WOOD, LIGHT, lit - 0.2));
    for (const band of [0.36, 0.8]) c.fillRect(x, DOOR.top + high * band, w, 3);
  }
  bloom(c, middle - 2, DOOR.foot - 26, 30, 62, [255, 250, 222], 1);
  c.restore();
  c.restore();
}

const CASE = { w: 300, h: 210 } as const;
const HIDE: RGB = hex("#a8653f"),
  LINING: RGB = hex("#f0cfa0");

const STARS = { w: 260, h: 90 } as const;
/**
 * Where the stars going round a bumped head are, in degrees: the near ones
 * to each side of its brow, the far ones behind its crown.
 */
const NEAR_STARS = [25, 155],
  FAR_STARS = [215, 250, 290, 325];
const stars = (at: readonly number[]) => (c: Ctx) => {
  for (const degrees of at) {
    const turn = (degrees * Math.PI) / 180;
    // The far side's are smaller.
    const size = 15 + Math.sin(turn) * 5;
    const x = STARS.w / 2 + Math.cos(turn) * 104,
      y = STARS.h / 2 + Math.sin(turn) * 27;
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2 + turn,
        r = k % 2 ? size * 0.5 : size;
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.closePath();
    c.fillStyle = css(hex("#ffd65b"));
    c.fill();
    ink(c, 2.6, 0.85);
  }
};

/** Packed for a first day: shut, its two straps done up. */
function suitcaseShut(c: Ctx) {
  castShade(c, (s) => {
    s.beginPath();
    s.ellipse(120, 158, 112, 11, 0, 0, Math.PI * 2);
    s.fill();
  });
  c.beginPath();
  c.roundRect(82, 12, 58, 34, 14);
  c.lineWidth = pen(11);
  c.strokeStyle = css(tone(HIDE, -0.4));
  c.stroke();
  c.beginPath();
  c.roundRect(12, 34, 198, 124, 14);
  c.fillStyle = css(HIDE);
  c.fill();
  ink(c, 2.8, 0.85);
  c.beginPath();
  c.moveTo(12, 92);
  c.lineTo(210, 92);
  ink(c, 2, 0.6);
  for (const x of [48, 158]) {
    c.beginPath();
    c.rect(x, 34, 16, 124);
    c.fillStyle = css(tone(HIDE, -0.3));
    c.fill();
    ink(c, 1.8, 0.6);
    c.beginPath();
    c.roundRect(x - 3, 82, 22, 18, 4);
    c.fillStyle = css(LINING);
    c.fill();
    ink(c, 1.8, 0.7);
  }
}

/** Burst open on the cobbles, half of what it held out of it. */
function suitcase(c: Ctx) {
  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    col: RGB,
    line = 2.8,
  ) => {
    c.beginPath();
    c.roundRect(x, y, w, h, 12);
    c.fillStyle = css(col);
    c.fill();
    ink(c, line, 0.85);
  };
  castShade(c, (s) => {
    s.beginPath();
    s.ellipse(158, 192, 138, 12, 0, 0, Math.PI * 2);
    s.fill();
  });
  // The lid, leaning back; its lining.
  c.save();
  c.translate(60, 116);
  c.transform(1, 0, -0.16, 1, 0, 0);
  box(0, -100, 190, 104, HIDE);
  box(13, -88, 164, 84, LINING, 2);
  c.restore();
  // What is in it, over the edge: a scarf, a sock, a small round lamp.
  const roll = (x: number, y: number, rx: number, ry: number, col: RGB) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = css(col);
    c.fill();
    ink(c, 2.2, 0.75);
  };
  roll(98, 116, 36, 22, hex("#79cdb8"));
  roll(154, 112, 34, 26, hex("#f6bd60"));
  roll(208, 118, 28, 20, hex("#e88aa6"));
  // Its body, straps and corners.
  box(52, 120, 200, 72, HIDE);
  for (const x of [88, 200]) {
    c.beginPath();
    c.rect(x, 120, 16, 72);
    c.fillStyle = css(tone(HIDE, -0.3));
    c.fill();
    ink(c, 1.8, 0.6);
  }
  c.beginPath();
  c.roundRect(134, 146, 36, 12, 6);
  c.fillStyle = css(tone(HIDE, -0.4));
  c.fill();
  ink(c, 2, 0.7);
  // The scarf, out over the front and along the ground.
  c.beginPath();
  c.moveTo(60, 122);
  c.quadraticCurveTo(38, 150, 44, 184);
  c.quadraticCurveTo(26, 192, 10, 188);
  c.lineTo(12, 202);
  c.quadraticCurveTo(48, 208, 66, 194);
  c.quadraticCurveTo(62, 156, 86, 126);
  c.closePath();
  c.fillStyle = css(hex("#79cdb8"));
  c.fill();
  ink(c, 2.4, 0.8);
}

/** This very shade stays one flat colour as a webp; its neighbours blotch. */
const cream = (c: Ctx) => {
  c.fillStyle = "#f7edd9";
  c.fillRect(0, 0, FRAME.w, FRAME.h);
};

export const FINALE_GOODBYES_SET = {
  id: "finale-goodbyes",
  pictures: {
    "vale-gates-lit": { w: LIT.w, h: LIT.h, paint: gatesLit },
    "dizzy-stars": { ...STARS, paint: stars(NEAR_STARS) },
    "dizzy-stars-far": { ...STARS, paint: stars(FAR_STARS) },
    suitcase: { w: 240, h: 176, paint: suitcaseShut },
    "suitcase-open": { ...CASE, paint: suitcase },
    cream: {
      w: FRAME.w,
      h: FRAME.h,
      opaque: true,
      scale: DEN_SCALE / 40,
      paint: cream,
    },
  },
} satisfies ScenerySet;
