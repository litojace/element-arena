import {
  outline,
  PEN,
  type AnimalKit,
  type Brushes,
  type Ctx,
  type Sprite,
} from "./kit";

/**
 * The pond's koi. In the water they are seen from above, half lost in the
 * blue: a long body that bends as it swims, from the nose back to a soft
 * tail, with fins out to each side. Leaping, one is seen from the side:
 * nose up out of the pond, over, and down again, shedding drops.
 */
interface Coat {
  base: string;
  /** The patches laid over it, and what color the fins are. */
  patch: string;
  /** How large the patches are. */
  much: number;
  fin: string;
  line: string;
}
/** By the color the Plaza asks for: an orange koi in white patches, a white
 *  one in red (kohaku), a golden one (yamabuki). */
const COATS: Record<string, Coat> = {
  "#ff8a3d": {
    base: "#ff8f42",
    patch: "#fff3e2",
    much: 0.6,
    fin: "#ffd0a0",
    line: "#8a3d18",
  },
  "#ffffff": {
    base: "#fffaf2",
    patch: "#f4552f",
    much: 0.95,
    fin: "#fff0e6",
    line: "#8a5548",
  },
  "#ffd65b": {
    base: "#ffd34e",
    patch: "#ffa62e",
    much: 0.85,
    fin: "#fff0a8",
    line: "#8a5a14",
  },
};
const coatOf = (c: string) => COATS[c.toLowerCase()] ?? COATS["#ff8a3d"];

/** One sweep of the tail is baked in this many pictures. */
const SWIM_FRAMES = 16;
/** The art runs from the nose to the end of the tail. */
const NOSE = 12,
  TAIL = -18,
  STRIPS = 15;

