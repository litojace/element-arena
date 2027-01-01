import { flown, hold, swell, walkers } from "./gait";
import { outline, PEN, type AnimalKit, type Brushes, type Ctx } from "./kit";

/**
 * The butterflies over the flower beds, seen a little from above with their
 * wings open. Each color is its own kind, with its own markings: a yellow
 * swallowtail, a monarch, a sky-blue one, a white with grey tips, a pink
 * and a lilac. They beat their wings a few times, glide on them, and lean
 * the way they fly.
 */
interface Kind {
  wing: string;
  /** Close to the body, and out at the edge. */
  root: string;
  edge: string;
  spot: string;
  eye: string;
  /** How wide the dark edge is, how dark the veins, tails or none. */
  hem: number;
  vein: number;
  tails?: true;
}
/** By the color the Plaza asks for. */
const KINDS: Record<string, Kind> = {
  "#ffd65b": {
    wing: "#ffd84a",
    root: "#fff2b0",
    edge: "#6e5560",
    spot: "#ffe88a",
    eye: "#4aa4ff",
    hem: 1.15,
    vein: 0.55,
    tails: true,
  },
  "#ff9b6a": {
    wing: "#ff9444",
    root: "#ffc070",
    edge: "#74443c",
    spot: "#ffffff",
    eye: "#ffd98a",
    hem: 1.15,
    vein: 0.6,
  },
  "#bfe3ff": {
    wing: "#8fd0ff",
    root: "#e6f8ff",
    edge: "#4a80c8",
    spot: "#ffffff",
    eye: "#fff0a8",
    hem: 1.05,
    vein: 0.45,
  },
  "#ffffff": {
    wing: "#ffffff",
    root: "#fff8d8",
    edge: "#8a8c9e",
    spot: "#ffffff",
    eye: "#ffd65b",
    hem: 0.95,
    vein: 0.4,
  },
  "#ffb3d1": {
    wing: "#ffa6cb",
    root: "#ffe3ef",
    edge: "#c9578f",
    spot: "#fff0f6",
    eye: "#ffe08a",
    hem: 1,
    vein: 0.5,
  },
  "#c9a3ff": {
    wing: "#c59cff",
    root: "#efe2ff",
    edge: "#8058c4",
    spot: "#f6efff",
    eye: "#ff9ed0",
    hem: 1.05,
    vein: 0.5,
  },
};

