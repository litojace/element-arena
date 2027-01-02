import { COAT, LIGHT, LINE, STRIPE, stripe, WHITE } from "./cat-coat";
import {
  outline,
  PEN,
  type AnimalKit,
  type Brushes,
  type Ctx,
  type Knot,
} from "./kit";
import { mirrored } from "./mirrored";

/**
 * The tabby's parts as they look from the front, from behind and from the
 * two corners between (cat.ts has them from the side). Each is drawn about
 * the joint it hangs on.
 */
export function makeCatTurned(K: AnimalKit, B: Brushes) {
  const { memo, lt, dk, rgba } = K;
  const { bake, ell, dot, fillLine, soft, within, fur, melt, shut } = B;

  /** A body: the coat lit from above, its fur lying as `lie` says, then
   *  its marks. */
  function coated(
    g: Ctx,
    half: [w: number, top: number, bottom: number],
    shape: (g: Ctx) => void,
    seed: number,
    lie: (x: number, y: number) => number,
    marks: () => void,
    white?: (x: number, y: number) => boolean,
  ) {
    const [w, top, bottom] = half;
    within(g, shape, LINE, () => {
      const gr = g.createLinearGradient(0, top, 0, bottom);
      gr.addColorStop(0, lt(COAT, 0.22));
      gr.addColorStop(0.5, COAT);
      gr.addColorStop(1, dk(COAT, 0.14));
      g.fillStyle = gr;
      g.fillRect(-w - 6, top - 6, w * 2 + 12, bottom - top + 12);
      marks();
      fur(g, {
        n: Math.round(w * (bottom - top) * 0.55),
        seed,
        box: [-w, top, w, bottom],
        lie,
        ink: (x, y, r) =>
          white?.(x, y)
            ? r < 0.35
              ? rgba("#c9a08a", 0.5)
              : "#ffffff"
            : r < 0.5
              ? rgba(STRIPE, 0.3)
              : rgba("#ffe6bd", 0.5),
        len: [1.5, 2.8],
      });
    });
  }
  /** Bands round a body, bowed down in the middle. */
  function bands(g: Ctx, rows: [y: number, w: number][], x = 0) {
    g.strokeStyle = rgba(STRIPE, 0.84);
    g.lineCap = "round";
    for (const [y, w] of rows)
      for (const s of [-1, 1]) {
        g.lineWidth = 1.3;
        g.beginPath();
        g.moveTo(x + s * w, y - 1.2);
        g.quadraticCurveTo(x + s * w * 0.6, y + 1, x + s * w * 0.22, y + 0.9);
        g.stroke();
      }
  }
  const down = (x: number) => Math.PI * 0.5 - x * 0.05;

  const chest = () =>
    memo("cat-chest", () =>
      bake(21, 24, 10.5, 11, (g) => {
        coated(
          g,
          [8, -9, 10],
          outline(
            mirrored([
              [0, -9],
              [4.8, -7.8],
              [7.4, -2.6],
              [7.4, 4],
              [5, 8.6, 0.8, 2],
              [0, 10.2],
            ]),
          ),
          201,
          down,
          () => {
            soft(g, 0, 2, 5.6, 12, WHITE, 1);
            soft(g, 0, 3, 4.4, 9, WHITE, 1);
            bands(g, [
              [-2, 7.6],
              [2, 7.8],
              [5.6, 7.4],
            ]);
            soft(g, 0, 1, 3.6, 11, WHITE, 1);
            soft(g, 0, 10, 6, 2.6, "#a8848c", 0.5);
            soft(g, 0, -6, 6, 3, "#9a5a3a", 0.3);
          },
          (x) => Math.abs(x) < 4,
        );
      }),
    );
  const behind = () =>
    memo("cat-behind", () =>
      bake(21, 20, 10.5, 10, (g) => {
        coated(
          g,
          [8, -8, 8],
          outline(
            mirrored([
              [0, -8],
              [5, -6.8],
              [8, -1.4],
              [7.6, 5],
              [4, 8],
              [0, 8.4],
            ]),
          ),
          205,
          (x) => -Math.PI * 0.5 + x * 0.08,
          () => {
            bands(g, [
              [-3.4, 7.6],
              [0.4, 8.2],
              [4, 8],
            ]);
            g.fillStyle = rgba(STRIPE, 0.7);
            ell(g, 0, -4, 1.1, 4.4);
            g.fill();
          },
        );
      }),
    );
  const seat = () =>
    memo("cat-seat", () =>
      bake(22, 23, 11, 11, (g) => {
        coated(
          g,
          [8.4, -9, 9],
          outline(
            mirrored([
              [0, -9.4],
              [4.8, -8.2],
              [8, -3],
              [8.6, 3.4],
              [6.4, 8],
              [2.6, 9],
              [0, 7.6],
            ]),
          ),
          211,
          down,
          () => {
            for (const s of [-1, 1]) {
              soft(g, s * 4, -1, 3.8, 6, LIGHT, 0.6);
              soft(g, s * 3.4, 8, 4, 3.6, WHITE, 0.9);
            }
            bands(g, [
              [-3.6, 7.6],
              [0, 8.6],
              [3.6, 8.6],
            ]);
            soft(g, 0, 4.6, 1.2, 5, "#a05a30", 0.5);
            g.fillStyle = rgba(STRIPE, 0.75);
            ell(g, 0, -6, 1.1, 3.6);
            g.fill();
          },
        );
      }),
    );
  const satBack = () =>
    memo("cat-sat-back", () =>
      bake(27, 35, 13.5, 24, (g) => {
        coated(
          g,
          [11, -21, 9],
          outline(
            mirrored([
              [0, -21.4],
              [4.6, -20],
              [6.8, -14],
              [8, -6],
              [10.8, 1.6],
              [10, 7.4],
              [4, 9.4],
              [0, 8.8],
            ]),
          ),
          215,
          down,
          () => {
            for (const s of [-1, 1]) soft(g, s * 5.6, 3, 4.6, 5, LIGHT, 0.6);
            bands(g, [
              [-15, 6.6],
              [-11, 7.2],
              [-7, 8],
              [-3, 9.2],
              [1, 10.6],
              [5, 10.8],
            ]);
            g.fillStyle = rgba(STRIPE, 0.75);
            ell(g, 0, -11, 1.2, 9.4);
            g.fill();
            soft(g, 0, 9.4, 9, 2.2, "#7c4456", 0.3);
          },
        );
      }),
    );
  const frontSide = () =>
    memo("cat-front-side", () =>
      bake(36, 27, 18, 14, (g) => {
        const shape = outline([
          [-15, -1.6],
          [-14, -8],
          [-8.4, -11],
          [-1, -10.2],
          [5, -9.4],
          [10.4, -7.4],
          [13.4, -2.4],
          [13.6, 4],
          [10.6, 9, 0.8, 2],
          [5, 9.6],
          [0, 6.6],
          [-7, 4],
          [-12, 4],
        ]);
        coated(
          g,
          [15, -11, 9],
          shape,
          221,
          (_x, y) => Math.PI - 0.2 - (y + 2) * 0.03,
          () => {
            soft(g, -5, 4, 9, 3, WHITE, 0.8);
            g.fillStyle = rgba(STRIPE, 0.86);
            for (let i = 0; i < 5; i++)
              stripe(g, -11 + i * 3.7, -12, -0.8 + i * 0.3, 9 + (i % 2), 1.2);
            soft(g, -4, -10.6, 10, 2.4, "#ffeec8", 0.75);
            soft(g, 9, 2, 5.4, 11, WHITE, 1);
            soft(g, 9, 2.6, 4.4, 9, WHITE, 1);
            soft(g, 7, 9.8, 6, 2.4, "#a8848c", 0.5);
          },
          (x, y) => Math.abs(x - 9) < 3.8 && y > -5,
        );
      }),
    );
  /** The neck from behind: the coat all round it, going into the back at
   *  (0, 0) and under the head at (0, 10). `melted` lies on the back,
   *  the other under it, where it passes the shoulder. */
  const scruff = (melted: boolean) =>
    memo(`cat-scruff:${melted}`, () =>
      bake(20, 19, 10, 5, (g) => {
        within(
          g,
          outline(
            mirrored([
              [0, -4],
              [6.8, -3],
              [5.8, 5],
              [5.4, 13],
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
            for (const s of [-1, 1]) soft(g, s * 5.8, 4, 3, 9, STRIPE, 0.3);
            soft(g, 0, 3, 3, 8, LIGHT, 0.45);
            fur(g, {
              n: 90,
              seed: 241,
              box: [-9, -4, 9, 12],
              lie: (x) => -Math.PI * 0.5 + x * 0.05,
              ink: (_x, _y, r) =>
                r < 0.5 ? rgba(STRIPE, 0.34) : rgba(LIGHT, 0.5),
            });
          },
        );
        if (melted) melt(g, 0, 4.4, 0, -1.6);
      }),
    );
  const backSide = () =>
    memo("cat-back-side", () =>
      bake(36, 27, 18, 14, (g) => {
        const shape = outline([
          [-14, 0],
          [-13.4, -6.4],
          [-8.6, -10],
          [-2, -10.4],
          [5, -11.6],
          [10.4, -11.8],
          [13.6, -7.8],
          [13.8, -0.6],
          [11.2, 5.6],
          [4, 6.4],
          [-2, 7.6],
          [-7.4, 8.8],
          [-12.2, 5.8],
        ]);
        coated(
          g,
          [14, -12, 9],
          shape,
          225,
          (_x, y) => Math.PI + 0.2 - (y + 2) * 0.03,
          () => {
            soft(g, 7.4, 2, 8, 3.4, WHITE, 0.7, -0.3);
            soft(g, -7, 1, 5.6, 6, LIGHT, 0.7);
            soft(g, 0.4, -2, 3, 7, STRIPE, 0.35, 0.1);
            g.fillStyle = rgba(STRIPE, 0.86);
            for (let i = 0; i < 6; i++)
              stripe(
                g,
                -10.6 + i * 4,
                -12 - i * 0.4,
                -1.4 + i * 0.3,
                9 + (i % 2) * 1.4,
                1.2,
              );
            soft(g, 1, -11, 12, 2.4, "#ffeec8", 0.75, -0.12);
          },
        );
      }),
    );

  /* -------------------------------------------------------------- heads */

  const FACE: Knot[] = mirrored([
    [0, -8.8],
    [4.8, -8.2],
    [9, -4.2],
    [10, 1],
    [8.8, 3.6, 1.2, 2],
    [5, 7.2],
    [0, 8.2],
  ]);
  const headBase = (g: Ctx, marks: () => void) =>
    within(g, outline(FACE), LINE, () => {
      const gr = g.createRadialGradient(0, -5, 1, 0, 0, 12);
      gr.addColorStop(0, lt(COAT, 0.32));
      gr.addColorStop(0.6, COAT);
      gr.addColorStop(1, dk(COAT, 0.12));
      g.fillStyle = gr;
      g.fillRect(-20, -20, 40, 40);
      marks();
    });
  const face = () =>
    memo("cat-face", () =>
      bake(25, 22, 12.5, 11, (g) => {
        headBase(g, () => {
          soft(g, 0, 6.2, 8, 5.2, WHITE, 1);
          soft(g, 0, 5.6, 6, 4, WHITE, 1);
          g.fillStyle = rgba(STRIPE, 0.88);
          stripe(g, -3.2, -9.6, 0.8, 4.8, 0.9);
          stripe(g, 0, -9.8, 0, 5.6, 0.9);
          stripe(g, 3.2, -9.6, -0.8, 4.8, 0.9);
          g.strokeStyle = rgba(STRIPE, 0.85);
          g.lineWidth = 1;
          g.beginPath();
          for (const s of [-1, 1]) {
            g.moveTo(s * 10.2, -1);
            g.quadraticCurveTo(s * 8.6, -0.7, s * 7.6, 0.1);
            g.moveTo(s * 10, 2);
            g.quadraticCurveTo(s * 8.6, 2.3, s * 7.8, 2.2);
          }
          g.stroke();
          soft(g, 0, 8.4, 8, 2.2, "#a8848c", 0.5);
          fur(g, {
            n: 130,
            seed: 231,
            box: [-10, -9, 10, 8],
            lie: (x, y) => Math.atan2(y - 1, x),
            ink: (_x, y, r) =>
              y + r * 2 > 4
                ? r < 0.35
                  ? rgba("#c9a08a", 0.5)
                  : "#ffffff"
                : r < 0.5
                  ? rgba(STRIPE, 0.3)
                  : rgba("#ffe6bd", 0.55),
            len: [1.4, 2.6],
          });
          for (const s of [-1, 1])
            soft(g, s * 6.8, 3.2, 2.4, 1.7, "#ff8f98", 0.6);
        });
      }),
    );
  const snout = () =>
    memo("cat-face-snout", () =>
      bake(32, 9, 16, 3, (g) => {
        for (const [c, w] of [
          [rgba(LINE, 0.35), 0.75],
          ["rgba(255,255,255,.95)", 0.45],
        ] as const) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          for (const s of [-1, 1])
            for (const [y, to] of [
              [0.8, -0.8],
              [1.7, 1.8],
              [2.5, 4.2],
            ]) {
              g.moveTo(s * 4.4, y);
              g.quadraticCurveTo(s * 9, y - 0.3, s * 14, to);
            }
          g.stroke();
        }
        g.strokeStyle = LINE;
        g.lineWidth = 0.65;
        g.beginPath();
        g.moveTo(-2.8, 1.5);
        g.quadraticCurveTo(-1.4, 3, 0, 1.3);
        g.quadraticCurveTo(1.4, 3, 2.8, 1.5);
        g.moveTo(0, 1.3);
        g.lineTo(0, 0.2);
        g.stroke();
        outline(
          mirrored([
            [0, -1.4],
            [1.5, -1.2],
            [1.4, -0.4],
            [0, 0.5],
          ]),
        )(g);
        fillLine(g, "#ff8f98", "#a8434f", 0.4);
      }),
    );
  const eyes = (open: boolean) =>
    memo(`cat-face-eyes:${open}`, () =>
      bake(16, 9, 8, 4.5, (g) => {
        for (const s of [-1, 1]) {
          const x = s * 4.3;
          if (!open) {
            shut(g, x, 0.4, 2, 0.85);
            continue;
          }
          ell(g, x, 0, 2.5, 2.9);
          const gr = g.createLinearGradient(0, -3, 0, 3);
          gr.addColorStop(0, "#1f5a3a");
          gr.addColorStop(0.5, "#58c46a");
          gr.addColorStop(1, "#c6f59a");
          fillLine(g, gr, "#1c1420", 0.8);
          g.fillStyle = "#160f1c";
          ell(g, x, 0, 1.25, 2.4);
          g.fill();
          g.fillStyle = "#fff";
          dot(g, x + 0.8, -1.1, 1);
          g.fill();
          dot(g, x - 0.9, 1.2, 0.45);
          g.fill();
        }
      }),
    );
  /** The crown's dark lines, running back over the neck. */
  function crownLines(g: Ctx, x: number) {
    g.fillStyle = rgba(STRIPE, 0.8);
    for (const s of [-1, 0, 1]) {
      ell(g, x + s * 2.9, -3.6 + Math.abs(s) * 0.6, 0.8, 4.4);
      g.fill();
    }
    bands(
      g,
      [
        [2.6, 9.6],
        [5.4, 8],
      ],
      x * 0.5,
    );
  }
  const napeFur = (g: Ctx, seed: number) =>
    fur(g, {
      n: 140,
      seed,
      box: [-10, -8, 10, 8],
      lie: (x) => Math.PI * 0.5 - x * 0.06,
      ink: (_x, _y, r) => (r < 0.5 ? rgba(STRIPE, 0.3) : rgba("#ffe6bd", 0.5)),
      len: [1.4, 2.6],
    });
  const nape = () =>
    memo("cat-nape", () =>
      bake(25, 22, 12.5, 11, (g) => {
        headBase(g, () => {
          crownLines(g, 0);
          soft(g, 0, 8, 8, 2.6, "#9a5a3a", 0.35);
          napeFur(g, 241);
        });
      }),
    );
  /** From the corner behind, a little of the muzzle past the cheek. */
  const napeSide = () =>
    memo("cat-nape-side", () =>
      bake(32, 22, 12.5, 11, (g) => {
        g.save();
        g.translate(-0.6, -3.4);
        g.strokeStyle = "rgba(255,255,255,.95)";
        g.lineWidth = 0.5;
        g.beginPath();
        for (const to of [1.4, 3.6, 5.6]) {
          g.moveTo(10, 3.4);
          g.quadraticCurveTo(13.6, 2.8, 17, to);
        }
        g.stroke();
        within(
          g,
          outline([
            [6, 0.4],
            [10.4, 0.6],
            [12.2, 2.4],
            [11, 5],
            [6, 6.4],
          ]),
          LINE,
          () => {
            g.fillStyle = WHITE;
            g.fillRect(0, -10, 30, 30);
          },
          PEN * 0.9,
        );
        outline([
          [11, 1],
          [12.5, 1.3],
          [12.3, 2.5],
          [11.2, 2.3],
        ])(g);
        fillLine(g, "#ff8f98", "#a8434f", 0.35);
        g.restore();
        headBase(g, () => {
          crownLines(g, -1.6);
          soft(g, 9.4, 4.4, 3.6, 3.8, WHITE, 1);
          soft(g, -1, 8, 8, 2.6, "#9a5a3a", 0.35);
          napeFur(g, 245);
        });
      }),
    );
  const earBack = () =>
    memo("cat-ear-back", () =>
      bake(12, 15, 6, 11.5, (g) => {
        within(
          g,
          outline([
            [-4.2, 1.4],
            [-3.2, -5],
            [-0.4, -9.2],
            [0.6, -9.2],
            [2.8, -5.6],
            [4.4, 1.4],
          ]),
          LINE,
          () => {
            g.fillStyle = COAT;
            g.fillRect(-10, -14, 20, 20);
            soft(g, -1.6, -4, 1.8, 4.6, LIGHT, 0.75);
            soft(g, 0.2, -8.6, 2.4, 3, STRIPE, 0.8);
            soft(g, 2.8, -2, 1.6, 4.6, STRIPE, 0.4);
          },
        );
      }),
    );
  const paw = (heel: boolean) =>
    memo(`cat-front-paw:${heel}`, () =>
      bake(8, 7, 4, 5, (g) => {
        within(
          g,
          outline(
            mirrored([
              [0, -3.2],
              [2, -2.8],
              [2.9, -0.7],
              [2.2, 1],
              [0, 1.2],
            ]),
          ),
          LINE,
          () => {
            g.fillStyle = WHITE;
            g.fillRect(-10, -10, 20, 20);
            soft(g, 0, 1.5, 4, 1.6, "#9a7a80", 0.5);
          },
        );
        if (heel) return;
        g.strokeStyle = rgba(LINE, 0.7);
        g.lineWidth = 0.45;
        g.beginPath();
        for (const s of [-1, 1]) {
          g.moveTo(s * 0.9, -0.7);
          g.lineTo(s * 0.9, 0.8);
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
export type CatTurned = ReturnType<typeof makeCatTurned>;
