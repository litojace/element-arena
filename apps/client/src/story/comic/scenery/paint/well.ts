/**
 * Pillarfoot's well, seen from over its rim (chapter 1, panels 8 and 16),
 * from the same place both times. `well-dry`: its shaft of old stones going
 * down into the dark, to a dry bed; `well-full`: the same well the next
 * morning, brimming with seawater. Who leans over it stands behind it, so
 * the well is also a picture of its own in front of the cast
 * (`well-dry-lip`, `well-full-lip`). Also
 * `well-bucket`, dripping on its rope, and `well-bubble`, the royal
 * bubble with a scroll in it. The scroll is blank: its words are lettered
 * over it in the player's language (docs/scenery-style.md, 5).
 */
import { FRAME } from "../vale-frame";
import {
  blob,
  bloom,
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { timber } from "./camp-props";
import { NIGHT_WASH, washOver } from "./night-wash";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { masonryAt } from "./stonework";
import { grassAt } from "./vale-ground";
import { pebble } from "./vale-props";

const { w: W, h: H } = FRAME;
const CX = W / 2;

/** An oval on the ground or in the shaft: its middle's height, its radii. */
interface Oval {
  y: number;
  rx: number;
  ry: number;
}
/** A well as the eye sees it: its mouth, and what lies at its bottom. */
interface WellView {
  mouth: Oval;
  /** The bed (dry) or the water's face (full). */
  bed: Oval;
  /** How wide the lip's stones are on screen. */
  lip: number;
  /** Seawater in it, to the brim. */
  wet: boolean;
}

/** Low in the frame: its far rim leaves room for who leans over it. */
const MOUTH: Oval = { y: H * 0.9, rx: 1010, ry: 340 };
const DRY: WellView = {
  mouth: MOUTH,
  bed: { y: H * 0.93, rx: 400, ry: 128 },
  lip: 130,
  wet: false,
};
const FULL: WellView = {
  mouth: MOUTH,
  bed: { y: H * 0.925, rx: 985, ry: 325 },
  lip: 130,
  wet: true,
};

const oval = (c: Ctx, o: Oval, grow = 0) =>
  c.ellipse(CX, o.y, o.rx + grow, o.ry + grow * 0.62, 0, 0, Math.PI * 2);

/** How far out of an oval a point is: 1 on its edge. */
const reach = (o: Oval, x: number, y: number) =>
  Math.hypot((x - CX) / o.rx, (y - o.y) / o.ry);

/**
 * The square's worn ground round the well: cobbles sunk in grass. Farther
 * off, up the frame, the light flattens it and its joints fade, so a caption
 * reads there.
 */
function ground(c: Ctx) {
  const base = mix(VALE.stone, VALE.road, 0.35);
  c.beginPath();
  c.rect(0, 0, W, H);
  grain(c, { x: 0, y: 0, w: W, h: H }, 2, (x, y) => {
    const stones = masonryAt(x, y * 1.35, {
      course: 74,
      block: 96,
      seed: 61,
      base,
      moss: 0.45,
    });
    const grass = grassAt(x, y, 62, 17, 0);
    const over = clamp01((fbm(x / 210, y / 130, 63, 3) - 0.43) * 6);
    const far = clamp01(1.45 - y / (H * 0.2)) * 0.72;
    return [...mix(mix(stones, grass, over), tone(base, 0.18), far), 255];
  });
  const r = rng(64);
  for (let i = 0; i < 70; i++)
    pebble(c, r() * W, r() * H, 4 + r() * 8, 420 + i);
}

/** The shaft between the mouth and the bed, course under course. */
function shaft(c: Ctx, view: WellView) {
  const { mouth, bed, wet } = view;
  const at = (t: number): Oval => ({
    y: mouth.y + (bed.y - mouth.y) * t,
    rx: mouth.rx + (bed.rx - mouth.rx) * t,
    ry: mouth.ry + (bed.ry - mouth.ry) * t,
  });
  c.beginPath();
  oval(c, mouth, 8);
  grain(
    c,
    {
      x: CX - mouth.rx - 10,
      y: mouth.y - mouth.ry - 10,
      w: mouth.rx * 2 + 20,
      h: mouth.ry * 2 + 20,
    },
    2,
    (x, y) => {
      // Which ring of the shaft this texel is on: 0 the mouth, 1 the bed.
      let lo = 0,
        hi = 1;
      for (let i = 0; i < 12; i++) {
        const m = (lo + hi) / 2;
        if (reach(at(m), x, y) > 1) hi = m;
        else lo = m;
      }
      const t = (lo + hi) / 2,
        o = at(t);
      const a = Math.atan2((y - o.y) / o.ry, (x - CX) / o.rx);
      // Rings crowd together as they go down.
      const deep = (mouth.rx / o.rx - 1) * 620;
      const course = wet ? 60 : 88,
        base = mix(VALE.pebble, VALE.stone, 0.45);
      let col = masonryAt((a / Math.PI) * 1000 + 1000, deep, {
        course,
        block: 150,
        seed: 66,
        base,
        moss: 0.5,
      });
      // The near wall is seen edge on: its courses, thinner than their own
      // joints there, melt into plain stone.
      const seen = Math.hypot(
        (mouth.rx - bed.rx) * Math.cos(a),
        mouth.y - bed.y + (mouth.ry - bed.ry) * Math.sin(a),
      );
      const each = (seen * course) / ((mouth.rx / bed.rx - 1) * 620);
      col = mix(tone(base, -0.12), col, clamp01((each - 15) / 15));
      // The morning sun reaches down its east side; the west is in shade,
      // and the dry shaft is lost in the dark on its way down.
      const lit = Math.cos(a) * 0.2 + Math.sin(a) * 0.1;
      col = tone(col, lit * (1 - t * 0.6) - t * (wet ? 0.1 : 0.78));
      return [...col, 255];
    },
  );
}

/**
 * Mud plates (Voronoi cells): how far a point is from the nearest split
 * between two of them, and which plate it is on, 0 to 1.
 */
function plates(x: number, y: number, seed: number) {
  const wx = x + (fbm(x * 1.7, y * 1.7, seed + 1, 2) - 0.5) * 0.35,
    wy = y + (fbm(x * 1.7, y * 1.7, seed + 2, 2) - 0.5) * 0.35;
  let near = 9,
    next = 9,
    plate = 0;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const cx = Math.floor(wx) + i,
        cy = Math.floor(wy) + j;
      const px = cx + 0.12 + hash01(cx, cy * 1.31 + seed) * 0.76,
        py = cy + 0.12 + hash01(cy, cx * 1.73 + seed + 9) * 0.76;
      const d = Math.hypot(wx - px, wy - py);
      if (d < near) {
        next = near;
        near = d;
        plate = hash01(cx * 2.1, cy + seed);
      } else if (d < next) next = d;
    }
  return { edge: next - near, plate };
}

