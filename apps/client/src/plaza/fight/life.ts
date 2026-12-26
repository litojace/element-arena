/**
 * What lives on the pond in the close-up, over the painted scene: light on
 * the water, ripples, a duck about its day, dragonflies by day, fireflies
 * and the far lamps by night. None of it on Low but the lamps; all of it
 * calmer with Reduce motion. Everything fades in and out.
 */
import { GFX } from "../../hub-art/gfx";
import { fadeInOut, riseThenThin } from "../../animation/fade-curves";
import { LILIES } from "./backdrop";
import { HORIZON, LAMPS, LIGHT, nearScale, viewFit } from "./scene-frame";
import { PIECES } from "./pieces";
import { glow, tackleScale, type Scene } from "./scene";

type G = CanvasRenderingContext2D;
/** `v` wrapped into 0..1. */
const wrap = (v: number) => ((v % 1) + 1) % 1;

export function drawLife(g: G, s: Scene) {
  if (s.night > 0) lampLight(g, s);
  if (s.low) return;
  ripples(g, s);
  glints(g, s);
  lilyRings(g, s);
  duck(g, s);
  if (s.night < 0.5) dragonflies(g, s);
  else fireflies(g, s);
}

/** The far lamps lit, each with its light lying on the water under it. */
function lampLight(g: G, { w, h, time, night, low, calm }: Scene) {
  const { k, x, y } = viewFit(w, h),
    a0 = g.globalAlpha,
    hz = h * HORIZON;
  for (const [i, l] of LAMPS.entries()) {
    const lx = x + l.x * k,
      ly = y + l.y * k;
    if (lx < -60 || lx > w + 60) continue;
    g.globalAlpha = a0 * night * 0.85;
    glow(g, "255,196,104", lx, ly, 92 * k);
    g.globalAlpha = a0 * night;
    glow(g, "255,240,200", lx, ly, 17 * k);
    // Its reflection: a broken column, each piece on its own ripple.
    for (let n = 0; n < 9; n++) {
      const d = n / 8,
        wob =
          low || calm
            ? 0
            : Math.sin(time * 1.7 + n * 2.1 + i) * (1 + d * 5) * k * 2;
      g.globalAlpha = a0 * night * (0.62 - d * 0.5);
      glow(
        g,
        "255,206,120",
        lx + wob,
        hz + (34 + n * 19) * k,
        (15 + d * 20) * k,
        (5 + d * 3) * k,
      );
    }
  }
  g.globalAlpha = a0;
}

/** Ripples: soft arcs coming nearer, wider and further apart near you. */
function ripples(g: G, { w, h, time, night, calm }: Scene) {
  const t = calm ? time * 0.4 : time,
    hz = h * HORIZON,
    q = Math.max(1, Math.min(w, h) / 390),
    a0 = g.globalAlpha,
    turned = Math.floor(t * 0.3),
    ROWS = 11;
  g.strokeStyle = night > 0.5 ? "#a9c4f4" : "#f2fcff";
  g.lineCap = "round";
  // Each arc keeps its place as it comes nearer: it is keyed on its own row
  // (`id`), not the slot it sits in, so rows never jump when slots turn over.
  for (let row = 0; row < ROWS; row++) {
    const d = (row + wrap(t * 0.3)) / ROWS,
      id = row - turned,
      y = hz + 8 + (h - hz) * d * d,
      len = (10 + d * 60) * q;
    g.globalAlpha = a0 * 0.34 * fadeInOut(d, 0.12, 0.12);
    g.lineWidth = (0.7 + d * 0.9) * q;
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const x =
        wrap(i * 0.19 + id * 0.37 + Math.sin(id * 1.7) * 0.1) * w +
        Math.sin(t * 0.8 + id + i) * 10;
      g.moveTo(x - len / 2, y);
      g.quadraticCurveTo(
        x - len * 0.1,
        y - 1.6 - d * 3.4 * q,
        x + len / 2,
        y + d,
      );
    }
    g.stroke();
  }
  g.globalAlpha = a0;
}

