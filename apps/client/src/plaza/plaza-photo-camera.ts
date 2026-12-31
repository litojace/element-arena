/**
 * The Photo Spot's camera on its tripod: an instant camera, cream and mint,
 * like the polaroid it gives you. It stands in front of the arch on its own
 * feet and points at whoever poses there, so we see its back, its right side
 * and its top, and the lens beyond them. Light from the top left, as
 * everywhere on the Plaza. Baked once.
 */
import { GFX } from "../hub-art/gfx";
import { PLAZA_SHADOW_ALPHA } from "../ground";
import { PLAZA_PHOTO_CAMERA } from "../../../../packages/shared/src/plaza";
import {
  EDGE,
  at,
  back,
  box,
  disc,
  down,
  fill,
  plate,
  rightSide,
  trace,
  tube,
  type Ctx,
  type Side,
} from "./plaza-oblique";

/** The body's six sides, and how round its lower corners are. */
const LEFT = -19,
  RIGHT = 19,
  NEAR = -8,
  FAR = 6,
  FLOOR = 47.5,
  ROOF = 78,
  CORNER = 4.5;

interface LegTones {
  lit: string;
  shade: string;
  foot: string;
  joint: string;
}
/** Three legs under the camera's plate, the one ahead first (it is behind). */
function tripod(
  g: Ctx,
  height: number,
  spread: number,
  width: number,
  t: LegTones,
) {
  const feet = [0, 128, 232].map((d) => (d * Math.PI) / 180);
  for (const turn of feet) {
    const [fx, fy] = at(Math.sin(turn) * spread, Math.cos(turn) * spread, 0),
      [hx, hy] = at(Math.sin(turn) * 3, Math.cos(turn) * 3, height);
    const part = (from: number, to: number, w: number, paint: string) => {
      g.beginPath();
      g.moveTo(hx + (fx - hx) * from, hy + (fy - hy) * from);
      g.lineTo(hx + (fx - hx) * to, hy + (fy - hy) * to);
      g.lineWidth = w;
      g.strokeStyle = paint;
      g.stroke();
    };
    g.lineCap = "round";
    part(0, 1, width + 2, EDGE);
    part(0, 1, width, t.shade);
    g.save();
    g.translate(-width * 0.2, 0);
    part(0, 0.96, width * 0.5, t.lit);
    g.restore();
    g.lineCap = "butt";
    part(0.52, 0.62, width + 2.6, EDGE);
    part(0.54, 0.6, width + 1.4, t.joint);
    g.lineCap = "round";
    part(0.96, 1, width + 2.4, EDGE);
    part(0.96, 1, width + 0.8, t.foot);
  }
}
/** Where it stands: a soft shadow under its feet. */
function shadow(g: Ctx) {
  g.fillStyle = `rgba(0,0,0,${PLAZA_SHADOW_ALPHA})`;
  g.beginPath();
  g.ellipse(2, 0, 25, 9, 0, 0, Math.PI * 2);
  g.fill();
}
/** What it sees, small, on its screen: grass, sky light and the arch. */
function view(
  g: Ctx,
  side: Side,
  [u0, v0, u1, v1]: readonly [number, number, number, number],
) {
  const w = u1 - u0,
    h = v1 - v0,
    mid = (u0 + u1) / 2;
  const [, y0] = side(mid, v1),
    [, y1] = side(mid, v0);
  g.save();
  trace(g, plate(side, [u0, v0, u1, v1], 1.6));
  g.clip();
  g.fillStyle = down(g, y0, y1, "#bff0ff", "#8fdcf2");
  g.fillRect(-60, y0 - 20, 120, y1 - y0 + 40);
  fill(g, plate(side, [u0 - 2, v0 - 2, u1 + 2, v0 + h * 0.4]), "#7fc46a");
  // The arch, in flower.
  const arch = Array.from({ length: 15 }, (_, i) => {
    const a = Math.PI * (i / 14);
    return side(
      mid + Math.cos(a) * w * 0.27,
      v0 + h * 0.5 + Math.sin(a) * h * 0.34,
    );
  });
  g.beginPath();
  const [sx, sy] = side(mid + w * 0.27, v0 + h * 0.18);
  g.moveTo(sx, sy);
  for (const [x, y] of arch) g.lineTo(x, y);
  g.lineTo(...side(mid - w * 0.27, v0 + h * 0.18));
  g.strokeStyle = "#ffffff";
  g.lineWidth = 1.6;
  g.stroke();
  arch.forEach(([x, y], i) => {
    if (i % 2) return;
    g.fillStyle = ["#ff7fa8", "#ffd257", "#b98bff"][(i / 2) % 3];
    g.beginPath();
    g.arc(x, y, 1.15, 0, 7);
    g.fill();
  });
  // Light on the glass.
  fill(
    g,
    [
      side(u0, v1),
      side(u0 + w * 0.42, v1),
      side(u0 + w * 0.1, v0),
      side(u0, v0),
    ],
    "rgba(255,255,255,.28)",
  );
  g.restore();
}