/** The dry bed: cracked mud, pebbles, a few leaves, in the shaft's dark. */
function dryBed(c: Ctx, o: Oval) {
  c.beginPath();
  oval(c, o, 4);
  grain(
    c,
    { x: CX - o.rx - 6, y: o.y - o.ry - 6, w: o.rx * 2 + 12, h: o.ry * 2 + 12 },
    1.5,
    (x, y) => {
      // Dried mud splits into plates: dark between them, their rims curled
      // up to the light, some split wider than others.
      const { edge, plate } = plates(x / 74, y / 40, 68);
      let col = mix(VALE.soil, VALE.road, fbm(x / 70, y / 30, 69, 3));
      col = tone(col, (plate - 0.5) * 0.16);
      const gap = 0.035 + fbm(x / 130, y / 60, 72, 2) * 0.07;
      if (edge < gap) col = tone(col, -0.5 * clamp01((gap - edge) / 0.03));
      else if (edge < gap + 0.07) col = tone(col, 0.1);
      col = tone(col, (valueNoise(x / 2, y / 2, 70) - 0.5) * 0.16);
      const d = reach(o, x, y);
      return [...tone(col, -0.2 - clamp01(d - 0.3) * 0.5), 255];
    },
  );
  const r = rng(71);
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2,
      k = 0.55 + r() * 0.4;
    pebble(
      c,
      CX + Math.cos(a) * o.rx * k,
      o.y + Math.sin(a) * o.ry * k,
      5 + r() * 9,
      470 + i,
    );
  }
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2,
      k = 0.4 + r() * 0.5;
    c.save();
    c.translate(CX + Math.cos(a) * o.rx * k, o.y + Math.sin(a) * o.ry * k);
    c.rotate(r() * Math.PI);
    c.beginPath();
    c.moveTo(-14, 0);
    c.quadraticCurveTo(0, -9, 15, 0);
    c.quadraticCurveTo(0, 9, -14, 0);
    c.fillStyle = css(r() < 0.5 ? VALE.leafLit : VALE.rockLit);
    c.fill();
    ink(c, 1.2, 0.6);
    c.restore();
  } // The dark lies on the pebbles and leaves too.
  c.beginPath();
  oval(c, o, 4);
  c.fillStyle = "rgba(38, 24, 24, .4)";
  c.fill();
}

const SEA = {
  deep: [22, 92, 116] as RGB,
  mid: [48, 150, 162] as RGB,
  lit: [142, 220, 208] as RGB,
  foam: [240, 252, 246] as RGB,
};