export function makeButterfly(K: AnimalKit, B: Brushes) {
  const { memo, blit, shadow, dk, rgba } = K;
  const { bake, ell, dot, soft, within } = B;
  const flierOf = walkers();
  const kindOf = (c: string) => KINDS[c.toLowerCase()] ?? KINDS["#ffb3d1"];

  /** The wings of one side, open, the body at x = 0. */
  const wings = (c: string) =>
    memo(`bfly-wing3:${c}`, () =>
      bake(15, 20, 1, 9.4, (g) => {
        const C = kindOf(c),
          line = dk(C.edge, 0.25);
        const hind = outline([
          [0, 0],
          [4, -0.6],
          [8, 1.4],
          [8.6, 4.2],
          [6.8, 6.6],
          [4.6, 7.4],
          [2.2, 6],
          [0.6, 3],
        ]);
        const fore = outline([
          [0, -0.4],
          [2, -4.4],
          [6.4, -7.8],
          [11, -8.4],
          [11.8, -6],
          [10.2, -2.4],
          [6.4, -0.2],
          [2.4, 0.4],
        ]);
        if (C.tails) {
          g.strokeStyle = line;
          g.lineCap = "round";
          for (const [color, w] of [
            [line, 1.5],
            [C.edge, 0.9],
          ] as const) {
            g.strokeStyle = color;
            g.lineWidth = w;
            g.beginPath();
            g.moveTo(5.4, 6.6);
            g.quadraticCurveTo(6.8, 8, 6.2, 9.6);
            g.stroke();
          }
        }
        for (const [shape, ends, spots] of [
          [
            hind,
            [
              [7.8, 2],
              [7.6, 4.8],
              [5.4, 6.8],
              [2.8, 5.8],
            ],
            [
              [7.8, 3],
              [7.2, 5.1],
              [5.6, 6.5],
              [3.6, 6.3],
            ],
          ],
          [
            fore,
            [
              [6.6, -7.4],
              [10.6, -7.4],
              [10.6, -4.6],
              [8.6, -1.8],
              [5.4, -0.4],
            ],
            [
              [8.4, -7.7],
              [10.7, -7],
              [10.7, -5.2],
              [9.7, -3.2],
              [8, -1.5],
            ],
          ],
        ] as const)
          within(
            g,
            shape,
            line,
            () => {
              const gr = g.createRadialGradient(0, 0, 0.5, 0, 0, 12);
              gr.addColorStop(0, C.root);
              gr.addColorStop(0.55, C.wing);
              gr.addColorStop(1, dk(C.wing, 0.08));
              g.fillStyle = gr;
              g.fillRect(-2, -12, 20, 26);
              // The dark hem, soft on its inner side.
              for (const [w, a] of [
                [C.hem * 2.6, 0.3],
                [C.hem * 1.8, 1],
              ]) {
                shape(g);
                g.strokeStyle = rgba(C.edge, a);
                g.lineWidth = w;
                g.stroke();
              }
              // Which never reaches the body: the root stays bright.
              soft(g, 0.6, -0.4, 4, 3.4, C.root, 0.95);
              g.strokeStyle = rgba(C.edge, C.vein);
              g.lineWidth = 0.38;
              g.beginPath();
              for (const [x, y] of ends) {
                g.moveTo(0.6, 0);
                g.quadraticCurveTo(x * 0.5, y * 0.32, x, y);
              }
              g.stroke();
              g.fillStyle = C.spot;
              spots.forEach(([x, y], i) => {
                dot(g, x, y, 0.42 - (i % 2) * 0.08);
                g.fill();
              });
              soft(g, 4.6, -4.6, 3.6, 1.6, "#ffffff", 0.5, -0.8);
            },
            PEN * 0.75,
          );
        // The eye on the hind wing.
        for (const [r, color] of [
          [1.35, C.edge],
          [0.95, C.eye],
          [0.42, line],
        ] as const) {
          g.fillStyle = color;
          dot(g, 4.6, 3.5, r);
          g.fill();
        }
        g.fillStyle = "#ffffff";
        dot(g, 4.9, 3.2, 0.24);
        g.fill();
      }),
    );
  /** The furry body, its two feelers and bright eyes. */
  const body = () =>
    memo("bfly-body3", () =>
      bake(10, 18, 5, 9.4, (g) => {
        g.strokeStyle = "#3a2c3a";
        g.lineWidth = 0.45;
        g.fillStyle = "#3a2c3a";
        for (const s of [-1, 1]) {
          g.beginPath();
          g.moveTo(s * 0.4, -4);
          g.quadraticCurveTo(s * 1.1, -6.6, s * 2.8, -7.8);
          g.stroke();
          dot(g, s * 2.9, -7.9, 0.62);
          g.fill();
        }
        within(
          g,
          outline([
            [0, -4.6],
            [1.1, -3.6],
            [1.3, -1.6],
            [0.9, 0.6],
            [0.9, 3],
            [0, 5.8],
            [-0.9, 3],
            [-0.9, 0.6],
            [-1.3, -1.6],
            [-1.1, -3.6],
          ]),
          "#2a1e2c",
          () => {
            g.fillStyle = "#7d6476";
            g.fillRect(-4, -8, 8, 16);
            soft(g, -0.3, -1.6, 1.2, 1.6, "#cbb2bd", 0.9);
            g.strokeStyle = "rgba(255,240,230,.55)";
            g.lineWidth = 0.35;
            g.beginPath();
            for (const y of [1.2, 2.4, 3.6, 4.6]) {
              g.moveTo(-1, y);
              g.quadraticCurveTo(0, y + 0.4, 1, y);
            }
            g.stroke();
          },
          PEN * 0.6,
        );
        for (const s of [-1, 1]) {
          g.fillStyle = "#1c1420";
          ell(g, s * 0.75, -3.9, 0.55, 0.65);
          g.fill();
          g.fillStyle = "#ffffff";
          dot(g, s * 0.75 + 0.12, -4.1, 0.2);
          g.fill();
        }
      }),
    );

  function butterfly(
    g: Ctx,
    t: number,
    x: number,
    y: number,
    c = "#ffb3d1",
    s = 1,
    who?: object,
  ) {
    const w = flierOf(who, `butterfly:${c}`),
      { dt, vx } = flown(w, t, x, y),
      lean = hold(w, "lean", Math.max(-0.6, Math.min(0.6, vx / 50)), dt, 5),
      // A few beats, then a short glide on open wings.
      glide = swell(t % 5.2, 3.6, 1.5, 0.3),
      beat = 0.5 + 0.5 * Math.sin(t * 9 + 0.6 * Math.sin(t * 9)),
      open = 0.2 + 0.8 * (beat + (0.94 - beat) * glide);
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    shadow(g, 0, 18, 5, 1.6, 0.18);
    // The wings going down lift it.
    g.translate(0, (1 - open) * 1.6);
    g.rotate(lean);
    const side = wings(c);
    for (const sd of [-1, 1]) {
      g.save();
      g.rotate(sd * (1 - open) * -0.22);
      g.scale(sd * open, 1);
      blit(g, side, 0, 0);
      g.restore();
    }
    blit(g, body(), 0, 0);
    g.restore();
  }

  function warm() {
    body();
    Object.keys(KINDS).forEach(wings);
  }
  return { butterfly, warm };
}
