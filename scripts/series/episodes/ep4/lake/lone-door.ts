/** The last door on the lake: a blue front door in its frame, a mat before it
 *  and a ship's bell beside it. No house. Flat in cm, about its foot. */
import { fbm } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Picture } from "../../../engine/paint";
import {
  EDGE,
  INK,
  SEAM,
  grain,
  shade,
  type Area,
  type Pen,
} from "../../ep2/kitchen/materials";
import { painted } from "../../ep2/kitchen/surfaces";
import { DOOR } from "./map";
import { across, drawnAt, inked } from "./shore-things";
import { heapAt, snowOn } from "./snow";

const W = DOOR.wide * 100,
  H = DOOR.tall * 100,
  /** The frame's posts, and the step under them. */
  POST = 9,
  STEP = 7,
  LEAF = { x: -W / 2 + POST, w: W - 2 * POST, h: H - STEP - POST } as const;
const FRAME_AREA: Area = { x: -W / 2 - 34, y: -H - 20, w: W + 68, h: H + 34 };

function board(c: Pen, { x, y, w, h }: Area, color: readonly [string, string]) {
  const box = new Path2D();
  box.rect(x, y, w, h);
  c.fillStyle = across(
    c,
    [x, x + w],
    [
      [0, color[0]],
      [1, color[1]],
    ],
  );
  c.fill(box);
  c.save();
  c.clip(box);
  const along = h > w;
  grain(
    c,
    { x, y, w, h },
    0.24,
    (px, py) =>
      along ? fbm(px / 1.7, py / 38, 5, 3) : fbm(px / 38, py / 1.7, 5, 3),
    0.6,
  );
  c.restore();
  inked(c, box);
}
const WHITE = ["#fbf6ec", "#c4c8d8"] as const;
/** Frame, step and lintel, open between: what is behind shows through. */
export const paintDoorFrame = (): Picture =>
  drawnAt(FRAME_AREA, 7, (c) => {
    heapAt(c, -W / 2 - 4, 2, 24, 9);
    heapAt(c, W / 2 + 6, 2, 26, 11);
    board(c, { x: -W / 2, y: -H, w: POST, h: H }, WHITE);
    board(c, { x: W / 2 - POST, y: -H, w: POST, h: H }, WHITE);
    board(c, { x: -W / 2 - 4, y: -H - 3, w: W + 8, h: POST + 3 }, WHITE);
    board(c, { x: -W / 2 - 5, y: -STEP, w: W + 10, h: STEP + 1 }, [
      "#b9a892",
      "#7f7682",
    ]);
    snowOn(c, [-W / 2 - 4, W / 2 + 4], -H - 3, 10, { hangs: 2.5 });
    snowOn(c, [-W / 2 - 4, -W / 2 + 14], -STEP, 4);
    heapAt(c, -W / 2 - 1, 4, 13, 6);
    heapAt(c, W / 2 + 2, 4, 15, 7);
  });

/** The leaf alone: its lower left corner at (0, 0), its hinges at that side. */
export const DOOR_LEAF = { w: LEAF.w, h: LEAF.h, x: LEAF.x, up: STEP } as const;
export const paintDoorLeaf = () =>
  painted(LEAF.w, LEAF.h, 7, (c) => {
    const { w, h } = LEAF,
      all = new Path2D();
    all.rect(0, 0, w, h);
    c.fillStyle = across(
      c,
      [0, w],
      [
        [0, "#4f8fd0"],
        [0.5, "#3a74b6"],
        [1, "#2a5590"],
      ],
    );
    c.fill(all);
    grain(
      c,
      { x: 0, y: 0, w, h },
      0.22,
      (x, y) => fbm(x / 2, y / 44, 8, 3),
      0.6,
    );
    const panel = (x: number, y: number, pw: number, ph: number) => {
      const box = new Path2D();
      box.roundRect(x, y, pw, ph, 1.5);
      c.fillStyle = "rgba(18,42,88,.4)";
      c.fill(box);
      c.fillStyle = across(
        c,
        [x, x + pw],
        [
          [0, "#4583c4"],
          [1, "#2d5b98"],
        ],
      );
      c.fillRect(x + 3, y + 3.4, pw - 5.4, ph - 5.8);
      c.fillStyle = "rgba(190,224,255,.5)";
      c.fillRect(x + 1, y + ph - 1.5, pw - 2, 1.1);
      inked(c, box, SEAM);
    };
    const half = (w - 24) / 2;
    panel(8, h * 0.44, half, h * 0.21);
    panel(16 + half, h * 0.44, half, h * 0.21);
    panel(8, h * 0.7, half, h * 0.24);
    panel(16 + half, h * 0.7, half, h * 0.24);
    // A round window with a cross, frost in its corners.
    const cx = w / 2,
      cy = h * 0.22,
      r = w * 0.27,
      pane = new Path2D();
    pane.arc(cx, cy, r, 0, 7);
    const glass = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    glass.addColorStop(0, "#d6eaf8");
    glass.addColorStop(0.5, "#86a9c9");
    glass.addColorStop(1, "#52749c");
    c.fillStyle = glass;
    c.fill(pane);
    c.save();
    c.clip(pane);
    c.strokeStyle = "rgba(246,252,255,.75)";
    c.lineWidth = 9;
    c.beginPath();
    c.arc(cx, cy, r + 1, 0.5, 2.7);
    c.stroke();
    c.restore();
    for (const [color, wide] of [
      [INK, 7.4],
      ["#f3eee6", 5.6],
    ] as const) {
      c.strokeStyle = color;
      c.lineWidth = wide;
      c.stroke(pane);
      c.lineWidth = wide * 0.45;
      c.stroke(
        new Path2D(`M${cx - r} ${cy}H${cx + r}M${cx} ${cy - r}V${cy + r}`),
      );
    }
    // Brass: the handle on its plate, and the letter slot.
    const brass = c.createLinearGradient(0, h * 0.48, 0, h * 0.66);
    brass.addColorStop(0, "#ffe39a");
    brass.addColorStop(1, "#a8701f");
    c.fillStyle = brass;
    const plate = new Path2D(),
      knob = new Path2D(),
      slot = new Path2D();
    plate.roundRect(w - 11, h * 0.52, 6, 19, 2.4);
    knob.arc(w - 8, h * 0.555, 4.3, 0, 7);
    slot.roundRect(cx - 9, h * 0.662, 18, 4.6, 1.6);
    for (const it of [plate, knob, slot]) {
      c.fill(it);
      inked(c, it, SEAM * 1.2);
    }
    c.fillStyle = "rgba(255,255,255,.8)";
    c.beginPath();
    c.arc(w - 9.4, h * 0.55, 1.2, 0, 7);
    c.fill();
    shade(c, { x: 0, y: h - 4, w, h: 6 }, 0.4, 3);
    // Snow has blown against its foot.
    c.fillStyle = "#eef4fc";
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(0, h - 8);
    c.quadraticCurveTo(w * 0.35, h - 3, w * 0.6, h - 1.6);
    c.quadraticCurveTo(w * 0.85, h - 3, w, h - 9);
    c.lineTo(w, h);
    c.fill();
    inked(c, all, EDGE * 1.6);
  });