/** The body: a mint foot, a cream top and a stripe round it. */
function body(g: Ctx) {
  box(
    g,
    { right: [LEFT, RIGHT], ahead: [NEAR, FAR], up: [FLOOR, ROOF] },
    {
      top: "#fffdf6",
      back: ["#fff8ea", "#f0e2cd"],
      side: ["#e2d3bf", "#c9b8a4"],
    },
    CORNER,
  );
  const rear = back(NEAR),
    flank = rightSide(RIGHT);
  fill(
    g,
    plate(rear, [LEFT, FLOOR, RIGHT, 56], [0, 0, CORNER, 0]),
    down(g, -56, -40, "#7fdcc8", "#4bb8a4"),
  );
  fill(
    g,
    plate(flank, [NEAR, FLOOR, FAR, 56], [0, 0, 0, CORNER]),
    down(g, -62, -46, "#4fb5a2", "#3a9484"),
  );
  // The stripe round it: pink, yellow, violet.
  ["#ff7fa8", "#ffc93f", "#a37bf0"].forEach((c, i) => {
    const v = 58.8 - i * 1.5;
    fill(g, plate(rear, [LEFT, v - 1.5, RIGHT, v]), c);
    fill(g, plate(flank, [NEAR, v - 1.5, FAR, v]), GFX.mix(c, EDGE, 0.2));
  });
}
/** On its back: the screen, the ready light and two buttons. */
function controls(g: Ctx) {
  const rear = back(NEAR);
  const glass = [-15, 61, 7, 75] as const;
  fill(
    g,
    plate(
      rear,
      [glass[0] - 1.3, glass[1] - 1.3, glass[2] + 1.3, glass[3] + 1.3],
      2.6,
    ),
    EDGE,
  );
  view(g, rear, glass);
  fill(g, disc(rear, 13, 71.5, 3), EDGE);
  fill(g, disc(rear, 13, 71.5, 2), "#ff5470");
  fill(g, disc(rear, 12.4, 72.2, 0.7), "#ffd3da");
  for (const v of [65.5, 62.5])
    fill(g, plate(rear, [10.6, v - 0.8, 15.4, v + 0.8], 0.8), "#c9b8a4");
}
/** On its roof: the flash, looking ahead, and the shutter's button. */
function roof(g: Ctx) {
  box(
    g,
    { right: [-13, 3], ahead: [-1, 5], up: [ROOF, ROOF + 7] },
    {
      top: "#a6ecdc",
      back: ["#7fdcc8", "#4bb8a4"],
      side: ["#4fb5a2", "#3a9484"],
    },
    1.6,
  );
  box(
    g,
    { right: [9, 15], ahead: [-4, 2], up: [ROOF, ROOF + 2.6] },
    {
      top: "#ff9db8",
      back: ["#ff7fa8", "#e0557f"],
      side: ["#d14a74", "#b63a62"],
    },
    1,
  );
  // Light along the top edge.
  g.strokeStyle = "rgba(255,255,255,.9)";
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(...at(LEFT + 2, NEAR, ROOF - 0.6));
  g.lineTo(...at(RIGHT - 2, NEAR, ROOF - 0.6));
  g.stroke();
}

/** The whole camera, from what is furthest to what is nearest. */
function paint(g: Ctx) {
  shadow(g);
  tripod(g, 44, 19, 3.6, {
    lit: "#fffaf0",
    shade: "#cfc3b4",
    foot: "#ff8fae",
    joint: "#59c9b4",
  });
  // The lens, beyond the body.
  tube(g, [6, 18], 63, 9.6, ["#fffdf6", "#e8dccb", "#b5a594"]);
  tube(g, [18, 23], 63, 8.4, ["#6d6690", "#3b3557", "#2b2440"]);
  // The plate it stands on.
  box(
    g,
    { right: [-7, 7], ahead: [-6, 6], up: [44, FLOOR] },
    {
      top: "#7d759c",
      back: ["#6d6690", "#4a4468"],
      side: ["#4a4468", "#3b3557"],
    },
  );
  body(g);
  controls(g);
  roof(g);
}
const camera = () =>
  GFX.memo("photo-camera", () => GFX.sprite(90, 120, 42, 104, paint));

export function drawPhotoCamera(g: Ctx) {
  GFX.blit(g, camera(), PLAZA_PHOTO_CAMERA.x, PLAZA_PHOTO_CAMERA.y);
}
