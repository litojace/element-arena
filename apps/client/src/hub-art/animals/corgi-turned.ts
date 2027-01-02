import { CREAM, COAT, DEEP, LIGHT, LINE, WHITE } from "./corgi-coat";
import { outline, PEN, type AnimalKit, type Brushes, type Knot } from "./kit";
import { mirrored } from "./mirrored";

/**
 * The corgi's parts as they look from the front, from behind and from the
 * two corners between (corgi.ts has them from the side). Each is drawn
 * about the joint it hangs on.
 */
export function makeCorgiTurned(K: AnimalKit, B: Brushes) {
  const { memo, lt, dk, rgba } = K;
  const { bake, dot, fillLine, soft, within, fur, melt, eye, shut } = B;

  /* ------------------------------------------------------------- bodies */

  /** The chest from the front: a deep white bib between two shoulders, the
   *  middle of the shoulders at (0, 0). */
  const chest = () =>
    memo("corgi-chest", () =>
      bake(26, 27, 13, 12, (g) => {
        const shape = outline(
          mirrored([
            [0, -10],
            [6.4, -8.6],
            [10.2, -3],
            [10.4, 4, 0.9, 2],
            [7.4, 9.6, 1.2, 2],
            [0, 12.2],
          ]),
        );
        within(g, shape, LINE, () => {
          const gr = g.createLinearGradient(0, -10, 0, 12);
          gr.addColorStop(0, lt(COAT, 0.16));
          gr.addColorStop(0.6, COAT);
          gr.addColorStop(1, dk(COAT, 0.1));
          g.fillStyle = gr;
          g.fillRect(-20, -20, 40, 40);
          soft(g, 0, 2, 8.6, 14, WHITE, 1);
          soft(g, 0, 3, 7, 12, WHITE, 1);
          for (const s of [-1, 1]) {
            soft(g, s * 9.4, -3, 3.4, 6, LIGHT, 0.6);
            soft(g, s * 9.6, 6, 3, 5, DEEP, 0.35);
          }
          soft(g, 0, 12, 8, 3.4, "#a98a90", 0.5);
          soft(g, 0, -6, 8, 4, "#9a5a3a", 0.3);
          fur(g, {
            n: 150,
            seed: 61,
            box: [-10, -8, 10, 11],
            lie: (x) => Math.PI * 0.5 + x * -0.05,
            ink: (x, _y, r) =>
              Math.abs(x) + r * 3 < 7.4
                ? r < 0.42
                  ? rgba("#c9a58c", 0.5)
                  : "#ffffff"
                : r < 0.5
                  ? rgba(DEEP, 0.36)
                  : rgba(LIGHT, 0.5),
            len: [2, 3.8],
          });
        });
      }),
    );

  /** What is seen of the body behind the chest: the back and the flanks. */
  const behind = () =>
    memo("corgi-behind", () =>
      bake(26, 22, 13, 11, (g) => {
        within(
          g,
          outline(
            mirrored([
              [0, -9.6],
              [7, -8],
              [10.8, -1.6],
              [10, 6],
              [5, 9],
              [0, 9.4],
            ]),
          ),
          LINE,
          () => {
            const gr = g.createLinearGradient(0, -9, 0, 9);
            gr.addColorStop(0, lt(COAT, 0.12));
            gr.addColorStop(1, dk(COAT, 0.2));
            g.fillStyle = gr;
            g.fillRect(-20, -20, 40, 40);
            soft(g, 0, -9, 8, 3, LIGHT, 0.8);
            fur(g, {
              n: 90,
              seed: 65,
              box: [-10, -9, 10, 8],
              lie: (x) => -Math.PI * 0.5 + x * 0.08,
              ink: (_x, _y, r) =>
                r < 0.5 ? rgba(DEEP, 0.34) : rgba(LIGHT, 0.4),
            });
          },
        );
      }),
    );

  /** The fluffy seat from behind, the hips at (0, 0): two cream cheeks
   *  under an orange back. */
  const seat = () =>
    memo("corgi-seat", () =>
      bake(28, 26, 14, 13, (g) => {
        const shape = outline(
          mirrored([
            [0, -11],
            [6.4, -9.8],
            [11, -4],
            [11.6, 3.4, 1.1, 3],
            [8, 9.6, 1, 2],
            [3, 10.4, 0.6, 2],
            [0, 8.4],
          ]),
        );
        within(g, shape, LINE, () => {
          const gr = g.createLinearGradient(0, -11, 0, 10);
          gr.addColorStop(0, lt(COAT, 0.24));
          gr.addColorStop(0.5, COAT);
          gr.addColorStop(1, lt(COAT, 0.1));
          g.fillStyle = gr;
          g.fillRect(-20, -20, 40, 40);
          for (const s of [-1, 1]) {
            soft(g, s * 5, 5, 6.2, 9, CREAM, 1);
            soft(g, s * 5, 6.4, 5, 7, WHITE, 0.95);
            soft(g, s * 10.6, 2, 3, 8, DEEP, 0.3);
          }
          // The parting between them, and light along the back.
          soft(g, 0, 5, 1.5, 6.4, "#a8693f", 0.55);
          soft(g, 0, -10, 8, 3.2, LIGHT, 0.9);
          soft(g, 0, 10.6, 9, 2.4, "#a98a90", 0.45);
          fur(g, {
            n: 210,
            seed: 71,
            box: [-11, -10, 11, 10],
            lie: (x, y) => Math.PI * 0.5 - x * (y > 0 ? 0.03 : 0.07),
            ink: (x, y, r) =>
              y + r * 4 > 1 && Math.abs(x) < 10
                ? r < 0.45
                  ? rgba("#c9a07a", 0.5)
                  : "#ffffff"
                : r < 0.5
                  ? rgba(DEEP, 0.36)
                  : rgba(LIGHT, 0.55),
            len: [2, 3.8],
          });
        });
      }),
    );

  /** Sitting with its back to us, one pear of fur: the shoulders, and the
   *  seat spread on the ground. The hips are at (0, 0). */
  const satBack = () =>
    memo("corgi-sat-back", () =>
      bake(32, 38, 16, 25, (g) => {
        const shape = outline(
          mirrored([
            [0, -22.6],
            [6, -21],
            [8.8, -14],
            [11, -5],
            [13.6, 3, 1, 3],
            [11, 9.4, 1, 2],
            [4, 11, 0.6, 2],
            [0, 9.6],
          ]),
        );
        within(g, shape, LINE, () => {
          const gr = g.createLinearGradient(0, -22, 0, 11);
          gr.addColorStop(0, lt(COAT, 0.16));
          gr.addColorStop(0.5, COAT);
          gr.addColorStop(1, lt(COAT, 0.1));
          g.fillStyle = gr;
          g.fillRect(-20, -30, 40, 50);
          for (const s of [-1, 1]) {
            soft(g, s * 6, 7, 6.6, 7, CREAM, 1);
            soft(g, s * 6, 8, 5.4, 5.6, WHITE, 0.95);
            soft(g, s * 10.6, -5, 3, 10, DEEP, 0.32);
          }
          soft(g, 0, 7, 1.5, 5, "#a8693f", 0.5);
          soft(g, 0, -14, 3, 11, LIGHT, 0.55);
          soft(g, 0, 11, 11, 2.4, "#a98a90", 0.45);
          fur(g, {
            n: 290,
            seed: 75,
            box: [-13, -21, 13, 10],
            lie: (x) => Math.PI * 0.5 - x * 0.04,
            ink: (x, y, r) =>
              y + r * 4 > 4 && Math.abs(x) < 12
                ? r < 0.45
                  ? rgba("#c9a07a", 0.5)
                  : "#ffffff"
                : r < 0.5
                  ? rgba(DEEP, 0.36)
                  : rgba(LIGHT, 0.5),
            len: [2, 3.8],
          });
        });
      }),
    );

  /** The neck from behind: the coat all round it, going into the back at
   *  (0, 0) and under the head at (0, 10). `melted` lies on the back,
   *  the other under it, where it passes the shoulder. */
  const scruff = (melted: boolean) =>
    memo(`corgi-scruff:${melted}`, () =>
      bake(24, 20, 12, 5, (g) => {
        within(
          g,
          outline(
            mirrored([
              [0, -4],
              [8.6, -3],
              [7.4, 5],
              [7, 13],
              [0, 13.6],
            ]),
          ),
          LINE,
          () => {
            const gr = g.createLinearGradient(0, 12, 0, -4);
            gr.addColorStop(0, dk(COAT, 0.1));
            gr.addColorStop(0.5, COAT);
            gr.addColorStop(1, lt(COAT, 0.1));
            g.fillStyle = gr;
            g.fillRect(-20, -12, 40, 40);
            for (const s of [-1, 1]) soft(g, s * 7.4, 4, 3, 9, DEEP, 0.3);
            soft(g, 0, 3, 3, 8, LIGHT, 0.45);
            fur(g, {
              n: 90,
              seed: 141,
              box: [-9, -4, 9, 12],
              lie: (x) => -Math.PI * 0.5 + x * 0.05,
              ink: (_x, _y, r) =>
                r < 0.5 ? rgba(DEEP, 0.34) : rgba(LIGHT, 0.5),
            });
          },
        );
        if (melted) melt(g, 0, 4.4, 0, -1.6);
      }),
    );

  /** Coat, light and fur over a body seen from a corner. */
  const coated = (
    g: CanvasRenderingContext2D,
    shape: (g: CanvasRenderingContext2D) => void,
    seed: number,
    lie: number,
    marks: () => void,
  ) =>
    within(g, shape, LINE, () => {
      const gr = g.createLinearGradient(0, -14, 0, 12);
      gr.addColorStop(0, lt(COAT, 0.22));
      gr.addColorStop(0.5, COAT);
      gr.addColorStop(1, dk(COAT, 0.14));
      g.fillStyle = gr;
      g.fillRect(-30, -30, 70, 60);
      fur(g, {
        n: 230,
        seed,
        box: [-20, -14, 20, 10],
        lie: (_x, y) => lie - (y + 4) * 0.03,
        ink: (_x, y, r) =>
          r < 0.5
            ? rgba(DEEP, 0.34)
            : rgba(y < -6 ? "#fff0cc" : LIGHT, y < -6 ? 0.6 : 0.4),
      });
      marks();
    });

  /** From the front corner: the bib turned to us, the barrel going away
   *  behind it. The middle of the body is at (0, 0). */
  const frontSide = () =>
    memo("corgi-front-side", () =>
      bake(44, 32, 22, 17, (g) => {
        const shape = outline([
          [-19, -2],
          [-17.6, -10.4],
          [-11, -14],
          [-2, -13],
          [6, -11.4],
          [13.4, -9],
          [17.6, -3],
          [18, 4.6, 1.1, 3],
          [14, 11, 1.3, 3],
          [6.4, 12],
          [0, 8.4],
          [-8, 5.4, 0.9, 3],
          [-15, 5, 1, 2],
        ]);
        coated(g, shape, 81, Math.PI - 0.2, () => {
          soft(g, -7, 4, 11, 4.4, DEEP, 0.4);
          soft(g, -19, -1, 5, 8, CREAM, 0.9);
          soft(g, -5, -13.6, 13, 3.6, LIGHT, 0.85);
          soft(g, -1.6, 0, 4.6, 9, DEEP, 0.32, 0.1);
          soft(g, 12, 2, 8.2, 14, WHITE, 1);
          soft(g, 12, 3, 6.8, 12, WHITE, 1);
          soft(g, 17.6, 4, 2.4, 7, "#b99a9c", 0.35);
          soft(g, 9, 12, 9, 3, "#a98a90", 0.5);
          fur(g, {
            n: 80,
            seed: 83,
            box: [6, -6, 18, 11],
            lie: (x) => Math.PI * 0.52 - (x - 12) * 0.05,
            ink: (_x, _y, r) => (r < 0.4 ? rgba("#c9a58c", 0.5) : "#ffffff"),
            len: [2, 3.8],
          });
        });
      }),
    );

  /** From the corner behind: the seat turned to us, the back going away. */
  const backSide = () =>
    memo("corgi-back-side", () =>
      bake(44, 32, 22, 17, (g) => {
        const shape = outline([
          [-18, 0],
          [-17, -8],
          [-11, -12.4],
          [-3, -13],
          [6, -14.6],
          [13, -15],
          [17.6, -10],
          [18, -1],
          [14.6, 7.4],
          [5, 8.4, 0.8, 2],
          [-2, 9.4, 1, 2],
          [-9, 11, 1, 3],
          [-15.6, 7.4, 1.1, 3],
        ]);
        coated(g, shape, 91, Math.PI + 0.25, () => {
          soft(g, 10, 2, 10, 5, DEEP, 0.42, -0.3);
          soft(g, 2, -14, 15, 3.6, LIGHT, 0.85, -0.12);
          soft(g, 1.4, -2, 4, 9, DEEP, 0.34, 0.1);
          soft(g, -10.4, 4, 8, 9, CREAM, 1);
          soft(g, -11, 5.6, 6.4, 7, WHITE, 0.95);
          soft(g, -13.4, 4.6, 1.4, 6.4, "#a8693f", 0.5, 0.15);
          soft(g, -8, 11.6, 9, 2.4, "#a98a90", 0.45);
          fur(g, {
            n: 90,
            seed: 93,
            box: [-18, -4, -3, 10],
            lie: () => Math.PI * 0.54,
            ink: (_x, y, r) =>
              y + r * 5 < 0
                ? null
                : r < 0.45
                  ? rgba("#c9a07a", 0.5)
                  : "#ffffff",
            len: [2, 3.6],
          });
        });
      }),
    );

  /* -------------------------------------------------------------- heads */

  const FACE: Knot[] = mirrored([
    [0, -10.4],
    [5.6, -9.6],
    [10.4, -5],
    [11.8, 1, 1.5, 3],
    [8.6, 7.4, 1.2, 2],
    [3.4, 10],
    [0, 10.4],
  ]);
  /** The face from the front: the blaze, two cheeks, brows; no ears, eyes
   *  or muzzle. */
  const face = () =>
    memo("corgi-face", () =>
      bake(30, 26, 15, 13, (g) => {
        within(g, outline(FACE), LINE, () => {
          const gr = g.createRadialGradient(0, -6, 1, 0, 0, 14);
          gr.addColorStop(0, lt(COAT, 0.3));
          gr.addColorStop(0.55, COAT);
          gr.addColorStop(1, dk(COAT, 0.12));
          g.fillStyle = gr;
          g.fillRect(-20, -20, 40, 40);
          for (const s of [-1, 1]) {
            soft(g, s * 5.6, 7.6, 7.4, 6, WHITE, 1);
            soft(g, s * 5, 8, 6, 5, WHITE, 1);
            soft(g, s * 10, 1, 3, 6, DEEP, 0.28);
          }
          g.fillStyle = WHITE;
          outline(
            mirrored([
              [0, -11.6],
              [1.5, -10],
              [1.6, -4],
              [4.6, 2.6],
              [5, 7],
              [0, 9],
            ]),
          )(g);
          g.fill();
          soft(g, -5, -8.6, 4.6, 2.2, "#fff0cc", 0.7, -0.3);
          soft(g, 5, -8.6, 4.6, 2.2, "#fff0cc", 0.5, 0.3);
          soft(g, 0, 11, 9, 2.4, "#a98a90", 0.5);
          fur(g, {
            n: 170,
            seed: 101,
            box: [-11, -10, 11, 9],
            lie: (x, y) => Math.atan2(y + 2, x),
            ink: (x, y, r) =>
              Math.abs(x) < 2.6 - r
                ? null
                : y + r * 2 > 5
                  ? r < 0.4
                    ? rgba("#c9a58c", 0.6)
                    : "#ffffff"
                  : Math.abs(x) < 4.4
                    ? null
                    : r < 0.5
                      ? rgba(DEEP, 0.34)
                      : rgba(LIGHT, 0.5),
            len: [1.6, 3],
          });
          for (const s of [-1, 1]) {
            soft(g, s * 4.6, -5.9, 1.9, 1.1, "#ffeccb", 0.9, s * 0.3);
            soft(g, s * 7.6, 4.4, 2.8, 1.8, "#ff8f8f", 0.6);
          }
        });
      }),
    );
  /** The muzzle from the front, a soft W under a shiny nose. */
  const snout = () =>
    memo("corgi-snout", () =>
      bake(16, 13, 8, 6, (g) => {
        within(
          g,
          outline(
            mirrored([
              [0, -3.8],
              [3.6, -3],
              [6, 0.6],
              [4.4, 4],
              [1.6, 4],
              [0, 3.4],
            ]),
          ),
          rgba(LINE, 0.6),
          () => {
            g.fillStyle = WHITE;
            g.fillRect(-12, -12, 30, 30);
            soft(g, 0, 4.6, 7, 2.6, "#b99a9c", 0.55);
          },
          PEN * 0.75,
        );
        g.fillStyle = rgba(LINE, 0.55);
        for (const s of [-1, 1])
          for (const [x, y] of [
            [3, 0.8],
            [4.2, 1.6],
            [3, 2.2],
          ]) {
            dot(g, s * x, y, 0.3);
            g.fill();
          }
        g.strokeStyle = LINE;
        g.lineWidth = 0.65;
        g.beginPath();
        g.moveTo(-3.8, 2);
        g.quadraticCurveTo(-1.8, 3.9, 0, 1.9);
        g.quadraticCurveTo(1.8, 3.9, 3.8, 2);
        g.moveTo(0, 1.9);
        g.lineTo(0, 0.2);
        g.stroke();
        outline(
          mirrored([
            [0, -3.7],
            [2, -3.5],
            [2.7, -2],
            [1.3, -0.2],
            [0, 0.5],
          ]),
        )(g);
        fillLine(g, "#251c26", "#130e16", 0.4);
        soft(g, -0.5, -2.7, 1.5, 0.7, "#ffffff", 0.95);
      }),
    );
  const eyes = (open: boolean) =>
    memo(`corgi-face-eyes:${open}`, () =>
      bake(20, 10, 10, 5, (g) => {
        for (const s of [-1, 1])
          if (open) eye(g, s * 5.2, 0, 2.6, 3.3, "#8a4a1c");
          else shut(g, s * 5.2, 0.5, 2.1, 0.9);
      }),
    );

  /** The back of the head: a round crown over a pale ruff. */
  const nape = () =>
    memo("corgi-nape", () =>
      bake(30, 26, 15, 13, (g) => {
        within(g, outline(FACE), LINE, () => {
          const gr = g.createRadialGradient(0, -6, 1, 0, 0, 14);
          gr.addColorStop(0, lt(COAT, 0.26));
          gr.addColorStop(0.55, COAT);
          gr.addColorStop(1, dk(COAT, 0.14));
          g.fillStyle = gr;
          g.fillRect(-20, -20, 40, 40);
          soft(g, 0, -9, 7, 2.6, "#fff0cc", 0.7);
          for (const s of [-1, 1]) soft(g, s * 11, 4, 3.4, 5, WHITE, 0.9);
          soft(g, 0, 7, 8, 5, DEEP, 0.3);
          fur(g, {
            n: 210,
            seed: 111,
            box: [-11, -10, 11, 10],
            lie: (x) => Math.PI * 0.5 - x * 0.06,
            ink: (_x, y, r) =>
              r < 0.5
                ? rgba(DEEP, 0.36)
                : rgba(y < -4 ? "#fff0cc" : LIGHT, 0.5),
            len: [1.8, 3.2],
          });
        });
      }),
    );
  /** The head from the corner behind: the crown, one cheek and, past it,
   *  the end of the muzzle. Looks to the right. */
  const napeSide = () =>
    memo("corgi-nape-side", () =>
      bake(32, 26, 14, 13, (g) => {
        // The muzzle comes out from behind the cheek, high up: it is further
        // off than the crown.
        g.save();
        g.translate(-1, -4);
        within(
          g,
          outline([
            [7, 0],
            [12, -0.6],
            [15.4, 1.4],
            [15.2, 4.4],
            [11, 6.4],
            [6, 6.4],
          ]),
          LINE,
          () => {
            g.fillStyle = WHITE;
            g.fillRect(0, -10, 30, 30);
            soft(g, 11, 6.4, 6, 2.4, "#b99a9c", 0.6);
          },
          PEN * 0.9,
        );
        outline([
          [13.8, 0],
          [15.8, 0.2],
          [16.4, 1.8],
          [15, 2.8],
          [13.8, 1.8],
        ])(g);
        fillLine(g, "#251c26", "#130e16", 0.4);
        g.restore();
        const shape = outline([
          [-10.8, 1],
          [-9.6, -6],
          [-4, -10.4],
          [3.4, -10.4],
          [8.8, -6.4],
          [10.6, -0.6],
          [10.2, 4.4, 1.3, 2],
          [6, 9, 1.2, 2],
          [-1, 10.2],
          [-7.4, 8, 1.2, 2],
        ]);
        within(g, shape, LINE, () => {
          const gr = g.createRadialGradient(-1, -6, 1, 0, 0, 14);
          gr.addColorStop(0, lt(COAT, 0.28));
          gr.addColorStop(0.55, COAT);
          gr.addColorStop(1, dk(COAT, 0.14));
          g.fillStyle = gr;
          g.fillRect(-20, -20, 40, 40);
          soft(g, -1, -9.2, 7, 2.6, "#fff0cc", 0.7);
          soft(g, 9, 5.4, 5.4, 5, WHITE, 1);
          soft(g, 8, 3.4, 2.4, 1.6, "#ff8f8f", 0.45);
          soft(g, -2, 7.4, 7, 4.6, DEEP, 0.3);
          fur(g, {
            n: 190,
            seed: 121,
            box: [-11, -10, 10, 9],
            lie: (x, y) => Math.PI * 0.55 + (x < 0 ? 0.2 : -0.5) - y * 0.01,
            ink: (x, y, r) =>
              x + y * 0.6 + r * 3 > 10
                ? "#ffffff"
                : r < 0.5
                  ? rgba(DEEP, 0.36)
                  : rgba(y < -4 ? "#fff0cc" : LIGHT, 0.5),
            len: [1.8, 3.2],
          });
        });
      }),
    );
  /** An ear from behind: no hollow, a ridge down its middle. */
  const earBack = () =>
    memo("corgi-ear-back", () =>
      bake(14, 23, 7, 18.5, (g) => {
        within(
          g,
          outline([
            [-4.8, 1.4],
            [-4.8, -7],
            [-1.8, -15],
            [0.2, -16.4],
            [2.4, -13.8],
            [4.8, -6],
            [4.8, 1.4],
          ]),
          LINE,
          () => {
            g.fillStyle = COAT;
            g.fillRect(-10, -20, 20, 30);
            soft(g, -2.4, -9, 2.6, 8, LIGHT, 0.75);
            soft(g, 3.4, -5, 2.4, 9, DEEP, 0.45);
            soft(g, 0.2, -16, 3, 4, DEEP, 0.5);
            fur(g, {
              n: 44,
              seed: 131,
              box: [-4, -13, 4, 1],
              lie: () => -Math.PI * 0.5,
              ink: (_x, _y, r) =>
                r < 0.5 ? rgba(DEEP, 0.4) : rgba(LIGHT, 0.55),
            });
          },
        );
      }),
    );
  /** A paw toward us, or from behind, its heel. */
  const paw = (heel: boolean) =>
    memo(`corgi-front-paw:${heel}`, () =>
      bake(9, 7.6, 4.5, 5.4, (g) => {
        within(
          g,
          outline(
            mirrored([
              [0, -3.6],
              [2.4, -3.2],
              [3.5, -0.8],
              [2.6, 1.1],
              [0, 1.4],
            ]),
          ),
          LINE,
          () => {
            g.fillStyle = WHITE;
            g.fillRect(-10, -10, 20, 20);
            soft(g, 0, 1.6, 5, 1.8, "#9a7a80", 0.55);
          },
        );
        if (heel) return;
        g.strokeStyle = rgba(LINE, 0.7);
        g.lineWidth = 0.5;
        g.beginPath();
        for (const s of [-1, 1]) {
          g.moveTo(s * 1.1, -0.9);
          g.quadraticCurveTo(s * 0.9, 0.2, s * 1.1, 1);
        }
        g.stroke();
      }),
    );

  return {
    scruff,
    chest,
    behind,
    seat,
    satBack,
    frontSide,
    backSide,
    face,
    snout,
    eyes,
    nape,
    napeSide,
    earBack,
    paw,
  };
}
export type CorgiTurned = ReturnType<typeof makeCorgiTurned>;
