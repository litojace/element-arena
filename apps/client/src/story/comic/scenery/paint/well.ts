/**
 * What comes out of Pillarfoot's well (chapter 1, panels 8 and 16):
 * `well-bucket`, dripping on its rope, and `well-bubble`, the royal
 * bubble with a scroll in it. The scroll is blank: its words are lettered
 * over it in the player's language (docs/scenery-style.md, 5). The well is
 * modeled (scripts/comic-blender/well).
 */
import {
  blob,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  pen,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { timber } from "./camp-props";
import { VALE } from "./palette";
import { SEA, bubbleFilm, bubbleShine, royalSeal } from "./royal-letter";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const BUBBLE = { w: 640, h: 560 } as const;

/** The royal bubble: a scroll afloat in it, sealed with a crown of coral. */
function bubble(c: Ctx) {
  const x = BUBBLE.w / 2,
    y = BUBBLE.h / 2;
  const film = { x, y, rx: 304, ry: 266 };
  bubbleFilm(c, film);
  // The scroll, unrolled: a sheet between two curls.
  const top = y - 118,
    foot = y + 104,
    half = 226;
  const paper: RGB = [250, 236, 200];
  const sheet: [number, number][] = [];
  for (let k = 0; k <= 24; k++)
    sheet.push([
      x - half + (k / 24) * half * 2,
      top + Math.sin((k / 24) * Math.PI) * 9,
    ]);
  for (let k = 24; k >= 0; k--)
    sheet.push([
      x - half + (k / 24) * half * 2,
      foot + Math.sin((k / 24) * Math.PI) * 9,
    ]);
  trace(c, sheet);
  c.fillStyle = css(paper);
  c.fill();
  trace(c, sheet);
  grain(
    c,
    { x: x - half, y: top - 4, w: half * 2, h: foot - top + 22 },
    1.5,
    (tx, ty) => {
      const side = Math.abs(tx - x) / half;
      let col = tone(paper, (fbm(tx / 60, ty / 60, 87, 3) - 0.5) * 0.16);
      col = tone(col, -clamp01(side - 0.82) * 1.5);
      return [...col, 255];
    },
  );
  trace(c, sheet);
  ink(c, 2.6, 0.85);
  for (const d of [-1, 1]) {
    const cx = x + d * half;
    c.beginPath();
    c.roundRect(cx - 21, top - 13, 42, foot - top + 26, 20);
    const roll = c.createLinearGradient(cx - 21, 0, cx + 21, 0);
    roll.addColorStop(0, css(tone(paper, -0.12)));
    roll.addColorStop(0.35, css(tone(paper, 0.5)));
    roll.addColorStop(1, css(tone(paper, -0.4)));
    c.fillStyle = roll;
    c.fill();
    ink(c, 2.6, 0.85);
  }
  royalSeal(c, x, foot + 34);
  bubbleShine(c, film);
}

const BUCKET = { w: 300, h: 620 } as const;

/** The well's bucket on its rope, wet, a drop about to fall. */
function bucket(c: Ctx) {
  const x = BUCKET.w / 2,
    top = 330,
    foot = 540;
  const rope = (x0: number, y0: number, x1: number, y1: number) => {
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    c.lineWidth = pen(22.7);
    c.strokeStyle = css(VALE.woodShade);
    c.stroke();
    c.lineWidth = pen(16);
    c.strokeStyle = css(VALE.road);
    c.stroke();
    // Its twist.
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 13);
    for (let k = 0; k < n; k++) {
      const px = x0 + ((x1 - x0) * k) / n,
        py = y0 + ((y1 - y0) * k) / n;
      c.beginPath();
      c.moveTo(px - 5, py + 7);
      c.lineTo(px + 5, py);
      ink(c, 2, 0.55);
    }
  };
  rope(x, -10, x, 212);
  c.beginPath();
  c.moveTo(x - 92, top + 6);
  c.quadraticCurveTo(x - 84, 214, x, 206);
  c.quadraticCurveTo(x + 84, 214, x + 92, top + 6);
  ink(c, 13, 0.9);
  c.lineWidth = pen(5);
  c.strokeStyle = css(VALE.stoneShade);
  c.stroke();
  const side = (ty: number) => 98 - ((ty - top) / (foot - top)) * 20;
  const body = () => {
    c.beginPath();
    c.moveTo(x - side(top), top);
    c.lineTo(x - side(foot), foot);
    c.quadraticCurveTo(x, foot + 30, x + side(foot), foot);
    c.lineTo(x + side(top), top);
    c.closePath();
  };
  body();
  grain(c, { x: 0, y: top, w: BUCKET.w, h: foot - top + 30 }, 1.2, (tx, ty) => {
    const u = (tx - x) / side(ty);
    const stave = (Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI) * 9 + 4.5;
    let col = tone(VALE.wood, 0.06 - (u + 1) * 0.28);
    col = tone(col, (hash01(Math.floor(stave), 88) - 0.5) * 0.22);
    col = tone(col, (fbm(tx / 4, ty / 60, 89, 3) - 0.5) * 0.5);
    if (stave % 1 < 0.07) col = tone(col, -0.5);
    // Wet from the foot up.
    if (ty > foot - 74 + (fbm(tx / 26, 1, 90, 2) - 0.5) * 60)
      col = tone(col, -0.24);
    return [...col, 255];
  });
  c.save();
  body();
  c.clip();
  for (const at of [0.2, 0.72]) {
    const ty = top + (foot - top) * at;
    c.beginPath();
    c.moveTo(x - 104, ty);
    c.quadraticCurveTo(x, ty + 30, x + 104, ty);
    c.lineWidth = pen(29.3);
    c.strokeStyle = css(VALE.stoneDeep);
    c.stroke();
    c.lineWidth = pen(5.3);
    c.strokeStyle = css(VALE.stone, 0.5);
    c.stroke();
  }
  c.restore();
  body();
  ink(c, 3.4, 0.88);
  c.beginPath();
  c.ellipse(x, top, 98, 26, 0, 0, Math.PI * 2);
  c.fillStyle = css(VALE.woodLit);
  c.fill();
  ink(c, 3, 0.88);
  c.beginPath();
  c.ellipse(x, top + 4, 82, 18, 0, 0, Math.PI * 2);
  c.fillStyle = css(SEA.mid);
  c.fill();
  blob(c, x - 26, top + 2, 30, 6, SEA.foam, 0.8);
  // Drops, hanging and falling.
  for (const [dx, dy, s] of [
    [-34, 566, 9],
    [22, 584, 7],
  ] as const) {
    c.beginPath();
    c.moveTo(x + dx, dy - s * 1.9);
    c.bezierCurveTo(
      x + dx + s * 0.4,
      dy - s,
      x + dx + s,
      dy - s * 0.4,
      x + dx + s,
      dy + s * 0.2,
    );
    c.arc(x + dx, dy + s * 0.2, s, 0, Math.PI);
    c.bezierCurveTo(
      x + dx - s,
      dy - s * 0.4,
      x + dx - s * 0.4,
      dy - s,
      x + dx,
      dy - s * 1.9,
    );
    c.closePath();
    c.fillStyle = css(SEA.lit);
    c.fill();
    ink(c, 2, 0.8);
  }
  // Timber above it: the crossbeam it hangs from.
  timber(
    c,
    [
      [0, 0],
      [BUCKET.w, 0],
      [BUCKET.w, 34],
      [0, 38],
    ],
    91,
    [1, 0],
  );
}

export const WELL_SET = {
  id: "well",
  pictures: {
    "well-bubble": { ...BUBBLE, scale: DEN_SCALE, paint: bubble },
    "well-bucket": { ...BUCKET, scale: DEN_SCALE, paint: bucket },
  },
} satisfies ScenerySet;