/** Seawater to the brim: light in a net on it, foam where it laps stone. */
function sea(c: Ctx, o: Oval) {
  c.beginPath();
  oval(c, o);
  grain(
    c,
    { x: CX - o.rx, y: o.y - o.ry, w: o.rx * 2, h: o.ry * 2 },
    1.5,
    (x, y) => {
      const d = reach(o, x, y);
      const wx = x + (fbm(x / 120, y / 60, 73, 3) - 0.5) * 90,
        wy = y * 1.9 + (fbm(x / 110, y / 70, 74, 3) - 0.5) * 90;
      const net = 1 - Math.abs(2 * fbm(wx / 105, wy / 105, 75, 2) - 1);
      let col = mix(SEA.mid, SEA.deep, clamp01(d * 1.15 - 0.15));
      col = mix(col, SEA.lit, clamp01((net - 0.86) * 6) * 0.62);
      // The far side mirrors the morning sky.
      const sky = clamp01((o.y - y) / o.ry);
      col = mix(col, VALE.skyHigh, sky ** 2 * 0.42);
      const lap = 0.965 + (fbm(x / 40, y / 26, 76, 3) - 0.5) * 0.07;
      if (d > lap) col = mix(col, SEA.foam, clamp01((d - lap) * 26) * 0.85);
      return [...col, 255];
    },
  );
  c.beginPath();
  oval(c, o);
  ink(c, 1.8, 0.45);
  const r = rng(77);
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2,
      k = 0.86 + r() * 0.1,
      s = 4 + r() * 11;
    c.beginPath();
    c.arc(
      CX + Math.cos(a) * o.rx * k,
      o.y + Math.sin(a) * o.ry * k,
      s,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(SEA.foam, 0.32);
    c.fill();
    c.lineWidth = pen(1.6);
    c.strokeStyle = css(SEA.foam, 0.9);
    c.stroke();
  }
}

/** What the well holds: its shaft, and the sea or the dry bed in it. */
function inside(c: Ctx, view: WellView) {
  shaft(c, view);
  if (view.wet) sea(c, view.bed);
  else dryBed(c, view.bed);
}

/** The whole well, its lip round its brim, in front of who stands behind. */
const wellInFront = (view: WellView) => {
  const stones = lip(view);
  return (c: Ctx) => {
    inside(c, view);
    stones(c);
  };
};

/** The lip: one ring of big worn stones, seen from above. */
function lip(view: WellView) {
  const { mouth, lip: wide } = view;
  const ring = (c: Ctx) => {
    c.beginPath();
    oval(c, mouth, wide);
    oval(c, mouth);
  };
  return (c: Ctx) => {
    c.save();
    ring(c);
    c.clip("evenodd");
    c.beginPath();
    c.rect(0, 0, W, H);
    grain(c, { x: 0, y: 0, w: W, h: H }, 1.5, (x, y) => {
      const a = Math.atan2((y - mouth.y) / mouth.ry, (x - CX) / mouth.rx);
      const n = (a / Math.PI) * 13;
      const seam = ((n % 1) + 1) % 1;
      const far = Math.hypot(x - CX, (y - mouth.y) / 0.62);
      const inner = Math.hypot(
        mouth.rx * Math.cos(a),
        (mouth.ry * Math.sin(a)) / 0.62,
      );
      const v = clamp01((far - inner) / wide);
      const id = hash01(Math.floor(n), 81);
      let col = tone(mix(VALE.pebble, VALE.stone, id), (id - 0.5) * 0.2 + 0.04);
      col = tone(col, (fbm(x / 26, y / 20, 82, 3) - 0.5) * 0.42);
      col = tone(col, (valueNoise(x / 2, y / 2, 83) - 0.5) * 0.14);
      if (seam < 0.025 || seam > 0.985) col = tone(col, -0.5);
      else if (seam < 0.06) col = tone(col, 0.14);
      // Worn smooth on its inner edge by a hundred years of ropes.
      if (v < 0.12) col = tone(col, 0.24);
      if (v > 0.88) col = tone(col, -0.28);
      if (fbm(x / 60, y / 44, 84, 3) > 0.58 && v > 0.4)
        col = mix(col, VALE.moss, 0.5);
      return [...col, 255];
    });
    c.restore();
    c.beginPath();
    oval(c, mouth, wide);
    ink(c, 3, 0.85);
    c.beginPath();
    oval(c, mouth);
    ink(c, 3, 0.85);
  };
}

const wellInPlace = (view: WellView) => (c: Ctx) => {
  ground(c);
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(
      CX + 46,
      view.mouth.y + 26,
      view.mouth.rx + view.lip * 1.1,
      view.mouth.ry + view.lip * 0.72,
      0,
      0,
      Math.PI * 2,
    );
    g.fill();
  });
  inside(c, view);
};