const BELL_AREA: Area = { x: -26, y: -8, w: 52, h: 92 };
/** Its cord goes down to where a champion's mitt gets hold of it. */
const CORD = { from: 30, to: 78 } as const;
export const drawCord = (c: Pen, cord: Path2D) => {
  c.lineCap = "round";
  for (const [color, wide] of [
    [INK, 3],
    ["#dcc48f", 1.9],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.stroke(cord);
  }
};
/** The bell on its bracket: its hook at (0, 0), the door's post at the right.
 *  Without its cord while somebody pulls that. */
export const paintBell = (pulled: boolean): Picture =>
  drawnAt(BELL_AREA, 9, (c) => {
    c.save();
    c.scale(-1, 1);
    const arm = new Path2D("M-20 -1H4M-20 11L-4 -1");
    c.strokeStyle = INK;
    c.lineWidth = 4;
    c.stroke(arm);
    c.strokeStyle = "#59617a";
    c.lineWidth = 2.5;
    c.stroke(arm);
    c.restore();
    const bell = new Path2D(
      "M-3.4 3C-8 5 -9.4 12 -10.4 19Q-11 23 -13.4 25.6H13.4Q11 23 10.4 19C9.4 12 8 5 3.4 3Q0 1.4 -3.4 3Z",
    );
    c.fillStyle = "#6b4413";
    c.beginPath();
    c.arc(0, 28, 3.2, 0, 7);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = SEAM;
    c.stroke();
    c.fillStyle = across(
      c,
      [-13, 13],
      [
        [0, "#f6cf6d"],
        [0.28, "#fff0b8"],
        [0.5, "#d99b35"],
        [1, "#865616"],
      ],
    );
    c.fill(bell);
    c.strokeStyle = "rgba(90,52,10,.7)";
    c.lineWidth = 0.9;
    c.stroke(new Path2D("M-10.6 18.6H10.6M-9.6 14.4H9.6"));
    inked(c, bell);
    if (!pulled)
      drawCord(
        c,
        new Path2D(
          `M0 ${CORD.from}C1.6 46 -1.6 60 0 ${CORD.to}M0 ${CORD.to}v1`,
        ),
      );
    snowOn(c, [-2, 15], -2.6, 3.4, { hangs: 1 });
  });

export const MAT = { wide: 86, deep: 46 } as const;
/** A coir mat, bristly, a dark border; no word on it. */
export const paintMat = () =>
  painted(MAT.wide, MAT.deep, 6, (c) => {
    const { wide: w, deep: h } = MAT;
    c.fillStyle = "#a57b4a";
    c.beginPath();
    c.roundRect(1.5, 1.5, w - 3, h - 3, 3);
    c.fill();
    c.strokeStyle = "#5c3d28";
    c.lineWidth = 4;
    c.strokeRect(5.5, 5.5, w - 11, h - 11);
    grain(
      c,
      { x: 1.5, y: 1.5, w: w - 3, h: h - 3 },
      0.6,
      (x, y) => fbm(x / 0.9, y / 2.6, 3, 2),
      0.5,
    );
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.beginPath();
    c.roundRect(1.5, 1.5, w - 3, h - 3, 3);
    c.stroke();
    // Snow dusted over a corner.
    const g = c.createRadialGradient(
      w * 0.86,
      h * 0.2,
      2,
      w * 0.86,
      h * 0.2,
      26,
    );
    g.addColorStop(0, "rgba(246,250,255,.95)");
    g.addColorStop(0.5, "rgba(236,244,253,.6)");
    g.addColorStop(1, "rgba(236,244,253,0)");
    c.fillStyle = g;
    c.fillRect(3, 3, w - 6, h - 6);
  });
