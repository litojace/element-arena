/**
 * The bakery from the street, head on, in the evening. Its door is left of its
 * arched window, as inside it is right of it (kitchen-map.ts); the oven's
 * chimney is on the right for the same reason. In cm; the wall's
 * foot is at STREET.foot, and a champion is 100 tall.
 */
import { fbm, rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { newCanvas, paintProp, put } from "../../../engine/paint";
import { cake, GIANT } from "../kitchen/cakes";
import { flourSack } from "../kitchen/goods";
import { arched } from "../kitchen/openings";
import {
  boards,
  bricks,
  EDGE,
  grain,
  INK,
  limewash,
  shade,
  type Area,
  type Pen,
} from "../kitchen/materials";

export const STREET = { wide: 540, tall: 1140, foot: 800 } as const;
const HOUSE = { left: 74, right: 466, top: 540 } as const;
const ROOF = { ridge: 398, left: 48, right: 492, inset: 46 } as const;
export const DOOR: Area = { x: 106, y: 610, w: 112, h: 178 };
export const PANE: Area = { x: 280, y: 624, w: 146, h: 106 };
/** Where the lamp by the door hangs, and what glows at night. */
export const DOOR_LAMP = { x: 243.5, y: 632 } as const;

const line = (c: Pen, wide = EDGE) => {
  c.strokeStyle = INK;
  c.lineWidth = wide;
  c.stroke();
};
/** A moon two days old, its lit side to where the sun went. */
function crescent(c: Pen, { x, y, r }: { x: number; y: number; r: number }) {
  c.save();
  c.translate(x, y);
  c.rotate(0.45);
  c.fillStyle = "#fff3cf";
  c.beginPath();
  c.arc(0, 0, r, Math.PI / 2, -Math.PI / 2);
  c.quadraticCurveTo(-r * 1.05, 0, 0, r);
  c.fill();
  c.restore();
}
function sky(c: Pen) {
  const { wide: w, foot } = STREET;
  const g = c.createLinearGradient(0, 0, 0, foot);
  g.addColorStop(0, "#34376f");
  g.addColorStop(0.35, "#6d5a97");
  g.addColorStop(0.62, "#c98099");
  g.addColorStop(0.82, "#f7b083");
  g.addColorStop(1, "#ffd59a");
  c.fillStyle = g;
  c.fillRect(0, 0, w, STREET.tall);
  const r = rng(77);
  for (let i = 0; i < 26; i++) {
    c.fillStyle = `rgba(255,246,216,${0.3 + r() * 0.6})`;
    c.beginPath();
    c.arc(r() * w, r() * 250, 0.5 + r() * 0.9, 0, 7);
    c.fill();
  }
  // Long evening clouds: lit from below, where the sun went.
  for (const [x, y, wide, tall] of [
    [90, 330, 150, 13],
    [440, 250, 130, 11],
    [500, 420, 120, 12],
    [30, 470, 100, 10],
  ] as const) {
    c.save();
    c.filter = `blur(${2 * c.getTransform().a}px)`;
    for (let i = 0; i < 9; i++) {
      const k = i / 8 - 0.5,
        size = tall * (1 - k * k * 2.6) * (0.8 + r() * 0.5);
      c.fillStyle = "rgba(126,88,146,.62)";
      c.beginPath();
      c.ellipse(x + k * wide * 1.6, y, wide * 0.2, size, 0, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,186,158,.55)";
      c.beginPath();
      c.ellipse(
        x + k * wide * 1.6,
        y + size * 0.6,
        wide * 0.17,
        size * 0.4,
        0,
        0,
        7,
      );
      c.fill();
    }
    c.restore();
  }
  crescent(c, { x: 80, y: 120, r: 22 });
}
/** The town behind, pale in the haze, a light here and there. */
function town(c: Pen) {
  const r = rng(15);
  for (const [foot, tall, color, light] of [
    [800, 210, "#b98096", "#ffd9a0"],
    [800, 150, "#8a6286", "#ffcf80"],
  ] as const) {
    let x = -20;
    while (x < STREET.wide + 20) {
      const wide = 46 + r() * 34,
        top = foot - tall * (0.72 + r() * 0.45);
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(x, foot);
      c.lineTo(x, top);
      c.lineTo(x + wide / 2, top - 30);
      c.lineTo(x + wide, top);
      c.lineTo(x + wide, foot);
      c.fill();
      c.fillRect(x + wide * 0.68, top - 32, 8, 24);
      c.fillStyle = light;
      if (r() < 0.75) c.fillRect(x + wide * 0.42, top + 14, 8, 11);
      x += wide;
    }
  }
  const haze = c.createLinearGradient(0, 600, 0, 800);
  haze.addColorStop(0, "rgba(255,196,150,0)");
  haze.addColorStop(1, "rgba(255,196,150,.5)");
  c.fillStyle = haze;
  c.fillRect(0, 600, STREET.wide, 200);
}
/** Cobbles, larger toward us, each round on top. */
function street(c: Pen) {
  const { wide, foot, tall } = STREET;
  c.fillStyle = "#5b4a55";
  c.fillRect(0, foot, wide, tall - foot);
  const r = rng(61);
  let y = foot + 1;
  for (let row = 0; y < tall + 14; row++) {
    const k = (y - foot) / 160,
      high = 6 + k * 13,
      long = 17 + k * 24;
    for (let x = -r() * long; x < wide;) {
      const w = long * (0.8 + r() * 0.4);
      c.fillStyle = ["#a18a88", "#94808a", "#ab9489", "#8c7780"][
        Math.floor(r() * 4)
      ];
      c.beginPath();
      c.roundRect(x + 1, y + 1, w - 2, high - 1.6, high * 0.42);
      c.fill();
      c.fillStyle = "rgba(255,226,196,.3)";
      c.beginPath();
      c.ellipse(x + w * 0.42, y + high * 0.32, w * 0.3, high * 0.15, 0, 0, 7);
      c.fill();
      c.fillStyle = "rgba(40,22,36,.24)";
      c.beginPath();
      c.ellipse(x + w * 0.55, y + high * 0.82, w * 0.38, high * 0.14, 0, 0, 7);
      c.fill();
      x += w;
    }
    y += high;
  }
  grain(
    c,
    { x: 0, y: foot, w: wide, h: tall - foot },
    0.2,
    (px, py) => fbm(px / 40, py / 14, 7, 3),
    1.2,
  );
  shade(
    c,
    {
      x: HOUSE.left - 16,
      y: foot - 2,
      w: HOUSE.right - HOUSE.left + 32,
      h: 14,
    },
    0.6,
    6,
  );
}
function walls(c: Pen) {
  const { left, right, top } = HOUSE,
    { foot } = STREET,
    w = right - left;
  const wall = { x: left, y: top, w, h: foot - top };
  limewash(c, wall, "#f7e2c4", 33);
  shade(c, { x: left, y: top - 6, w, h: 30 }, 0.5, 9);
  bricks(c, { x: left, y: foot - 36, w, h: 36 }, 4);
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.strokeRect(left, foot - 36, w, 36);
  for (const [x, y, tw, th] of [
    [left, top, 17, foot - top - 36],
    [right - 17, top, 17, foot - top - 36],
    [left, foot - 46, w, 12],
    [237, top, 13, foot - top - 46],
  ] as const) {
    c.save();
    if (th > tw) {
      c.translate(x + tw, y);
      c.rotate(Math.PI / 2);
    } else c.translate(x, y);
    const at = { x: 0, y: 0, w: Math.max(tw, th), h: Math.min(tw, th) };
    boards(c, at, {
      ...{ colors: ["#94633c", "#8a5a35"], wide: at.h, long: 900 },
      ...{ seed: Math.round(x + y), worn: 0.3 },
    });
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.strokeRect(0, 0, at.w, at.h);
    c.restore();
  }
}
/** Round-ended tiles, row over row, from the eaves up. */
function roof(c: Pen) {
  const { ridge, left, right, inset } = ROOF,
    eave = HOUSE.top + 10,
    r = rng(29);
  const outline = () => {
    c.beginPath();
    c.moveTo(left, eave);
    c.lineTo(left + inset, ridge);
    c.lineTo(right - inset, ridge);
    c.lineTo(right, eave);
    c.closePath();
  };
  outline();
  c.fillStyle = "#8c3d43";
  c.fill();
  c.save();
  c.clip();
  const rows = 9,
    high = (eave - ridge) / rows;
  // From the eaves up: each row lies over the one below.
  for (let row = rows; row >= 0; row--) {
    const y = ridge + row * high;
    for (let x = left - (row % 2) * 13; x < right; x += 26) {
      c.fillStyle = ["#d0626a", "#c65660", "#dc7276", "#bf4f5b"][
        Math.floor(r() * 4)
      ];
      c.beginPath();
      c.moveTo(x, y - high);
      c.lineTo(x, y + high * 0.34);
      c.quadraticCurveTo(x + 1, y + high * 0.98, x + 13, y + high);
      c.quadraticCurveTo(x + 25, y + high * 0.98, x + 26, y + high * 0.34);
      c.lineTo(x + 26, y - high);
      c.fill();
      line(c, EDGE * 0.7);
      c.strokeStyle = "rgba(255,206,190,.4)";
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(x + 4, y + high * 0.1);
      c.lineTo(x + 4, y + high * 0.5);
      c.stroke();
    }
    c.fillStyle = "rgba(70,18,34,.26)";
    c.fillRect(left, y, right - left, high * 0.24);
  }
  c.restore();
  outline();
  line(c, EDGE * 1.3);
  // Its ridge, and the board along the eaves.
  c.fillStyle = "#a8434f";
  c.beginPath();
  c.roundRect(
    left + inset - 6,
    ridge - 7,
    right - left - inset * 2 + 12,
    13,
    6,
  );
  c.fill();
  line(c);
  c.fillStyle = "#94633c";
  c.beginPath();
  c.rect(left - 2, eave - 3, right - left + 4, 11);
  c.fill();
  line(c);
  c.fillStyle = "rgba(255,230,190,.35)";
  c.fillRect(left - 1, eave - 2, right - left + 2, 2);
}
export const CHIMNEY: Area = { x: 390, y: 340, w: 36, h: 90 };
function chimney(c: Pen) {
  const at = CHIMNEY;
  bricks(c, at, 2);
  c.fillStyle = "rgba(60,20,24,.28)";
  c.fillRect(at.x + 22, at.y, 14, at.h);
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.strokeRect(at.x, at.y, at.w, at.h);
  c.fillStyle = "#8a7a74";
  c.beginPath();
  c.roundRect(at.x - 5, at.y - 9, at.w + 10, 11, 2);
  c.fill();
  line(c);
}
/** One warm window: loaves and a cake stand dark against the light. */
function shopWindow(c: Pen) {
  const { x, y, w, h } = PANE;
  const glow = c.createLinearGradient(0, y, 0, y + h);
  glow.addColorStop(0, "#ffdf8e");
  glow.addColorStop(1, "#ffb35c");
  arched(c, PANE, 9);
  c.fillStyle = "#94633c";
  c.fill();
  line(c);
  c.save();
  arched(c, PANE);
  c.clip();
  c.fillStyle = glow;
  c.fillRect(x, y, w, h);
  c.fillStyle = "rgba(150,74,34,.72)";
  c.fillRect(x, y + h - 9, w, 9);
  const foot = y + h - 9;
  for (const [cx, wide, tiers] of [
    [x + 34, 38, 3],
    [x + 122, 34, 2],
  ] as const)
    for (let i = 0; i < tiers; i++) {
      const tw = wide * (1 - i * 0.27);
      c.beginPath();
      c.roundRect(cx - tw / 2, foot - (i + 1) * 15, tw, 15, 2);
      c.fill();
    }
  for (const lx of [68, 82, 96]) {
    c.beginPath();
    c.ellipse(x + lx, foot - 7, 9, 7.4, 0, 0, 7);
    c.fill();
  }
  c.fillStyle = "rgba(255,255,255,.3)";
  c.beginPath();
  c.moveTo(x + 12, y + h);
  c.lineTo(x + 52, y);
  c.lineTo(x + 70, y);
  c.lineTo(x + 30, y + h);
  c.fill();
  c.fillStyle = "#94633c";
  for (const [bx, by, bw, bh] of [
    [x + w / 2 - 2, y, 4, h],
    [x, y + w * 0.42, w, 4],
  ] as const) {
    c.beginPath();
    c.rect(bx, by, bw, bh);
    c.fill();
    line(c);
  }
  c.restore();
  arched(c, PANE);
  line(c);
  // A box of flowers under it.
  const box = { x: x - 12, y: y + h + 9, w: w + 24, h: 17 };
  const r = rng(6);
  for (let i = 0; i < 30; i++) {
    c.fillStyle = i % 2 ? "#5a8a4e" : "#6fa05a";
    c.beginPath();
    c.ellipse(
      box.x + 4 + r() * (box.w - 8),
      box.y - 1 - r() * 7,
      7,
      4.4,
      r() * 3,
      0,
      7,
    );
    c.fill();
    line(c, EDGE * 0.45);
  }
  for (let i = 0; i < 11; i++) {
    const fx = box.x + 9 + i * ((box.w - 18) / 10),
      fy = box.y - 4 - r() * 6;
    c.fillStyle = ["#ff9db4", "#fff2e2", "#ffc95e"][i % 3];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      c.beginPath();
      c.arc(fx + Math.cos(a) * 2.7, fy + Math.sin(a) * 2.7, 2.3, 0, 7);
      c.fill();
    }
    c.fillStyle = "#c9782e";
    c.beginPath();
    c.arc(fx, fy, 1.6, 0, 7);
    c.fill();
  }
  boards(c, box, {
    ...{ colors: ["#b07a4a"], wide: box.h, long: 900, seed: 3, worn: 0.3 },
  });
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.strokeRect(box.x, box.y, box.w, box.h);
}
/** Striped cloth on two irons, scalloped along its front. */
function awning(c: Pen) {
  const { x, y, w } = PANE,
    top = y - 40,
    front = y - 4,
    left = x - 20,
    wide = w + 40,
    count = 9,
    step = wide / count;
  shade(c, { x: left + 8, y: front, w: wide - 16, h: 26 }, 0.42, 6);
  for (let i = 0; i < count; i++) {
    const up = (at: number) => left + 12 + (at * (wide - 24)) / count;
    c.fillStyle = i % 2 ? "#fff4e2" : "#74c4ae";
    c.beginPath();
    c.moveTo(up(i), top);
    c.lineTo(up(i + 1), top);
    c.lineTo(left + (i + 1) * step, front);
    c.lineTo(left + (i + 1) * step, front + 9);
    c.arc(left + (i + 0.5) * step, front + 9, step / 2, 0, Math.PI);
    c.lineTo(left + i * step, front);
    c.closePath();
    c.fill();
    line(c, EDGE * 0.8);
  }
  c.fillStyle = "rgba(60,30,40,.2)";
  c.fillRect(left, front - 1, wide, 3);
  c.fillStyle = "rgba(255,255,255,.3)";
  c.fillRect(left + 12, top, wide - 24, 4);
  c.fillStyle = "#94633c";
  c.fillRect(left + 8, top - 5, wide - 16, 6);
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.strokeRect(left + 8, top - 5, wide - 16, 6);
}
function door(c: Pen) {
  const { x, y, w, h } = DOOR;
  c.fillStyle = "#6d4327";
  c.fillRect(x - 10, y - 10, w + 20, h + 10);
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.strokeRect(x - 10, y - 10, w + 20, h + 10);
  c.save();
  c.translate(x + w, y);
  c.rotate(Math.PI / 2);
  boards(
    c,
    { x: 0, y: 0, w: h, h: w },
    {
      ...{ colors: ["#5aa793", "#549f8c", "#62b09c"], wide: w / 5, long: 900 },
      ...{ seed: 12, worn: 0.25 },
    },
  );
  c.restore();
  c.strokeRect(x, y, w, h);
  shade(c, { x, y: y - 4, w, h: 14 }, 0.4, 5);
  // The same round pane as inside, dark: the front of the shop is closed.
  const cx = x + w / 2,
    cy = y + h * 0.27,
    r = w * 0.25;
  const pane = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  pane.addColorStop(0, "#d99a6c");
  pane.addColorStop(1, "#7a4a58");
  c.fillStyle = pane;
  c.beginPath();
  c.arc(cx, cy, r, 0, 7);
  c.fill();
  for (const [wide, color] of [
    [8, INK],
    [6, "#c99a45"],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.beginPath();
    c.arc(cx, cy, r + 2, 0, 7);
    c.stroke();
  }
  c.fillStyle = "#e2b85c";
  c.beginPath();
  c.arc(x + w - 13, y + h * 0.79, 5, 0, 7);
  c.fill();
  line(c);
  // One low step.
  c.fillStyle = "#b9a39a";
  c.beginPath();
  c.roundRect(x - 20, y + h, w + 40, STREET.foot - y - h + 3, 2);
  c.fill();
  line(c);
  c.fillStyle = "rgba(255,236,214,.5)";
  c.fillRect(x - 18, y + h + 1, w + 36, 2);
}
/** CLOSED, on a string from a nail in the door: it can sway. */
export const SIGN = {
  x: DOOR.x + DOOR.w / 2,
  y: DOOR.y + DOOR.h * 0.47,
} as const;
function closedSign(c: Pen) {
  c.save();
  c.translate(SIGN.x, SIGN.y);
  c.rotate(-0.05);
  c.strokeStyle = "#5a3a20";
  c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(-24, 17);
  c.lineTo(0, 0);
  c.lineTo(24, 17);
  c.stroke();
  c.fillStyle = "#5a5560";
  c.beginPath();
  c.arc(0, 0, 1.9, 0, 7);
  c.fill();
  c.fillStyle = "rgba(20,30,30,.35)";
  c.beginPath();
  c.roundRect(-34, 18, 71, 27, 4);
  c.fill();
  c.fillStyle = "#fff1d8";
  c.beginPath();
  c.roundRect(-36, 15, 72, 27, 4);
  c.fill();
  line(c, EDGE * 1.2);
  c.fillStyle = "#b5382f";
  c.font = "18px Anton";
  c.letterSpacing = "1px";
  c.textAlign = "center";
  c.fillText("CLOSED", 0.5, 35.5);
  c.restore();
}
/** The lamp by the door hangs over the finished front, `turn` radians off its
 *  hook. */
export function doorLamp(c: Pen, turn = 0) {
  const { x, y } = DOOR_LAMP,
    hook = y - 34;
  c.save();
  c.translate(x, hook);
  c.rotate(turn);
  c.translate(-x, -hook);
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x, y - 34);
  c.quadraticCurveTo(x + 1, y - 26, x, y - 16);
  c.stroke();
  c.fillStyle = "#fff0b4";
  c.beginPath();
  c.moveTo(x - 7, y - 10);
  c.lineTo(x + 7, y - 10);
  c.lineTo(x + 5, y + 8);
  c.lineTo(x - 5, y + 8);
  c.closePath();
  c.fill();
  line(c);
  c.fillStyle = "#4a4852";
  c.beginPath();
  c.moveTo(x - 10, y - 10);
  c.lineTo(x, y - 19);
  c.lineTo(x + 10, y - 10);
  c.closePath();
  c.fill();
  line(c);
  c.beginPath();
  c.rect(x - 6, y + 8, 12, 3);
  c.fill();
  line(c);
  c.restore();
}