export function makeKoi(K: AnimalKit, B: Brushes) {
  const { memo, blit, lt, dk, rgba } = K;
  const { bake, ell, dot, soft, within, eye, fillLine } = B;

  /** How far to the side the body is at `x`: the nose hardly, the tail most. */
  const sway = (x: number, phase: number, wide: number) => {
    const back = (NOSE - x) / (NOSE - TAIL);
    return wide * back ** 1.7 * Math.sin(phase - back * 3.2);
  };
  /** A straight fish drawn bent: in strips, each leaning to meet the next. */
  function bent(g: Ctx, s: Sprite, phase: number, wide: number) {
    const x0 = -s.ax,
      step = s.w / STRIPS,
      px = s.c.width / STRIPS;
    for (let i = 0; i < STRIPS; i++) {
      const x = x0 + i * step,
        a = sway(x, phase, wide),
        b = sway(x + step, phase, wide),
        lap = i < STRIPS - 1 ? 0.12 : 0;
      g.save();
      g.transform(1, (b - a) / step, 0, 1, 0, a - ((b - a) / step) * x);
      g.drawImage(
        s.c,
        i * px,
        0,
        px * (1 + lap),
        s.c.height,
        x,
        -s.ay,
        step * (1 + lap),
        s.h,
      );
      g.restore();
    }
  }

  /** A net of scales over the body, bright at each edge. */
  function scales(g: Ctx, C: Coat, y0: number, y1: number) {
    g.strokeStyle = rgba(dk(C.base, 0.45), 0.34);
    g.lineWidth = 0.32;
    g.beginPath();
    for (let y = y0, r = 0; y <= y1; y += 1.35, r++)
      for (let x = -10 + (r % 2) * 1; x < 5; x += 2) {
        g.moveTo(x + 0.9, y - 0.9);
        g.arc(x, y, 1.27, -0.79, 0.79);
      }
    g.stroke();
  }
  /** A fin or a tail, clear at its edge, with rays from its root. */
  function fin(
    g: Ctx,
    C: Coat,
    knots: [number, number][],
    root: [number, number],
    ends: [number, number][],
  ) {
    outline(knots)(g);
    fillLine(g, rgba(C.fin, 0.9), rgba(C.line, 0.85), PEN * 0.8);
    g.strokeStyle = rgba(C.line, 0.4);
    g.lineWidth = 0.35;
    g.beginPath();
    for (const e of ends) {
      g.moveTo(...root);
      g.lineTo(...e);
    }
    g.stroke();
  }

  /** From above, straight, nose at +x. */
  const above = (c: string) =>
    memo(`koi-above:${c}`, () =>
      bake(32, 22, 18.6, 11, (g) => {
        const C = coatOf(c);
        fin(
          g,
          C,
          [
            [-8, -0.8],
            [-13, -3],
            [-17.6, -4.6],
            [-15.8, -1],
            [-15.4, 0.4],
            [-16.8, 3],
            [-17, 4],
            [-13, 2.8],
            [-8, 0.8],
          ],
          [-9, 0],
          [
            [-16, -3.8],
            [-14.6, -1.6],
            [-14.4, 1],
            [-15.6, 3.2],
          ],
        );
        for (const s of [-1, 1]) {
          fin(
            g,
            C,
            [
              [6, s * 3],
              [5, s * 6.6],
              [1.8, s * 9],
              [0, s * 8],
              [1.4, s * 5],
              [2.4, s * 3],
            ],
            [4.4, s * 3],
            [
              [4, s * 7],
              [2, s * 8.2],
              [1, s * 7],
            ],
          );
          fin(
            g,
            C,
            [
              [-2.4, s * 2.8],
              [-4.4, s * 5.4],
              [-6.4, s * 5.6],
              [-5.4, s * 2],
            ],
            [-3.4, s * 2.6],
            [
              [-5, s * 5],
              [-5.8, s * 4],
            ],
          );
        }
        within(
          g,
          outline([
            [12, 0],
            [10, -2.6],
            [5.6, -4.2],
            [0, -4.4],
            [-5, -2.8],
            [-10, -1],
            [-10, 1],
            [-5, 2.8],
            [0, 4.4],
            [5.6, 4.2],
            [10, 2.6],
          ]),
          C.line,
          () => {
            const gr = g.createLinearGradient(0, -4.6, 0, 4.6);
            gr.addColorStop(0, lt(C.base, 0.1));
            gr.addColorStop(0.4, lt(C.base, 0.12));
            gr.addColorStop(1, dk(C.base, 0.22));
            g.fillStyle = gr;
            g.fillRect(-20, -12, 40, 24);
            for (const [x, y, rx, ry] of [
              [7.6, -0.6, 3, 2.6],
              [0.6, 1.4, 3.6, 3.8],
              [-6, -0.8, 2.6, 2.4],
            ]) {
              g.fillStyle = C.patch;
              ell(g, x, y, rx * C.much, ry * C.much, 0.2);
              g.fill();
            }
            scales(g, C, -4, 4);
            soft(g, 0, -1.6, 10, 1.2, "#ffffff", 0.6);
          },
        );
        // The fin along its back, folded.
        g.strokeStyle = rgba(C.line, 0.8);
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(3, 0);
        g.quadraticCurveTo(-1, -0.7, -5, 0);
        g.stroke();
        g.strokeStyle = C.fin;
        g.lineWidth = 0.5;
        g.stroke();
        // Gills, eyes and whiskers.
        g.strokeStyle = rgba(C.line, 0.6);
        g.lineWidth = 0.45;
        for (const s of [-1, 1]) {
          g.beginPath();
          g.moveTo(6.8, s * 1.2);
          g.quadraticCurveTo(5.4, s * 2.6, 6.2, s * 3.9);
          g.moveTo(11.2, s * 1.2);
          g.quadraticCurveTo(13, s * 1.8, 12.6, s * 3);
          g.stroke();
          g.fillStyle = "#1c1420";
          ell(g, 9.4, s * 2.3, 0.85, 0.65, s * 0.3);
          g.fill();
          g.fillStyle = "#ffffff";
          dot(g, 9.6, s * 2.3 - 0.2, 0.26);
          g.fill();
        }
      }),
    );
  /** The swimming fish, the pond's blue laid over it. */
  const swim = (c: string, i: number) =>
    memo(`koi-swim:${c}:${i}`, () =>
      bake(32, 28, 18.6, 14, (g) => {
        bent(g, above(c), (i / SWIM_FRAMES) * Math.PI * 2, 4.2);
        g.globalCompositeOperation = "source-atop";
        g.fillStyle = "rgba(22,96,128,.2)";
        g.fillRect(-30, -20, 60, 40);
      }),
    );

  /** From the side, straight, nose at +x: for a leap. */
  const beside = (c: string) =>
    memo(`koi-beside:${c}`, () =>
      bake(32, 22, 18.6, 11, (g) => {
        const C = coatOf(c);
        fin(
          g,
          C,
          [
            [-8, -1],
            [-13, -4],
            [-17.6, -7],
            [-16.4, -2.4],
            [-14.6, 0],
            [-16.2, 3],
            [-17, 7],
            [-12.6, 4],
            [-8, 1],
          ],
          [-9, 0],
          [
            [-16.4, -5.8],
            [-15.2, -2.6],
            [-14.2, 0],
            [-15, 3],
            [-15.8, 5.8],
          ],
        );
        fin(
          g,
          C,
          [
            [5, -4],
            [3, -8.2],
            [-1, -7.4],
            [-5.4, -5],
            [-6, -2.4],
          ],
          [0, -2],
          [
            [3, -7.4],
            [0, -7],
            [-3, -5.8],
            [-5, -4.6],
          ],
        );
        fin(
          g,
          C,
          [
            [-2, 3.6],
            [-4.4, 7],
            [-6.6, 6.6],
            [-5.6, 2.6],
          ],
          [-3.6, 3],
          [
            [-4.6, 6.2],
            [-5.8, 5.4],
          ],
        );
        within(
          g,
          outline([
            [12, 0.6],
            [10, -2.4],
            [5, -4.8],
            [-1, -4.8],
            [-6, -2.6],
            [-10, -1.4],
            [-10, 1.4],
            [-5, 3],
            [0, 4.8],
            [6, 4.6],
            [10.6, 2.8],
          ]),
          C.line,
          () => {
            const gr = g.createLinearGradient(0, -5, 0, 5);
            gr.addColorStop(0, lt(C.base, 0.24));
            gr.addColorStop(0.55, C.base);
            gr.addColorStop(1, "#fff6e8");
            g.fillStyle = gr;
            g.fillRect(-20, -12, 40, 24);
            for (const [x, y, rx, ry] of [
              [7.4, -3, 3.2, 2.6],
              [0.4, -2.6, 3.4, 4],
              [-6.4, -1.4, 2.6, 2.4],
            ]) {
              g.fillStyle = C.patch;
              ell(g, x, y, rx * C.much, ry * C.much, 0.2);
              g.fill();
            }
            scales(g, C, -4, 3.2);
            soft(g, 2, -3, 9, 1.1, "#ffffff", 0.95, -0.03);
            soft(g, 0, 4.8, 10, 1.6, dk(C.base, 0.4), 0.4);
          },
        );
        fin(
          g,
          C,
          [
            [5.4, 1.8],
            [3.6, 6.4],
            [0.6, 7.4],
            [0.8, 4.4],
            [3, 1.6],
          ],
          [4.2, 2],
          [
            [3.4, 6],
            [1.4, 6.6],
            [1.4, 4.8],
          ],
        );
        g.strokeStyle = rgba(C.line, 0.65);
        g.lineWidth = 0.55;
        g.beginPath();
        g.moveTo(6.4, -2.8);
        g.quadraticCurveTo(4.8, 0.2, 6.6, 3);
        g.moveTo(11.6, 1.6);
        g.lineTo(10.2, 1.5);
        g.moveTo(11, 2);
        g.quadraticCurveTo(12.4, 3, 11.8, 4.4);
        g.stroke();
        eye(g, 8.8, -0.8, 1.25, 1.35, "#7a4a2a", false);
      }),
    );

  /** Drops shaken off, falling behind it and gone before the water. */
  function drops(g: Ctx, leap: number) {
    for (let k = 0; k < 6; k++) {
      const born = 0.08 + k * 0.09,
        u = (leap - born) / 0.42;
      if (u <= 0 || u >= 1) continue;
      g.fillStyle = `rgba(226,246,255,${0.9 * Math.min(1, u * 6, (1 - u) * 3)})`;
      dot(
        g,
        -6 + ((k * 5) % 13) - u * 5,
        3 + u * u * 26 - u * 5,
        1.2 - (k % 3) * 0.25,
      );
      g.fill();
    }
  }

  /** `a` is the way it swims. `leap` (0 to 1) is how far it is through a
   *  leap `up` px over the water; 0 is swimming. */
  function koi(
    g: Ctx,
    t: number,
    x: number,
    y: number,
    a: number,
    c = "#ff8a3d",
    up = 0,
    leap = 0,
  ) {
    g.save();
    if (!leap) {
      g.translate(x, y);
      g.rotate(a);
      const turn = (t * 1.35) % 1;
      blit(g, swim(c, Math.floor(turn * SWIM_FRAMES) % SWIM_FRAMES), 0, 0);
    } else {
      g.translate(x, y - up);
      g.scale(Math.cos(a) < 0 ? -1 : 1, 1);
      drops(g, leap);
      g.rotate(-Math.cos(leap * Math.PI) * 0.95);
      bent(g, beside(c), t * 17, 3.4);
    }
    g.restore();
  }

  function warm() {
    for (const c of Object.keys(COATS)) {
      beside(c);
      for (let i = 0; i < SWIM_FRAMES; i++) swim(c, i);
    }
  }
  return { koi, warm };
}
