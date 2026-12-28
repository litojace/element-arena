/**
 * What lives on the pond in the close-up, over the painted scene: light on
 * the water, ripples, a duck about its day, dragonflies by day, fireflies
 * and the far lamps by night. None of it on Low but the lamps; all of it
 * calmer with Reduce motion. Everything fades in and out.
 */
import { fadeInOut, riseThenThin } from "../../animation/fade-curves";
import { LILIES } from "./backdrop";
import { dragonflies, duck } from "./creatures";
import { HORIZON, LAMPS, LIGHT, nearScale, viewFit } from "./scene-frame";
import { PIECES } from "./pieces";
import { glow, wrap, type Scene } from "./scene";
import { waterLook } from "../water/look";
import { type createFightWater, lap, lightPath } from "../water/fight-water";
import { glint } from "../water/water-art";

type G = CanvasRenderingContext2D;

export function drawLife(
  g: G,
  s: Scene,
  lilies: (g: G, s: Scene) => void,
  water: ReturnType<typeof createFightWater>,
) {
  const look = waterLook();
  if (look !== "now") {
    water.draw(g, s, look);
    if (s.night > 0) lampLight(g, s);
    if (!s.low)
      LILIES.forEach(([lx, ly, size, id], i) => {
        if (size < 0.6) return;
        const r = PIECES[id].w * 0.5 * size * nearScale(s.w, s.h);
        lap(g, s, i, lx * s.w, ly * s.h + r * 0.04, r);
      });
    lilies(g, s);
    light(g, s);
    if (s.low) return;
    duck(g, s);
    if (s.night < 0.5) dragonflies(g, s);
    else fireflies(g, s);
    return;
  }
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

const SUN = [255, 252, 236] as const,
  MOON = [222, 231, 255] as const;
/** The sun's slivers, or the moon's broken path. */
function light(g: G, s: Scene) {
  const a0 = g.globalAlpha,
    piece = glint(s.night > 0.5 ? MOON : SUN);
  lightPath(s, (x, y, wide, tall, a) => {
    g.globalAlpha = a0 * Math.max(0, a);
    g.drawImage(piece, x - wide, y - tall / 2, wide * 2, tall);
  });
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