/** What shows behind the door as it opens: the shop, warm, its floor lit. */
function insideTheDoor(c: Pen) {
  const { x, y, w, h } = DOOR,
    foot = y + h * 0.86,
    wall = c.createLinearGradient(x, y, x, foot);
  wall.addColorStop(0, "#8a4a2c");
  wall.addColorStop(1, "#f0b061");
  c.fillStyle = wall;
  c.fillRect(x, y, w, foot - y);
  c.fillStyle = "#c98a4e";
  c.fillRect(x, foot, w, y + h - foot);
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.strokeRect(x, foot, w, 0.01);
}
/** How far off we stand, against the leaf's width, and its widest angle. */
const FAR = 3.4,
  WIDEST = 1.25;
/** The front with its door so far open, 0 to 1: the leaf swings inward about
 *  its hinges on the left, with the sign that hangs on it. */
export function openTheDoor(front: HTMLCanvasElement, open: number) {
  const dense = front.width / STREET.wide,
    { x, y, w, h } = DOOR,
    { canvas, c } = newCanvas(front.width, front.height),
    turn = open * WIDEST;
  c.drawImage(front, 0, 0);
  c.scale(dense, dense);
  if (open <= 0) return canvas;
  insideTheDoor(c);
  const SLICE = 0.5,
    lands = (u: number) => {
      const far = 1 + ((u / w) * Math.sin(turn)) / FAR;
      return { at: (u * Math.cos(turn)) / far, tall: 1 / far };
    };
  for (let u = 0; u < w; u += SLICE) {
    const { at, tall } = lands(u),
      next = lands(u + SLICE).at,
      eye = y + h * 0.35;
    c.drawImage(
      front,
      ...([(x + u) * dense, y * dense, SLICE * dense, h * dense] as const),
      ...([x + at, eye - h * 0.35 * tall] as const),
      ...([next - at + 0.35, h * tall] as const),
    );
  }
  // Turned from the lamp, the leaf is darker, and its edge shows.
  const edge = lands(w);
  c.fillStyle = `rgba(30,14,30,${0.32 * open})`;
  c.fillRect(x, y, edge.at, h);
  c.fillStyle = "#3f7768";
  c.fillRect(x + edge.at, y + h * 0.35 * (1 - edge.tall), 3, h * edge.tall);
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.strokeRect(x + edge.at, y + h * 0.35 * (1 - edge.tall), 3, h * edge.tall);
  return canvas;
}

