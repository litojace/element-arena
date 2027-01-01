import { flown, hold, walkers } from "./gait";
import { outline, PEN, type AnimalKit, type Brushes, type Ctx } from "./kit";

/** Its drawn size: the art here is a little larger than the insect. */
const SIZE = 0.86;

/**
 * The dragonflies over the pond: great glossy eyes, a furry chest, a long
 * jointed tail in two tones, and four glassy veined wings, the far pair
 * behind the body and the near pair before it. Hovering, the tail hangs a
 * little; darting off, it tips forward and streams out behind.
 */
export function makeDragonfly(K: AnimalKit, B: Brushes) {
  const { memo, blit, lt, dk, rgba } = K;
  const { bake, ell, dot, soft, within } = B;
  const flierOf = walkers();

  /** Head toward +x, the wings' roots about (2, -1). */
  const body = (c: string) =>
    memo(`dragon3:${c}`, () =>
      bake(27, 11, 16.5, 5.5, (g) => {
        const line = dk(c, 0.66),
          deep = dk(c, 0.34);
        // Six thin legs, tucked under the chest.
        g.strokeStyle = line;
        g.lineWidth = 0.45;
        g.beginPath();
        for (const x of [1.4, 2.8, 4.2]) {
          g.moveTo(x, 1);
          g.lineTo(x + 0.9, 2.6);
          g.lineTo(x - 0.2, 3.5);
        }
        g.stroke();
        // The tail: slim after the chest, a little club at its end.
        within(
          g,
          outline([
            [1, -1.1],
            [-3, -0.85],
            [-9, -0.6],
            [-13, -0.9],
            [-15.6, -0.3],
            [-15.4, 0.9],
            [-12.6, 1.1],
            [-9, 0.8],
            [-3, 0.95],
            [1, 1.1],
          ]),
          line,
          () => {
            const gr = g.createLinearGradient(0, -1.2, 0, 1.2);
            gr.addColorStop(0, lt(c, 0.55));
            gr.addColorStop(0.5, c);
            gr.addColorStop(1, deep);
            g.fillStyle = gr;
            g.fillRect(-18, -3, 24, 6);
            g.fillStyle = rgba(line, 0.72);
            for (let k = 0; k < 7; k++) g.fillRect(-2 - k * 1.95, -2, 0.55, 4);
            g.fillStyle = lt(c, 0.7);
            g.fillRect(-14.6, -2, 1.3, 4);
          },
          PEN * 0.7,
        );
        // The chest, striped, with a little down on it.
        within(
          g,
          outline([
            [-0.6, -0.8],
            [1.6, -2.3],
            [4.4, -2],
            [5.6, 0],
            [4.4, 1.9],
            [1.4, 1.9],
            [-0.6, 0.8],
          ]),
          line,
          () => {
            const gr = g.createLinearGradient(0, -2.4, 0, 2);
            gr.addColorStop(0, lt(c, 0.5));
            gr.addColorStop(0.6, c);
            gr.addColorStop(1, deep);
            g.fillStyle = gr;
            g.fillRect(-3, -4, 12, 8);
            g.strokeStyle = rgba(line, 0.6);
            g.lineWidth = 0.6;
            g.beginPath();
            g.moveTo(1.2, -2.4);
            g.lineTo(0.8, 2);
            g.moveTo(3.4, -2.4);
            g.lineTo(3, 2);
            g.stroke();
            soft(g, 2.6, -1.6, 2.4, 0.8, "#ffffff", 0.8);
          },
          PEN * 0.7,
        );
        // Two big round eyes, the far one behind.
        const ball = (x: number, y: number, r: number, far: boolean) =>
          within(
            g,
            (q) => dot(q, x, y, r),
            line,
            () => {
              const gr = g.createRadialGradient(x, y + r, 0.2, x, y, r * 1.3);
              gr.addColorStop(0, lt(c, 0.55));
              gr.addColorStop(0.55, far ? dk(c, 0.3) : dk(c, 0.12));
              gr.addColorStop(1, dk(c, 0.6));
              g.fillStyle = gr;
              g.fillRect(x - 4, y - 4, 8, 8);
              g.fillStyle = "#ffffff";
              dot(g, x + r * 0.25, y - r * 0.4, r * 0.32);
              g.fill();
            },
            PEN * 0.7,
          );
        ball(7.4, -1.4, 1.7, true);
        ball(6.8, 0.3, 2.1, false);
      }),
    );
  /** One wing, its root at (0, 0), out along +x. */
  const wing = () =>
    memo("dragon-wing3", () =>
      bake(14, 6, 0.6, 3, (g) => {
        within(
          g,
          outline([
            [0, -0.3],
            [3, -1.4],
            [8, -1.9],
            [11.8, -1.2],
            [12.4, 0],
            [10, 1.4],
            [5, 1.6],
            [1.4, 0.8],
          ]),
          "rgba(52,92,118,.9)",
          () => {
            const gr = g.createLinearGradient(0, -2, 6, 2);
            gr.addColorStop(0, "rgba(255,255,255,.9)");
            gr.addColorStop(0.5, "rgba(206,240,255,.62)");
            gr.addColorStop(1, "rgba(240,226,255,.75)");
            g.fillStyle = gr;
            g.fillRect(-1, -4, 16, 8);
            g.strokeStyle = "rgba(70,116,142,.42)";
            g.lineWidth = 0.24;
            g.beginPath();
            g.moveTo(0, 0);
            g.quadraticCurveTo(6, -1.1, 12, -0.4);
            g.moveTo(0, 0);
            g.quadraticCurveTo(6, 0.5, 10.6, 0.9);
            for (let k = 0; k < 4; k++) {
              g.moveTo(3.4 + k * 2.1, -1.7);
              g.lineTo(4.4 + k * 1.9, 0.4);
            }
            g.stroke();
            g.fillStyle = "rgba(42,44,70,.85)";
            ell(g, 10, -1.35, 1.1, 0.42, 0.12);
            g.fill();
          },
          PEN * 0.45,
        );
      }),
    );

  /** Hovering, facing +x (face -1 turns it). */
  function dragonfly(
    g: Ctx,
    t: number,
    x: number,
    y: number,
    face = 1,
    c = "#4fd0ff",
    who?: object,
  ) {
    const w = flierOf(who, `dragonfly:${c}`),
      { dt, vx } = flown(w, t, x, y),
      dash = hold(w, "dash", Math.min(1, Math.abs(vx) / 90), dt, 10),
      flutter = Math.sin(t * 40 + x * 0.05);
    g.save();
    g.translate(x, y);
    g.scale(face * SIZE, SIZE);
    g.rotate(-0.14 + dash * 0.3 + Math.sin(t * 2.2) * 0.04);
    const pair = (far: boolean) => {
      for (const [wx, turn] of far
        ? [
            [3.6, -1.18],
            [1.8, -1.86],
          ]
        : [
            [3.2, 1.2],
            [1.4, 1.98],
          ]) {
        g.save();
        g.translate(wx, far ? -1.2 : -0.6);
        // The two pairs beat in turn; the near one is seen shorter.
        const a = turn + flutter * (turn > 0 === turn < 1.5 ? 0.13 : -0.13);
        g.rotate(a);
        g.scale(far ? 0.92 : 0.8, 1.15);
        blit(g, wing(), 0, 0);
        g.restore();
      }
    };
    pair(true);
    blit(g, body(c), 0, 0);
    pair(false);
    g.restore();
  }
  return { dragonfly };
}