/** The brimming well by night, the moon lying on its water. */
const wellByNight = (c: Ctx) => {
  wellInPlace(FULL)(c);
  washOver(c, NIGHT_WASH);
};
const lipByNight = (c: Ctx) => {
  wellInFront(FULL)(c);
  c.save();
  c.beginPath();
  oval(c, FULL.mouth, FULL.lip);
  c.clip();
  washOver(c, NIGHT_WASH);
  c.beginPath();
  oval(c, FULL.bed);
  c.clip();
  bloom(c, CX + 210, H * 0.75, 330, 120, [206, 226, 255], 0.5);
  blob(c, CX + 210, H * 0.75, 74, 26, [244, 248, 255], 0.9);
  c.restore();
};

const BUBBLE = { w: 640, h: 560 } as const;

/** The royal bubble: a scroll afloat in it, sealed with a crown of coral. */
function bubble(c: Ctx) {
  const x = BUBBLE.w / 2,
    y = BUBBLE.h / 2;
  const rx = 304,
    ry = 266;
  const film = (k = 1) => {
    c.beginPath();
    c.ellipse(x, y, rx * k, ry * k, 0, 0, Math.PI * 2);
  };
  film();
  const g = c.createRadialGradient(x - 60, y - 70, 60, x, y, rx);
  g.addColorStop(0, "rgba(255,255,255,.10)");
  g.addColorStop(0.72, "rgba(176,236,236,.26)");
  g.addColorStop(0.93, "rgba(214,190,246,.46)");
  g.addColorStop(1, "rgba(255,246,214,.75)");
  c.fillStyle = g;
  c.fill();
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
  // The seal: teal wax, a little crown of coral pressed in it.
  const sy = foot + 34;
  c.beginPath();
  for (let k = 0; k <= 40; k++) {
    const a = (k / 40) * Math.PI * 2;
    const rr = 45 + Math.sin(a * 7) * 3.4 + Math.sin(a * 3 + 1) * 2;
    c.lineTo(x + Math.cos(a) * rr, sy + Math.sin(a) * rr);
  }
  c.closePath();
  const wax = c.createRadialGradient(x - 14, sy - 16, 4, x, sy, 48);
  wax.addColorStop(0, css(SEA.lit));
  wax.addColorStop(0.5, css(SEA.mid));
  wax.addColorStop(1, css(SEA.deep));
  c.fillStyle = wax;
  c.fill();
  ink(c, 2.8, 0.85);
  trace(c, [
    [x - 24, sy + 15],
    [x - 27, sy - 13],
    [x - 12, sy + 1],
    [x, sy - 21],
    [x + 12, sy + 1],
    [x + 27, sy - 13],
    [x + 24, sy + 15],
  ]);
  c.fillStyle = css([255, 206, 178]);
  c.fill();
  ink(c, 2.2, 0.85);
  // The film's shine, over all of it.
  film();
  c.lineWidth = pen(3.4);
  c.strokeStyle = css([72, 118, 142], 0.85);
  c.stroke();
  film(0.965);
  c.lineWidth = pen(5);
  c.strokeStyle = "rgba(255,255,255,.4)";
  c.stroke();
  c.lineCap = "round";
  c.beginPath();
  c.ellipse(x, y, rx * 0.87, ry * 0.87, 0, Math.PI * 1.12, Math.PI * 1.36);
  c.lineWidth = pen(25.3);
  c.strokeStyle = "rgba(255,255,255,.82)";
  c.stroke();
  c.beginPath();
  c.ellipse(x, y, rx * 0.87, ry * 0.87, 0, Math.PI * 1.41, Math.PI * 1.44);
  c.stroke();
  c.beginPath();
  c.ellipse(x, y, rx * 0.89, ry * 0.89, 0, Math.PI * 0.2, Math.PI * 0.36);
  c.lineWidth = pen(12);
  c.strokeStyle = "rgba(255,255,255,.5)";
  c.stroke();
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

const big = { w: W, h: H, scale: DEN_SCALE } as const;

export const WELL_SET = {
  id: "well",
  pictures: {
    "well-dry": { ...big, opaque: true, paint: wellInPlace(DRY) },
    "well-dry-lip": { ...big, paint: wellInFront(DRY) },
    "well-full": { ...big, opaque: true, paint: wellInPlace(FULL) },
    "well-full-lip": { ...big, paint: wellInFront(FULL) },
    "well-night": { ...big, opaque: true, paint: wellByNight },
    "well-night-lip": { ...big, paint: lipByNight },
    "well-bubble": { ...BUBBLE, scale: DEN_SCALE, paint: bubble },
    "well-bucket": { ...BUCKET, scale: DEN_SCALE, paint: bucket },
  },
} satisfies ScenerySet;