/** The sun's or the moon's glints, in a path on the water under it. */
function glints(g: G, { w, h, time, night, calm }: Scene) {
  const t = calm ? time * 0.35 : time,
    hz = h * HORIZON,
    gx = w * LIGHT.x,
    q = Math.max(1, Math.min(w, h) / 390),
    a0 = g.globalAlpha;
  g.fillStyle = night > 0.5 ? "#e3ebff" : "#fffbe8";
  for (let i = 0; i < 64; i++) {
    const d = wrap(i * 0.618) ** 1.5,
      y = hz + (10 + (h - hz) * 0.72 * d) * 1,
      x = gx + Math.sin(i * 12.9898) * (10 + d * 92) * q,
      a = Math.sin(t * (1.6 + (i % 5) * 0.5) + i * 1.7);
    if (a <= 0) continue;
    const half = (1.6 + d * 8) * q * (0.6 + a * 0.4),
      thick = (0.5 + d * 1.1) * q;
    // A sliver of light, pointed at both ends.
    g.globalAlpha = a0 * a * a * (0.95 - d * 0.45);
    g.beginPath();
    g.moveTo(x - half, y);
    g.quadraticCurveTo(x, y - thick, x + half, y);
    g.quadraticCurveTo(x, y + thick, x - half, y);
    g.fill();
  }
  g.globalAlpha = a0;
}

/** Rings spreading from the near lilies, now and then. */
function lilyRings(g: G, { w, h, time, calm }: Scene) {
  const nk = nearScale(w, h),
    a0 = g.globalAlpha;
  g.strokeStyle = "#f2fcff";
  g.lineWidth = 1.4;
  LILIES.forEach(([lx, ly, size, id], i) => {
    if (size < 0.6) return;
    const a = wrap(time * (calm ? 0.12 : 0.28) + i * 0.37),
      r = PIECES[id].w * 0.5 * size * nk;
    g.globalAlpha = a0 * 0.4 * riseThenThin(a);
    g.beginPath();
    g.ellipse(
      lx * w,
      ly * h + r * 0.06,
      r * (1 + a * 0.6),
      r * (0.36 + a * 0.2),
      0,
      0,
      7,
    );
    g.stroke();
  });
  g.globalAlpha = a0;
}

/** One of the Plaza's ducks, far off, paddling across. */
function duck(g: G, { w, h, time, night, calm }: Scene) {
  const { k } = viewFit(w, h),
    run = wrap(time * (calm ? 0.004 : 0.009) + 0.2) * 2,
    out = run < 1,
    size = 1.15 * k,
    x = -40 + (out ? run : 2 - run) * (w + 80),
    y = h * HORIZON + 58 * k,
    a0 = g.globalAlpha;
  g.save();
  g.translate(x, y);
  g.globalAlpha = a0 * (1 - night * 0.35);
  GFX.duck(g, "drake", "swim", time, 0, 0, size, out ? 1 : -1);
  g.restore();
}

/** Two of the pond's dragonflies, hovering and darting. */
function dragonflies(g: G, s: Scene) {
  const { w, h, time, calm } = s,
    t0 = calm ? time * 0.4 : time,
    k = tackleScale(s) * 1.5;
  for (let d = 0; d < 2; d++) {
    const t = t0 * (0.5 + d * 0.2) + d * 3,
      // It hovers, then darts: time that lingers at each spot.
      hop = Math.floor(t) + Math.min(1, wrap(t) * 3.5) ** 2,
      at = (n: number) => Math.sin(n * 2.4 + d * 1.9),
      from = Math.floor(hop),
      e = hop - from,
      x =
        w *
        (0.32 + d * 0.5 + (at(from) + (at(from + 1) - at(from)) * e) * 0.11),
      y =
        h *
          (HORIZON +
            0.13 +
            d * 0.05 +
            (at(from + 7) + (at(from + 8) - at(from + 7)) * e) * 0.05) +
        Math.sin(time * 5 + d) * 1.5;
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    GFX.dragonfly(
      g,
      time,
      0,
      0,
      at(from + 1) > at(from) ? 1 : -1,
      d ? "#4fd0ff" : "#ff7fb8",
    );
    g.restore();
  }
}

/** Fireflies over the far bank and by the reeds, each breathing its light. */
function fireflies(g: G, { w, h, time, night, calm }: Scene) {
  const hz = h * HORIZON,
    t0 = calm ? time * 0.4 : time,
    a0 = g.globalAlpha;
  for (let i = 0; i < 16; i++) {
    const t = t0 * 0.4 + i * 1.3,
      near = i % 4 === 0,
      x = near
        ? (i % 8 ? 0.93 : 0.12) * w + Math.sin(t) * w * 0.05
        : wrap(i * 0.137 + Math.sin(t) * 0.03) * w,
      y = near
        ? h * 0.62 + Math.sin(t * 1.7 + i) * h * 0.09
        : hz - 8 + Math.sin(t * 1.7 + i) * h * 0.05 + (i % 3) * h * 0.03,
      a = Math.max(0, Math.sin(t0 * 1.6 + i * 2.1));
    g.globalAlpha = a0 * a * night * 0.9;
    glow(g, "228,255,130", x, y, near ? 10 : 6.5);
    glow(g, "255,255,226", x, y, near ? 2.6 : 1.8);
  }
  g.globalAlpha = a0;
}
