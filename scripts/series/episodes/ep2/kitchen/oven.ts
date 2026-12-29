/**
 * The iron oven, flat, in cm: the face with its mouth, which looks along the
 * bench, the side we see from the middle of the room, and its door.
 */
import { OVEN } from "../kitchen-map";
import {
  bricks,
  EDGE,
  INK,
  iron,
  rivet,
  type Area,
  type Pen,
} from "./materials";
import { CM, painted } from "./surfaces";

const DENSE = 4;
const { mouth } = OVEN;
/** Its face, from the side nearer us; `foot` is the floor. */
export const FACE = {
  wide: (OVEN.front - OVEN.back) * CM,
  tall: OVEN.tall * CM,
} as const;
export const SIDE = { wide: (OVEN.face - OVEN.left) * CM } as const;
const HOLE: Area = {
  x: (OVEN.front - mouth.front) * CM,
  y: FACE.tall - (0.24 + mouth.tall) * CM,
  w: (mouth.front - mouth.back) * CM,
  h: mouth.tall * CM,
};
export const LEAF = { wide: OVEN.door * CM, tall: mouth.tall * CM } as const;

/** Arched on top, flat at its foot. */
function arch(c: Pen, { x, y, w, h }: Area, more = 0) {
  const rise = h * 0.34;
  c.beginPath();
  c.moveTo(x - more, y + h + more);
  c.lineTo(x - more, y + rise);
  c.bezierCurveTo(
    x - more,
    y - more,
    x + w * 0.2,
    y - more,
    x + w / 2,
    y - more,
  );
  c.bezierCurveTo(
    x + w * 0.8,
    y - more,
    x + w + more,
    y - more,
    x + w + more,
    y + rise,
  );
  c.lineTo(x + w + more, y + h + more);
  c.closePath();
}
const brassAcross = (c: Pen, y: number, tall: number) => {
  const g = c.createLinearGradient(0, y, 0, y + tall);
  g.addColorStop(0, "#fff0b8");
  g.addColorStop(0.35, "#d9a94c");
  g.addColorStop(1, "#7e5620");
  return g;
};
function band(c: Pen, x: number, y: number, wide: number, tall = 6) {
  c.fillStyle = "rgba(12,6,8,.4)";
  c.fillRect(x, y + tall, wide, 2.4);
  c.fillStyle = brassAcross(c, y, tall);
  c.fillRect(x, y, wide, tall);
  c.strokeStyle = INK;
  c.lineWidth = EDGE * 0.7;
  c.strokeRect(x, y, wide, tall);
}
/** A pressed plate: lit on its upper left edges, dark on the others. */
function plate(c: Pen, { x, y, w, h }: Area) {
  c.fillStyle = "rgba(255,255,255,.05)";
  c.beginPath();
  c.roundRect(x, y, w, h, 5);
  c.fill();
  for (const [dx, dy, color] of [
    [1.1, 1.3, "rgba(8,5,10,.6)"],
    [-0.5, -0.6, "rgba(196,202,226,.36)"],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = 1.5;
    c.beginPath();
    c.roundRect(x + dx, y + dy, w, h, 5);
    c.stroke();
  }
}
function rivets(c: Pen, { x, y, w, h }: Area, step: number) {
  const across = Math.round(w / step),
    down = Math.round(h / step);
  for (let i = 0; i <= across; i++)
    for (const at of [y, y + h]) rivet(c, x + (w * i) / across, at);
  for (let i = 1; i < down; i++)
    for (const at of [x, x + w]) rivet(c, at, y + (h * i) / down);
}
/** The big shut leaf's window: thick, dark glass, two bars before it. */
function glass(c: Pen, { x, y, w, h }: Area) {
  arch(c, { x, y, w, h }, 4);
  c.fillStyle = brassAcross(c, y - 4, h + 8);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.stroke();
  arch(c, { x, y, w, h });
  const dark = c.createLinearGradient(x, y, x + w, y + h);
  dark.addColorStop(0, "#2b2a38");
  dark.addColorStop(0.5, "#121019");
  dark.addColorStop(1, "#08070c");
  c.fillStyle = dark;
  c.fill();
  c.stroke();
  c.save();
  c.clip();
  c.fillStyle = "rgba(190,206,240,.13)";
  c.beginPath();
  c.moveTo(x + w * 0.1, y + h);
  c.lineTo(x + w * 0.44, y);
  c.lineTo(x + w * 0.62, y);
  c.lineTo(x + w * 0.28, y + h);
  c.fill();
  c.restore();
}
/** The door's own leaf; its hinges are on its left. */
export const paintLeaf = () =>
  painted(LEAF.wide, LEAF.tall, 6, (c) => {
    const { wide: w, tall: h } = LEAF;
    iron(c, { x: 0, y: 0, w, h }, 21, "#4b4954");
    plate(c, { x: 7, y: 7, w: w - 14, h: h - 14 });
    rivets(c, { x: 3.6, y: 3.6, w: w - 7.2, h: h - 7.2 }, 13);
    glass(c, { x: 29, y: 22, w: 46, h: 37 });
    for (const y of [15, h - 22]) {
      band(c, 0, y, 24, 6.5);
      rivet(c, 6, y + 3.2);
      rivet(c, 18, y + 3.2);
    }
    // The handle: a coil of wire round a bar, so that it stays cool.
    c.lineCap = "round";
    for (const [wide, color] of [
      [6.4, INK],
      [4.8, "#d0a04a"],
    ] as const) {
      c.strokeStyle = color;
      c.lineWidth = wide;
      c.beginPath();
      c.moveTo(w - 11, 27);
      c.lineTo(w - 11, 55);
      c.stroke();
    }
    c.strokeStyle = "rgba(70,38,10,.7)";
    c.lineWidth = 0.9;
    for (let y = 28; y < 55; y += 2.6) {
      c.beginPath();
      c.moveTo(w - 13.4, y);
      c.lineTo(w - 8.6, y + 1.4);
      c.stroke();
    }
    c.strokeStyle = INK;
    c.lineWidth = EDGE * 1.6;
    c.strokeRect(0.5, 0.5, w - 1, h - 1);
  });

function fire(c: Pen) {
  const { x, y, w, h } = HOLE;
  c.save();
  arch(c, HOLE);
  c.clip();
  const deep = c.createRadialGradient(
    x + w / 2,
    y + h,
    4,
    x + w / 2,
    y + h * 0.8,
    w * 0.72,
  );
  deep.addColorStop(0, "#ffd873");
  deep.addColorStop(0.3, "#ff8a2b");
  deep.addColorStop(0.62, "#c2321a");
  deep.addColorStop(1, "#4a0f12");
  c.fillStyle = deep;
  c.fillRect(x, y, w, h);
  // The vault inside, brick on brick, and the shade its rim throws in.
  c.strokeStyle = "rgba(54,8,10,.5)";
  c.lineWidth = 1.2;
  for (let i = 1; i < 5; i++) {
    const k = i * 7.5;
    arch(c, { x: x + k, y: y + k * 0.9, w: w - k * 2, h: h - k * 0.9 });
    c.stroke();
  }
  const tongue = (at: number, wide: number, tall: number, color: string) => {
    const foot = y + h + 2;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(at - wide, foot);
    c.bezierCurveTo(
      at - wide * 1.2,
      foot - tall * 0.5,
      at - wide * 0.1,
      foot - tall * 0.5,
      at + wide * 0.16,
      foot - tall,
    );
    c.bezierCurveTo(
      at + wide * 0.3,
      foot - tall * 0.6,
      at + wide * 1.3,
      foot - tall * 0.42,
      at + wide,
      foot,
    );
    c.fill();
  };
  c.filter = `blur(${0.7 * DENSE}px)`;
  for (const [k, wide, tall] of [
    [0.13, 11, 34],
    [0.32, 13, 52],
    [0.52, 15, 62],
    [0.72, 13, 47],
    [0.89, 11, 36],
  ] as const) {
    tongue(x + w * k, wide, tall, "rgba(255,104,28,.85)");
    tongue(x + w * k + 1, wide * 0.68, tall * 0.68, "rgba(255,186,62,.92)");
    tongue(x + w * k + 1, wide * 0.36, tall * 0.4, "rgba(255,246,198,.95)");
  }
  c.filter = "none";
  // Logs, black against it.
  for (const [lx, turn] of [
    [0.33, 0.12],
    [0.66, -0.15],
  ] as const) {
    c.save();
    c.translate(x + w * lx, y + h - 5);
    c.rotate(turn);
    c.fillStyle = "#3a150f";
    c.beginPath();
    c.roundRect(-20, -4.6, 40, 9, 4);
    c.fill();
    c.fillStyle = "#ff7a2a";
    for (let i = -14; i < 18; i += 7) c.fillRect(i, -4.6, 3, 1.2);
    c.restore();
  }
  c.restore();
}

/** The fire alone, as big as the face: it shines by itself. */
export const paintFire = () => painted(FACE.wide, FACE.tall, DENSE, fire);

function brickArch(c: Pen) {
  const { x, w } = HOLE,
    middle = x + w / 2,
    spring = HOLE.y + 24;
  for (let i = 0; i < 13; i++) {
    const turn = Math.PI + (Math.PI * (i + 0.5)) / 13;
    c.save();
    c.translate(middle + Math.cos(turn) * 62, spring + Math.sin(turn) * 40);
    c.rotate(Math.atan2(Math.sin(turn) * 1.5, Math.cos(turn)) + Math.PI / 2);
    c.fillStyle = ["#c06a47", "#a54d35", "#b4593c"][i % 3];
    c.beginPath();
    c.roundRect(-7, -11, 14, 22, 1.6);
    c.fill();
    c.strokeStyle = "rgba(74,34,24,.8)";
    c.lineWidth = EDGE * 0.7;
    c.stroke();
    c.fillStyle = "rgba(255,214,170,.3)";
    c.fillRect(-5, -9.6, 10, 1.4);
    c.restore();
  }
}
/** The face along the bench. `brick`: built of brick round an iron front. */
export const paintFace = (brick: boolean, open: boolean) =>
  painted(FACE.wide, FACE.tall, DENSE, (c) => {
    const { wide: w, tall: h } = FACE,
      all = { x: 0, y: 0, w, h };
    if (brick) {
      bricks(c, all, 5);
      brickArch(c);
    } else {
      iron(c, all, 11);
      plate(c, { x: 14, y: 26, w: w - 28, h: 44 });
      plate(c, { x: 150, y: 84, w: w - 164, h: 118 });
      rivets(c, { x: 7, y: 19, w: w - 14, h: h - 26 }, 17);
      band(c, 0, 8, w, 7);
      band(c, 0, 74, w, 5);
      dial(c, 208, 118);
    }
    arch(c, HOLE, 9);
    c.fillStyle = "#35333d";
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.stroke();
    arch(c, HOLE, 4.5);
    c.strokeStyle = "rgba(190,196,220,.4)";
    c.lineWidth = 1.4;
    c.stroke();
    if (open) {
      arch(c, HOLE);
      c.fillStyle = "#1a1016";
      c.fill();
    }
    arch(c, HOLE);
    c.strokeStyle = "#1c1218";
    c.lineWidth = 1.8;
    c.stroke();
    if (!open)
      c.drawImage(mirrored(paintLeaf()), HOLE.x, HOLE.y, LEAF.wide, LEAF.tall);
  });
/** Seen on the oven its hinges are on the side by the wall. */
function mirrored(leaf: HTMLCanvasElement) {
  return painted(leaf.width, leaf.height, 1, (c) => {
    c.translate(leaf.width, 0);
    c.scale(-1, 1);
    c.drawImage(leaf, 0, 0);
  });
}
/** How hot it is: a needle well into the red. */
function dial(c: Pen, x: number, y: number) {
  c.fillStyle = brassAcross(c, y - 17, 34);
  c.beginPath();
  c.arc(x, y, 17, 0, 7);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.stroke();
  c.fillStyle = "#fff6e2";
  c.beginPath();
  c.arc(x, y, 13, 0, 7);
  c.fill();
  c.lineWidth = 2.6;
  for (const [from, to, color] of [
    [2.5, 4.6, "#7fb8a4"],
    [4.65, 5.7, "#eeb14a"],
    [5.75, 6.95, "#d8432f"],
  ] as const) {
    c.strokeStyle = color;
    c.beginPath();
    c.arc(x, y, 10, from, to);
    c.stroke();
  }
  c.strokeStyle = "#2a1a14";
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(x - 2, y + 0.6);
  c.lineTo(x + 8.6, y - 1.6);
  c.stroke();
  c.fillStyle = "#2a1a14";
  c.beginPath();
  c.arc(x, y, 1.8, 0, 7);
  c.fill();
}

/** The side toward us. */
export const paintSide = (brick: boolean) =>
  painted(SIDE.wide, FACE.tall, DENSE, (c) => {
    const { wide: w } = SIDE,
      { tall: h } = FACE;
    if (brick) {
      bricks(c, { x: 0, y: 0, w, h }, 8);
      c.fillStyle = "#8a7a68";
      c.fillRect(0, h - 26, w, 26);
      c.fillStyle = "rgba(255,240,214,.35)";
      c.fillRect(0, h - 26, w, 2);
      wood(c, { x: 30, y: h - 104, w: 108, h: 62 });
    } else {
      iron(c, { x: 0, y: 0, w, h }, 14);
      plate(c, { x: 14, y: 28, w: w - 28, h: 70 });
      plate(c, { x: 14, y: 112, w: w - 28, h: 86 });
      rivets(c, { x: 7, y: 20, w: w - 14, h: h - 27 }, 17);
      band(c, 0, 8, w, 7);
      band(c, 0, 102, w, 5);
      towelRail(c, w);
    }
    c.strokeStyle = INK;
    c.lineWidth = EDGE * 1.6;
    c.strokeRect(0.6, 0.6, w - 1.2, h - 1.2);
  });
/** The store for its logs, under a small arch. */
function wood(c: Pen, at: Area) {
  arch(c, at, 7);
  c.fillStyle = "#8c4530";
  c.fill();
  arch(c, at);
  c.fillStyle = "#24140f";
  c.fill();
  c.save();
  c.clip();
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 7; i++) {
      const x = at.x + 8 + i * 16 - (row % 2) * 8,
        y = at.y + at.h - 8 - row * 14;
      c.fillStyle = "#6d432a";
      c.beginPath();
      c.arc(x, y, 8, 0, 7);
      c.fill();
      c.fillStyle = row > 2 ? "#a9794c" : "#d9ab72";
      c.beginPath();
      c.arc(x, y, 6.4, 0, 7);
      c.fill();
      c.strokeStyle = "rgba(120,70,34,.7)";
      c.lineWidth = 0.7;
      for (const r of [4.4, 2.3]) {
        c.beginPath();
        c.arc(x + 0.4, y, r, 0, 7);
        c.stroke();
      }
    }
  c.restore();
  arch(c, at);
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.stroke();
}
function towelRail(c: Pen, w: number) {
  c.fillStyle = "rgba(8,4,8,.4)";
  c.fillRect(24, 134, w - 48, 3);
  c.fillStyle = brassAcross(c, 128, 4.6);
  c.fillRect(22, 128, w - 44, 4.6);
  for (const x of [22, w - 28]) {
    c.fillStyle = "#b5832f";
    c.fillRect(x, 125, 6, 11);
  }
  // A checked cloth over it.
  const x = 62,
    y = 126.5;
  c.fillStyle = "rgba(8,4,8,.35)";
  c.fillRect(x + 3, y + 5, 46, 50);
  c.fillStyle = "#fff4e4";
  c.fillRect(x, y, 46, 50);
  c.fillStyle = "rgba(216,67,79,.5)";
  for (let i = 0; i < 4; i++) c.fillRect(x + 3 + i * 12, y, 6, 50);
  for (let i = 0; i < 4; i++) c.fillRect(x, y + 5 + i * 12, 46, 6);
  c.fillStyle = "rgba(90,40,30,.16)";
  c.fillRect(x + 15, y + 6, 4, 44);
  c.fillRect(x + 33, y + 6, 4, 44);
  c.fillStyle = "rgba(255,255,255,.5)";
  c.fillRect(x, y, 46, 3);
  c.strokeStyle = INK;
  c.lineWidth = EDGE * 0.8;
  c.strokeRect(x, y, 46, 50);
}