export async function paintBakeryFront(dense: number) {
  const roofCake = await paintProp("Bakery's cake", cake(GIANT), 7),
    sack = await paintProp("Bakery's sack", flourSack(), 5);
  const { canvas, c } = newCanvas(STREET.wide * dense, STREET.tall * dense);
  c.scale(dense, dense);
  const stand = (art: typeof sack, x: number, y: number, size: number) => {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    put(c, art);
    c.restore();
  };
  sky(c);
  town(c);
  street(c);
  walls(c);
  chimney(c);
  roof(c);
  // On a deck across the ridge, so that it stands level.
  deck(c);
  stand(roofCake, 248, 391, 1.35);
  shopWindow(c);
  awning(c);
  door(c);
  closedSign(c);
  shade(c, { x: 416, y: 797, w: 60, h: 8 }, 0.6, 4);
  stand(sack, 446, 803, 0.62);
  return canvas;
}
function deck(c: Pen) {
  const at = { x: 170, y: 392, w: 156, h: 12 };
  boards(c, at, {
    ...{ colors: ["#b07a4a"], wide: at.h, long: 900, seed: 5, worn: 0.3 },
  });
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.strokeRect(at.x, at.y, at.w, at.h);
  // Its top, a little seen: the cake stands on it, not behind it.
  c.fillStyle = "#c9935e";
  c.beginPath();
  c.moveTo(at.x, at.y);
  c.lineTo(at.x + 7, at.y - 14);
  c.lineTo(at.x + at.w - 7, at.y - 14);
  c.lineTo(at.x + at.w, at.y);
  c.closePath();
  c.fill();
  line(c);
  for (const x of [at.x + 12, at.x + at.w - 22]) {
    c.fillStyle = "#94633c";
    c.beginPath();
    c.moveTo(x, at.y + at.h);
    c.lineTo(x + 10, at.y + at.h);
    c.lineTo(x + 10, at.y + at.h + 15);
    c.lineTo(x, at.y + at.h + 15);
    c.closePath();
    c.fill();
    line(c);
  }
}
