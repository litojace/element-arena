/** What lets the evening in: the arched window and the shop's door. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { EDGE, grain, INK, type Area, type Pen } from "./materials";

/** Dusk over the town's roofs: rose low down, violet above, one star. */
export function duskSky(c: Pen, { x, y, w, h }: Area) {
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#4a4a86");
  sky.addColorStop(0.4, "#8c6b9e");
  sky.addColorStop(0.7, "#e59a86");
  sky.addColorStop(0.9, "#ffc98a");
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);
}
function view(c: Pen, at: Area, seed: number) {
  duskSky(c, at);
  const { x, y, w, h } = at,
    r = rng(seed);
  c.fillStyle = "#fff4d0";
  c.beginPath();
  c.arc(x + w * 0.7, y + h * 0.16, 1.3, 0, 7);
  c.fill();
  c.fillStyle = "rgba(255,190,160,.55)";
  for (const [cx, cy, wide] of [
    [0.25, 0.46, 0.3],
    [0.72, 0.56, 0.24],
  ] as const) {
    c.beginPath();
    c.ellipse(x + w * cx, y + h * cy, w * wide, h * 0.016, 0, 0, 7);
    c.fill();
  }
  // Two rows of roofs, the far one pale in the haze.
  for (const [foot, color, lit] of [
    [0.8, "#b57c8e", "#ffd99a"],
    [0.93, "#6d4c74", "#ffd27a"],
  ] as const) {
    let hx = x - 6;
    while (hx < x + w) {
      const wide = w * (0.16 + r() * 0.12),
        top = y + h * (foot - 0.08 - r() * 0.07),
        peak = top - h * 0.07;
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(hx, y + h);
      c.lineTo(hx, top);
      c.lineTo(hx + wide / 2, peak);
      c.lineTo(hx + wide, top);
      c.lineTo(hx + wide, y + h);
      c.fill();
      c.fillStyle = lit;
      c.fillRect(hx + wide * 0.4, top + h * 0.03, wide * 0.16, h * 0.026);
      hx += wide * 0.98;
    }
  }
}
/** The shape both windows share, or `more` cm wider all round. */
export function arched(c: Pen, { x, y, w, h }: Area, more = 0) {
  c.beginPath();
  c.moveTo(x - more, y + h + more);
  c.lineTo(x - more, y + w / 2);
  c.arc(x + w / 2, y + w / 2, w / 2 + more, Math.PI, 0);
  c.lineTo(x + w + more, y + h + more);
  c.closePath();
}

/** What is behind the panes: it shines by itself. */
export function windowView(c: Pen, at: Area, seed: number) {
  const { x, y, w, h } = at;
  c.save();
  arched(c, at);
  c.clip();
  view(c, at, seed);
  // The wall is thick: its edge shades the glass.
  c.strokeStyle = "rgba(48,22,30,.35)";
  c.lineWidth = 14;
  arched(c, at);
  c.stroke();
  // A cold gleam on the panes.
  c.fillStyle = "rgba(255,255,255,.13)";
  c.beginPath();
  c.moveTo(x + w * 0.08, y + h);
  c.lineTo(x + w * 0.5, y);
  c.lineTo(x + w * 0.7, y);
  c.lineTo(x + w * 0.28, y + h);
  c.fill();
  c.restore();
}
/** Its frame, bars and sill, round on top; the panes are left open. */
export function windowFrame(c: Pen, at: Area, wood: string) {
  const { x, y, w, h } = at;
  c.save();
  c.shadowColor = "rgba(50,24,16,.45)";
  c.shadowBlur = 24;
  c.shadowOffsetY = 12;
  arched(c, at, 9);
  c.fillStyle = wood;
  c.fill();
  c.restore();
  c.save();
  arched(c, at);
  c.clip();
  c.clearRect(x, y, w, h);
  c.restore();
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  arched(c, at, 9);
  c.stroke();
  const bar = (x0: number, y0: number, x1: number, y1: number, wide = 5) => {
    for (const [more, color] of [
      [EDGE * 2, INK],
      [0, wood],
    ] as const) {
      c.strokeStyle = color;
      c.lineWidth = wide + more;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
    }
  };
  bar(x, y + w / 2, x + w, y + w / 2);
  bar(x, y + w / 2 + (h - w / 2) / 2, x + w, y + w / 2 + (h - w / 2) / 2, 3.6);
  bar(x + w / 2, y, x + w / 2, y + h);
  arched(c, at);
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.stroke();
  c.fillStyle = "rgba(50,24,16,.3)";
  c.fillRect(x - 16, y + h + 15, w + 32, 6);
  c.fillStyle = wood;
  c.fillRect(x - 18, y + h + 5, w + 36, 10);
  c.fillStyle = "rgba(255,244,220,.45)";
  c.fillRect(x - 18, y + h + 5, w + 36, 2);
  c.strokeRect(x - 18, y + h + 5, w + 36, 10);
}

/** The door they come in by, seen from inside: dusk in its round pane. */
export function shopDoor(c: Pen, at: Area, wood: string) {
  const { x, y, w, h } = at;
  c.fillStyle = "#6d4327";
  c.fillRect(x - 10, y - 10, w + 20, h + 10);
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.strokeRect(x - 10, y - 10, w + 20, h + 10);
  c.fillStyle = wood;
  c.fillRect(x, y, w, h);
  grain(
    c,
    at,
    0.2,
    (px, py) => Math.abs(Math.sin(px / 3 + Math.sin(py / 40) * 2)) * 0.6 + 0.2,
  );
  for (let i = 1; i < 5; i++) {
    c.fillStyle = "rgba(48,22,10,.5)";
    c.fillRect(x + (w * i) / 5, y, 1, h);
  }
  c.strokeRect(x, y, w, h);
  const r = w * 0.27,
    cx = x + w / 2,
    cy = y + h * 0.3;
  c.save();
  c.beginPath();
  c.arc(cx, cy, r, 0, 7);
  c.clip();
  view(c, { x: cx - r, y: cy - r * 1.5, w: r * 2, h: r * 2.5 }, 4);
  c.restore();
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
  // The handle, and the little bell over it that rings once.
  c.fillStyle = "#e2b85c";
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.beginPath();
  c.arc(x + 13, y + h * 0.56, 5, 0, 7);
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(x + 24, y + 2);
  c.quadraticCurveTo(x + 24, y - 6, x + 32, y - 7);
  c.stroke();
  c.beginPath();
  c.moveTo(x + 17, y + 14);
  c.quadraticCurveTo(x + 20, y + 11, x + 20, y + 5);
  c.quadraticCurveTo(x + 24, y - 1, x + 28, y + 5);
  c.quadraticCurveTo(x + 28, y + 11, x + 31, y + 14);
  c.closePath();
  c.fill();
  c.stroke();
}
