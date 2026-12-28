/**
 * The pond's animals in the close-up: one of the Plaza's ducks far off, in
 * the hour's light, and two dragonflies over the water by day.
 */
import { canvas2d } from "../../app/canvas2d";
import { GFX } from "../../hub-art/gfx";
import { HORIZON, viewFit } from "./scene-frame";
import { drawWake } from "../water/moves";
import { bothTones, flatAt } from "../water/fight-water";
import { waterLook } from "../water/look";
import { mix, tackleScale, wrap, type Scene } from "./scene";

type G = CanvasRenderingContext2D;

/** The duck's own small canvas, where the night is laid on it alone. */
let pad: HTMLCanvasElement | null = null;
/** Half the duck's canvas (CSS px at size 1): the drake and its wake. */
const DUCK = { w: 34, up: 30, down: 14 } as const;

/** One of the Plaza's ducks, far off, paddling across. */
export function duck(g: G, { w, h, time, night, calm, ratio }: Scene) {
  const { k } = viewFit(w, h),
    run = wrap(time * (calm ? 0.004 : 0.009) + 0.2) * 2,
    out = run < 1,
    size = 1.15 * k,
    x = -40 + (out ? run : 2 - run) * (w + 80),
    y = h * HORIZON + 58 * k,
    face = out ? 1 : -1,
    old = waterLook() === "now";
  if (!old)
    bothTones(g, night, (tone) =>
      drawWake(
        g,
        tone,
        x + face * 12 * size,
        y + size,
        out ? 0 : Math.PI,
        96 * size,
        flatAt(0.06) * 2,
        0.8,
      ),
    );
  if (night <= 0) {
    GFX.duck(g, "drake", "swim", time, x, y, size, face, true, old);
    return;
  }
  const across = DUCK.w * 2 * size,
    tall = (DUCK.up + DUCK.down) * size,
    cv = (pad ??= document.createElement("canvas")),
    cw = Math.ceil(across * ratio),
    ch = Math.ceil(tall * ratio),
    q = canvas2d(cv, "the close-up's duck");
  if (cv.width !== cw || cv.height !== ch) {
    cv.width = cw;
    cv.height = ch;
  }
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.globalCompositeOperation = "source-over";
  q.clearRect(0, 0, cw, ch);
  q.setTransform(
    ratio,
    0,
    0,
    ratio,
    (across / 2) * ratio,
    DUCK.up * size * ratio,
  );
  GFX.duck(q, "drake", "swim", time, 0, 0, size, face, true, old);
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.globalCompositeOperation = "source-atop";
  q.fillStyle = `rgba(18,34,88,${0.66 * night})`;
  q.fillRect(0, 0, cw, ch);
  g.drawImage(cv, x - across / 2, y - DUCK.up * size, cw / ratio, ch / ratio);
}

/** Two dragonflies, hovering and darting. */
export function dragonflies(g: G, s: Scene) {
  const { w, h, time, calm } = s,
    t0 = calm ? time * 0.4 : time,
    k = tackleScale(s) * 1.25;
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
      water =
        h *
        (HORIZON +
          0.16 +
          d * 0.05 +
          (at(from + 7) + (at(from + 8) - at(from + 7)) * e) * 0.05),
      face = at(from + 1) > at(from) ? 1 : -1;
    // Its shadow on the water under it.
    g.save();
    g.fillStyle = "rgba(4,34,58,.3)";
    g.beginPath();
    g.ellipse(x, water, 11 * k, 1.8 * k, 0, 0, 7);
    g.fill();
    g.translate(x, water - 15 * k + Math.sin(time * 5 + d) * 1.5);
    g.scale(k * face, k);
    g.rotate(-0.08);
    dragonfly(g, d ? "#2f9fe0" : "#e0457f", time * (calm ? 0.5 : 1));
    g.restore();
  }
}

/** One, its head toward +x: a solid jointed body, four clear wings. */
function dragonfly(g: G, colour: string, time: number) {
  const dark = mix(colour, "#33180c", 0.7),
    lit = mix(colour, "#fffaf0", 0.55),
    beat = Math.sin(time * 34) * 0.16;
  g.lineJoin = g.lineCap = "round";
  const wing = (x: number, turn: number, long: number) => {
    g.save();
    g.translate(x, -1.4);
    g.rotate(turn);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(1.4, -long * 0.4, 3.4, -long, 0.4, -long);
    g.bezierCurveTo(-2.4, -long, -1.6, -long * 0.4, 0, 0);
    g.fillStyle = "rgba(240,251,255,.62)";
    g.fill();
    g.strokeStyle = "rgba(40,66,84,.75)";
    g.lineWidth = 0.45;
    g.stroke();
    g.restore();
  };
  // The far pair behind the body, the near pair before it.
  wing(4.6, 0.62 + beat, 11);
  wing(2.4, -0.3 - beat, 10.5);
  // The tail in joints, then the chest and the head.
  g.strokeStyle = dark;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(1, 0);
  g.quadraticCurveTo(-7, 0.4, -15, -0.9);
  g.stroke();
  g.strokeStyle = colour;
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = dark;
  g.lineWidth = 0.5;
  g.beginPath();
  for (const x of [-3, -6, -9, -12]) {
    g.moveTo(x, -1);
    g.lineTo(x, 1.2);
  }
  g.stroke();
  const ball = (x: number, y: number, rx: number, ry: number, fill: string) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 7);
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = dark;
    g.lineWidth = 0.6;
    g.stroke();
  };
  ball(3.6, -0.2, 4, 2.5, colour);
  ball(8.6, -0.3, 2.2, 2.1, colour);
  ball(9.3, -0.9, 1.3, 1.3, dark);
  g.fillStyle = lit;
  g.beginPath();
  g.ellipse(3.4, -1.3, 2.4, 0.7, 0, 0, 7);
  g.ellipse(-5, -0.5, 6, 0.35, 0.02, 0, 7);
  g.ellipse(9.7, -1.4, 0.4, 0.4, 0, 0, 7);
  g.fill();
  wing(4.2, 0.95 - beat, 10);
  wing(2, -0.72 + beat, 9.5);
}
