import {
  doing,
  faceAs,
  hold,
  swell,
  turned,
  walkers,
  walkOn,
  type Foot,
  type GaitSpec,
  type Walker,
} from "./gait";
import { joint, reachTo, traceLimb, type Pt } from "./limb";
import {
  outline,
  PEN,
  type AnimalKit,
  type Brushes,
  type Ctx,
  type Knot,
} from "./kit";
import { COAT, LIGHT, LINE, STRIPE, stripe, WHITE } from "./cat-coat";
import { CAT_POSES, isCatPose } from "./cat-poses";
import { makeCatTurned } from "./cat-turned";
import { CAT_FEET, CAT_SAT, makeCatViews } from "./cat-views";
import { gaitsAt, makeGroundShadow, type Heading } from "./heading";
import { easeStance, footAt, standing, type Stance } from "./stance";
import { canvasDisplay } from "../../canvas-fonts";
import { riseThenThin } from "../../animation/fade-curves";

/**
 * The ginger tabby on the bench: curled up asleep with its chin on its
 * paws, or awake with its head up, blinking slowly, an ear and the tip of
 * its tail never quite still. Woken, it yawns first. It can walk too, on
 * the same joints as the corgi (limb.ts, gait.ts).
 */
const HIP: Pt = [-10.5, -15],
  SPINE = 20;
const GAIT: GaitSpec = {
  home: [
    [-9.4, -2],
    [11, -2],
    [-12.6, 0],
    [8, 0],
  ],
  // A cat's walk: hind, then front, on one side and then on the other.
  beat: [0.5, 0.25, 0, 0.75],
  stride: 25,
  swing: 0.36,
  lift: 2.4,
};

/** The same cat's feet where the other headings show them. */
const TURNED = gaitsAt(GAIT, CAT_FEET, CAT_SAT);

export interface CatLook {
  /** The way it faces; `face` mirrors every one but front and back. */
  heading?: Heading;
  /** Its head tipped to a side (radians). */
  tip?: number;
  /** 0 to 1: a slow blink, at somebody it trusts. */
  slow?: number;
  /** Reduce motion: its stances without the fidgeting. */
  calm?: boolean;
  /** Filled as it is drawn: where its open eyes are, for their shine at
   *  night (`catShine`). */
  eyes?: EyesSeen;
}
/** Eyes as last drawn: the canvas's transform there, where each is, and how
 *  far they are open (0: none to see). */
export interface EyesSeen {
  at: DOMMatrix | null;
  xs: readonly number[];
  y: number;
  open: number;
}

export function makeCat(K: AnimalKit, B: Brushes) {
  const { memo, blit, lt, dk, rgba } = K;
  const { bake, ell, dot, soft, within, fur, melt, shut, fillLine } = B;
  const walkerOf = walkers(),
    ground = makeGroundShadow(K, B, 20, 5);
  /** Who wants to know where the eyes of the cat being drawn are. */
  let eyesSeen: EyesSeen | undefined;

  /* ------------------------------------------------- the loaf on the bench */

  /** The curled body: the round of the back, the haunch and the chest. */
  const loaf = () =>
    memo("cat-loaf3", () =>
      bake(38, 23, 21, 20, (g) => {
        const shape = outline([
          [-18.4, -4],
          [-17.4, -11],
          [-11, -16.8],
          [-2, -18],
          [7, -15.4],
          [12.6, -10],
          [14.6, -4, 1, 2],
          [12, 0.2],
          [0, 0.8],
          [-13, 0.6],
        ]);
        within(g, shape, LINE, () => {
          const gr = g.createLinearGradient(-4, -18, 0, 1);
          gr.addColorStop(0, lt(COAT, 0.22));
          gr.addColorStop(0.5, COAT);
          gr.addColorStop(1, dk(COAT, 0.16));
          g.fillStyle = gr;
          g.fillRect(-26, -26, 60, 40);
          soft(g, 13, -4, 8, 10, WHITE, 1);
          soft(g, 4, 1.6, 11, 4, WHITE, 0.9);
          // The haunch bulges toward us; the flank falls away before it.
          soft(g, -0.6, -4, 4, 7, STRIPE, 0.42, 0.25);
          soft(g, -10, -6, 8, 6.4, LIGHT, 0.75);
          g.fillStyle = rgba(STRIPE, 0.86);
          stripe(g, -13.4, -16.6, -2.4, 9, 1.4);
          stripe(g, -8.4, -18.4, -1.4, 10.4, 1.5);
          stripe(g, -3.2, -18.8, 0.2, 10.6, 1.5);
          stripe(g, 1.8, -18, 1.4, 10, 1.4);
          stripe(g, 6.2, -16.6, 2.2, 8.6, 1.2);
          // Across the thigh.
          g.strokeStyle = rgba(STRIPE, 0.8);
          g.lineWidth = 1.3;
          g.beginPath();
          g.arc(-10, -3, 6.6, Math.PI * 1.12, Math.PI * 1.5);
          g.moveTo(-14.4, -3);
          g.arc(-10, -2, 4.2, Math.PI * 1.1, Math.PI * 1.42);
          g.stroke();
          soft(g, -5, -17, 12, 3.4, "#ffeec8", 0.75, -0.05);
          soft(g, -3, 1.6, 20, 3.6, "#7c4456", 0.42);
          fur(g, {
            n: 230,
            seed: 61,
            box: [-18, -18, 15, 1],
            lie: (x, y) => Math.PI - 0.3 - (x + 4) * 0.045 + (y + 8) * -0.05,
            ink: (x, y, r) =>
              x + r * 4 > 11
                ? r < 0.4
                  ? rgba("#c9a08a", 0.5)
                  : "#ffffff"
                : r < 0.5
                  ? rgba(STRIPE, 0.34)
                  : rgba(y < -9 ? "#fff0cc" : LIGHT, 0.5),
            len: [1.6, 3],
          });
        });
        // The thigh's edge, a line that starts and ends in the fur.
        const e = g.createLinearGradient(-8, -12, 0, 0);
        e.addColorStop(0, rgba(LINE, 0));
        e.addColorStop(0.5, rgba(LINE, 0.9));
        g.strokeStyle = e;
        g.lineWidth = PEN;
        g.beginPath();
        g.moveTo(-9, -11.6);
        g.bezierCurveTo(-3, -11, -0.6, -6, -3.2, 0.2);
        g.stroke();
      }),
    );
  /** The two front paws, folded in front of the chest. */
  const paws = () =>
    memo("cat-paws3", () =>
      bake(22, 10, 5, 7, (g) => {
        for (const [dx, dy, c] of [
          [2.4, -1.4, "#eadccf"],
          [0, 0, WHITE],
        ] as const) {
          g.save();
          g.translate(dx, dy);
          within(
            g,
            outline([
              [-2, -4],
              [5, -4.4],
              [10.6, -3.8],
              [13, -1.6],
              [11, 0.8],
              [3, 1],
              [-2.4, 0.4],
            ]),
            LINE,
            () => {
              g.fillStyle = c;
              g.fillRect(-10, -10, 30, 20);
              soft(g, -1.6, -2, 5, 4, COAT, 0.95);
              soft(g, 6, 1.4, 9, 2, "#9a6a70", 0.45);
              soft(g, 6, -4, 6, 1.4, "#ffffff", 1);
            },
          );
          g.strokeStyle = rgba(LINE, 0.7);
          g.lineWidth = 0.5;
          g.beginPath();
          g.moveTo(9.2, -1.6);
          g.quadraticCurveTo(8.8, -0.4, 9.3, 0.5);
          g.moveTo(11, -1.5);
          g.quadraticCurveTo(10.7, -0.5, 11.1, 0.3);
          g.stroke();
          g.restore();
        }
      }),
    );

  /* --------------------------------------------------------------- the head */

  const EAR: Knot[] = [
    [-4, 1.6],
    [-3.6, -4],
    [-1, -8.6],
    [0.4, -9.4],
    [2.4, -6],
    [4.4, 1],
  ];
  const ear = (far: boolean) =>
    memo(`cat-ear3:${far}`, () =>
      bake(12, 15, 6, 11.5, (g) => {
        within(g, outline(EAR), LINE, () => {
          g.fillStyle = far ? dk(COAT, 0.08) : COAT;
          g.fillRect(-10, -14, 20, 20);
          soft(g, 0.2, -9.6, 2.6, 3.4, STRIPE, 0.8);
          g.fillStyle = "#ffb5b8";
          outline([
            [-2.2, 1.8],
            [-1.8, -3.4],
            [0.4, -6.6],
            [2, -3],
            [2.8, 1.6],
          ])(g);
          g.fill();
          soft(g, 0.6, 1, 3, 3.6, "#c06a72", 0.5);
          fur(g, {
            n: 16,
            seed: 7,
            box: [-2.4, -2, 0.4, 2],
            lie: () => -Math.PI * 0.4,
            ink: () => rgba("#fffaf4", 0.9),
            len: [2, 3.6],
          });
        });
      }),
    );
  /** The face, turned a little toward the front paws: no ears or eyes. */
  const skull = () =>
    memo("cat-skull3", () =>
      bake(28, 24, 14, 12, (g) => {
        within(
          g,
          outline([
            [-9.6, 0],
            [-7.6, -6.4],
            [-2, -8.8],
            [4, -8.6],
            [8.8, -5.4],
            [10.4, 0.4],
            [9.8, 3, 1.2, 2],
            [6, 7],
            [0.6, 8.2],
            [-5.4, 7, 1.3, 3],
          ]),
          LINE,
          () => {
            const gr = g.createRadialGradient(-2, -5, 1, 0, 0, 12);
            gr.addColorStop(0, lt(COAT, 0.32));
            gr.addColorStop(0.6, COAT);
            gr.addColorStop(1, dk(COAT, 0.12));
            g.fillStyle = gr;
            g.fillRect(-20, -20, 40, 40);
            soft(g, 1.6, 6.4, 9, 5.4, WHITE, 1);
            soft(g, 1.8, 5.6, 6.6, 4, WHITE, 1);
            // The tabby's M, and the lines off the eyes' corners.
            g.fillStyle = rgba(STRIPE, 0.88);
            stripe(g, -2.6, -9.6, 0.8, 5, 0.9);
            stripe(g, 1.2, -9.6, 0, 5.6, 0.9);
            stripe(g, 4.8, -9.4, -0.6, 4.8, 0.9);
            g.strokeStyle = rgba(STRIPE, 0.85);
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(-9.8, -1);
            g.quadraticCurveTo(-7.6, -0.6, -6.2, 0.2);
            g.moveTo(-9.6, 2.2);
            g.quadraticCurveTo(-7.6, 2.4, -6.4, 2.4);
            g.moveTo(10.4, -0.6);
            g.lineTo(8.8, 0);
            g.stroke();
            soft(g, 0, 8.4, 9, 2.4, "#a8848c", 0.5);
            fur(g, {
              n: 130,
              seed: 71,
              box: [-10, -9, 10, 8],
              lie: (x, y) => Math.atan2(y - 1, x - 1.4),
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
            soft(g, -4.8, 3, 2.8, 1.8, "#ff8f98", 0.62);
            soft(g, 7.6, 3, 2, 1.7, "#ff8f98", 0.55);
          },
        );
      }),
    );
  /** The nose, the smile and the whiskers, over an open mouth. */
  const snout = () =>
    memo("cat-snout3", () =>
      bake(28, 9, 15, 3, (g) => {
        // Whiskers first: white, with a thin shade so they show on white.
        for (const [c, w] of [
          [rgba(LINE, 0.35), 0.75],
          ["rgba(255,255,255,.95)", 0.45],
        ] as const) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          for (const [sd, x] of [
            [-1, -3.4],
            [1, 4],
          ])
            for (const [dy, ey] of [
              [1.2, -0.4],
              [2.4, 1.8],
            ]) {
              const l = sd < 0 ? 9 : 7;
              g.moveTo(x, dy);
              g.quadraticCurveTo(
                x + sd * l * 0.6,
                dy + ey * 0.2 - 0.6,
                x + sd * l,
                dy + ey,
              );
            }
          g.stroke();
        }
        g.strokeStyle = LINE;
        g.lineWidth = 0.6;
        g.beginPath();
        g.moveTo(0.4, 1);
        g.lineTo(0.4, 1.9);
        g.quadraticCurveTo(-0.6, 3.4, -2.2, 2.7);
        g.moveTo(0.4, 1.9);
        g.quadraticCurveTo(1.4, 3.4, 2.8, 2.7);
        g.stroke();
        outline([
          [-1.3, -0.5],
          [0.4, -0.9],
          [2.1, -0.5],
          [1.5, 0.6],
          [0.4, 1.3],
          [-0.7, 0.6],
        ])(g);
        fillLine(g, "#f9818f", "#a23c4e", 0.45);
        soft(g, 0, -0.3, 0.9, 0.4, "#ffffff", 0.9);
      }),
    );
  /** A yawn: the open mouth with its tongue, hung from the lip. */
  const yawnMouth = () =>
    memo("cat-yawn3", () =>
      bake(10, 10, 5, 1.5, (g) => {
        outline([
          [-2.6, 0],
          [2.6, 0],
          [2.8, 3.4],
          [0, 6],
          [-2.8, 3.4],
        ])(g);
        fillLine(g, "#8a2f3e", LINE, PEN * 0.8);
        ell(g, 0, 4, 1.7, 1.5);
        g.fillStyle = "#ff8fa0";
        g.fill();
      }),
    );
  const eyes = (open: boolean) =>
    memo(`cat-eyes3:${open}`, () =>
      bake(18, 10, 5, 5, (g) => {
        for (const [x, r] of [
          [0, 2.5],
          [7, 2.2],
        ]) {
          if (open) {
            // Green, the slit wide, two sparkles.
            ell(g, x, 0, r, 2.9);
            const gr = g.createLinearGradient(0, -3, 0, 3);
            gr.addColorStop(0, "#1f5a3a");
            gr.addColorStop(0.5, "#58c46a");
            gr.addColorStop(1, "#c6f59a");
            fillLine(g, gr, "#1c1420", 0.8);
            g.fillStyle = "#160f1c";
            ell(g, x + 0.1, 0, r * 0.52, 2.4);
            g.fill();
            g.fillStyle = "#fff";
            dot(g, x + r * 0.34, -1.1, r * 0.4);
            g.fill();
            dot(g, x - r * 0.36, 1.2, r * 0.18);
            g.fill();
          } else shut(g, x, 0.4, r * 0.86, 0.85);
        }
      }),
    );
  const catZ = () =>
    memo("cat-z2", () =>
      bake(16, 18, 8, 12, (g) => {
        g.font = `400 14px ${canvasDisplay()}`;
        g.textAlign = "center";
        g.lineWidth = 2.6;
        g.strokeStyle = "#3a3060";
        g.strokeText("z", 0, 0);
        g.fillStyle = "#fff";
        g.fillText("z", 0, 0);
      }),
    );

  function note(g: Ctx, xs: readonly number[], y: number, lid: number) {
    if (!eyesSeen) return;
    eyesSeen.at = g.getTransform();
    eyesSeen.xs = xs;
    eyesSeen.y = y;
    eyesSeen.open = lid > 0.72 ? 0 : 1 - lid;
  }
  /** At night its eyes catch the light: over the dark, on top of the cat. */
  function shine(g: Ctx, seen: EyesSeen, night: number) {
    if (!seen.at || seen.open <= 0 || night <= 0) return;
    g.save();
    g.setTransform(seen.at);
    g.globalCompositeOperation = "lighter";
    for (const x of seen.xs) {
      soft(g, x, seen.y, 4.4, 4 * seen.open, "#8dff9e", 0.24 * night);
      soft(g, x, seen.y + 0.7, 1.9, 1.7 * seen.open, "#b8ffb0", 0.5 * night);
    }
    g.restore();
  }

  /** The head at (x, y): the lids at `lid` (1 shut), a yawn, its ears. */
  function head(
    g: Ctx,
    x: number,
    y: number,
    rot: number,
    t: number,
    lid: number,
    yawn: number,
    alert: number,
  ) {
    const flick = swell(t % 4.7, 0, 0.22, 0.09) * 0.34;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    blit(
      g,
      ear(false),
      -5.4,
      -5.4,
      1,
      false,
      1,
      -0.3 - (1 - alert) * 0.12 - flick,
    );
    blit(g, ear(true), 6.6, -5.4, 1, false, 1, 0.26 + (1 - alert) * 0.12);
    blit(g, skull(), 0, 0);
    if (yawn > 0.04) {
      g.save();
      g.translate(1.9, 3.8);
      g.scale(0.7 + yawn * 0.5, yawn * 0.72);
      blit(g, yawnMouth(), 0, 0);
      g.restore();
    }
    blit(g, snout(), 1.5, 2 - yawn * 0.5);
    note(g, [-2.6, 4.4], -1.4, lid);
    if (lid > 0.72) blit(g, eyes(false), -2.6, -1.2);
    else {
      g.save();
      g.translate(-2.6, -1.4 + lid * 1.1);
      g.scale(1, 1 - lid);
      blit(g, eyes(true), 0, 0);
      g.restore();
    }
    g.restore();
  }

  /** The tail: a tapering rope, ringed, dark at its tip. `from` leaves out
   *  its first joints, which lie behind the body. */
  function tail(g: Ctx, p: Pt[], from = 0) {
    const [a, b, c, d] = p,
      at = (u: number): Pt => {
        const v = 1 - u;
        return [0, 1].map(
          (k) =>
            v * v * v * a[k] +
            3 * v * v * u * b[k] +
            3 * v * u * u * c[k] +
            u * u * u * d[k],
        ) as Pt;
      },
      pts = Array.from({ length: 13 - from }, (_, i) => at((i + from) / 12)),
      wide = pts.map((_, i) => 2.6 - (i + from) * 0.045);
    traceLimb(g, pts, wide);
    g.strokeStyle = LINE;
    g.lineWidth = PEN * 2;
    g.stroke();
    dot(g, d[0], d[1], 2.06);
    g.stroke();
    g.fillStyle = STRIPE;
    g.fill();
    traceLimb(g, pts, wide);
    g.fillStyle = COAT;
    g.fill();
    // Rings: short bands across it, and light along its upper side.
    g.lineCap = "butt";
    g.strokeStyle = rgba(STRIPE, 0.85);
    g.beginPath();
    for (let i = 2 - (from % 2); i < pts.length - 1; i += 2) {
      const [x, y] = pts[i],
        l = Math.hypot(pts[i + 1][0] - x, pts[i + 1][1] - y) || 1,
        nx = -(pts[i + 1][1] - y) / l,
        ny = (pts[i + 1][0] - x) / l;
      g.moveTo(x + nx * 2.1, y + ny * 2.1);
      g.lineTo(x - nx * 2.1, y - ny * 2.1);
    }
    g.lineWidth = 1.5;
    g.stroke();
    // Into the coat at its root, where a view from behind shows it.
    if (!from) soft(g, a[0], a[1], 4, 4, COAT, 1);
    g.lineCap = "round";
    g.strokeStyle = rgba("#ffeccb", 0.6);
    g.lineWidth = 0.8;
    g.beginPath();
    pts.forEach(([x, y], i) =>
      i ? g.lineTo(x, y - 1.1) : g.moveTo(x, y - 1.1),
    );
    g.stroke();
  }

  /* ------------------------------------------------------------ on its feet */

  const torso = () =>
    memo("cat-torso", () =>
      bake(44, 26, 11, 14, (g) => {
        within(
          g,
          outline([
            [-7, 0],
            [-6.8, -6],
            [-1, -8.6],
            [7, -7.4],
            [14, -7.6],
            [21, -9.4],
            [26.6, -6],
            [27, 1, 1, 3],
            [22.6, 6.4],
            [14, 5.6, 0.8, 4],
            [5, 4],
            [-3, 6],
          ]),
          LINE,
          () => {
            const gr = g.createLinearGradient(0, -9, 0, 7);
            gr.addColorStop(0, lt(COAT, 0.22));
            gr.addColorStop(0.5, COAT);
            gr.addColorStop(1, dk(COAT, 0.14));
            g.fillStyle = gr;
            g.fillRect(-20, -20, 60, 40);
            soft(g, 27, 1, 7, 9, WHITE, 1);
            soft(g, 12, 7.4, 14, 3.6, WHITE, 0.95);
            g.fillStyle = rgba(STRIPE, 0.86);
            for (let i = 0; i < 6; i++)
              stripe(
                g,
                -1.4 + i * 4,
                -9.6,
                -1 + i * 0.2,
                9 + (i % 2) * 1.6,
                1.2,
              );
            soft(g, 9, -8, 15, 2.6, "#ffeec8", 0.75);
            soft(g, 10, 5, 16, 2.6, "#7c4456", 0.3);
            fur(g, {
              n: 170,
              seed: 81,
              box: [-7, -9, 25, 6],
              lie: (_x, y) => Math.PI - 0.1 - (y + 3) * 0.04,
              ink: (_x, y, r) =>
                r < 0.5
                  ? rgba(STRIPE, 0.32)
                  : rgba(y < -3 ? "#fff0cc" : LIGHT, 0.5),
              len: [1.5, 2.8],
            });
          },
        );
      }),
    );
  const haunch = () =>
    memo("cat-haunch", () =>
      bake(20, 22, 10, 9, (g) => {
        within(
          g,
          outline([
            [-6.4, -4],
            [0, -7],
            [5.6, -3.6],
            [5.6, 2],
            [3, 6.6],
            [-0.6, 8],
            [-3.6, 5.6],
            [-6.2, 1],
          ]),
          LINE,
          () => {
            const gr = g.createLinearGradient(-3, -7, 3, 8);
            gr.addColorStop(0, lt(COAT, 0.2));
            gr.addColorStop(1, dk(COAT, 0.06));
            g.fillStyle = gr;
            g.fillRect(-20, -20, 40, 40);
            soft(g, 5, 2, 3, 7, STRIPE, 0.4);
            g.fillStyle = rgba(STRIPE, 0.8);
            for (const y of [-1.4, 1.8, 4.8]) {
              g.beginPath();
              g.moveTo(-7, y - 0.7);
              g.quadraticCurveTo(-2, y + 0.4, 1.6, y - 0.6);
              g.quadraticCurveTo(-2, y + 1.6, -7, y + 0.9);
              g.fill();
            }
          },
        );
        melt(g, 1, 4, -1, -4);
      }),
    );
  const paw = (far: boolean) =>
    memo(`cat-paw3:${far}`, () =>
      bake(9, 7, 3.6, 4.8, (g) => {
        within(
          g,
          outline([
            [-2.4, -2.8],
            [1.4, -3],
            [3.8, -1.2],
            [3.8, 0.6],
            [0.4, 1.1],
            [-2.4, 0.6],
          ]),
          LINE,
          () => {
            g.fillStyle = far ? "#e6d3c4" : WHITE;
            g.fillRect(-10, -10, 20, 20);
            soft(g, 0, 1.2, 5, 1.5, "#9a7a80", 0.5);
          },
        );
        g.strokeStyle = rgba(LINE, 0.7);
        g.lineWidth = 0.45;
        g.beginPath();
        g.moveTo(1.4, -0.8);
        g.lineTo(1.4, 0.7);
        g.moveTo(2.7, -0.7);
        g.lineTo(2.7, 0.6);
        g.stroke();
      }),
    );
  const neck = () =>
    memo("cat-neck", () =>
      bake(20, 18, 10, 6, (g) => {
        within(
          g,
          outline([
            [-6, -2],
            [-5.4, 5],
            [-4.4, 10],
            [4.6, 10],
            [6, 4, 0.9, 2],
            [7, -2],
            [2, -4.6],
          ]),
          LINE,
          () => {
            g.fillStyle = COAT;
            g.fillRect(-20, -10, 40, 40);
            soft(g, 6, 3, 6, 12, WHITE, 1);
            soft(g, -5, 3, 3, 8, LIGHT, 0.7);
            soft(g, 0, 9.6, 7, 3.4, "#9a5a3a", 0.4);
          },
        );
        melt(g, 0, 2.4, 0, -3.6);
      }),
    );
  function leg(g: Ctx, pts: Pt[], r: number[], far: boolean, lean: number) {
    const [a, b] = [pts[0], pts[pts.length - 1]],
      coat = far ? dk(COAT, 0.18) : COAT,
      sock = far ? "#dcc6b6" : WHITE,
      gr = g.createLinearGradient(a[0], a[1], b[0], b[1]),
      ed = g.createLinearGradient(a[0], a[1], b[0], b[1]);
    gr.addColorStop(0, rgba(coat, far ? 1 : 0));
    gr.addColorStop(0.28, coat);
    gr.addColorStop(0.66, coat);
    gr.addColorStop(0.84, sock);
    ed.addColorStop(0.2, rgba(LINE, far ? 1 : 0));
    ed.addColorStop(0.42, LINE);
    traceLimb(g, pts, r);
    g.strokeStyle = ed;
    g.lineWidth = PEN * 2;
    g.stroke();
    g.fillStyle = gr;
    g.fill();
    blit(g, paw(far), b[0] + 0.5, b[1], 1, false, 1, lean);
  }
  /** On its feet: how it holds itself (`s`), and its walk under that. */
  function onFeet(
    g: Ctx,
    w: Walker,
    t: number,
    s: Stance,
    home: GaitSpec["home"],
    slow: number,
  ) {
    const beat = w.stride * Math.PI * 2,
      go = w.go * (1 - s.air),
      hip: Pt = [
        HIP[0] + s.hip[0],
        HIP[1] + s.hip[1] + Math.cos(beat * 2) * 0.35 * go,
      ],
      sho: Pt = [
        HIP[0] + SPINE + s.shoulder[0],
        HIP[1] + 0.4 + s.shoulder[1] + Math.sin(beat * 2) * 0.5 * go,
      ],
      spine = Math.hypot(sho[0] - hip[0], sho[1] - hip[1]),
      [fh, ff, nh, nf] = w.feet.map((f, i) => footAt(f, home[i], s, i));
    const hind = (h: Pt, f: Foot): Pt[] => {
      const hock: Pt = [
        f.x - 2.4 - f.up * 0.4 * (1 - s.air) - s.flat * 2.8,
        f.y - 5.4 - f.up + s.flat * 3.4,
      ];
      return [h, joint(h, hock, 7.2, 6.4, 1), hock, [f.x, f.y - 1.4 - f.up]];
    };
    const front = (h: Pt, f: Foot, i: number): Pt[] => {
      // A paw held up bends at the wrist toward what it is held to.
      const held = Math.min(1, -s.raised[i][1] / 12) * (1 - s.air),
        wrist: Pt = [
          f.x - 0.3 - Math.min(f.up, 4) * 0.5 - held * 1.4,
          f.y - 4 - f.up * (1 - 0.2 * (1 - held)) + held * 5.4,
        ];
      return [h, joint(h, wrist, 6.2, 6.6, -1), wrist, [f.x, f.y - 1.4 - f.up]];
    };
    const lean = (f: Foot, k: number) => Math.min(f.up, 4) * k;
    leg(
      g,
      hind([hip[0] + 1.6, hip[1] + 1], fh),
      [3.8, 2.8, 1.8, 1.8],
      true,
      lean(fh, -0.09),
    );
    leg(
      g,
      front([sho[0] + 1.6, sho[1] + 1], ff, 1),
      [3.2, 2.4, 1.8, 1.8],
      true,
      lean(ff, 0.12),
    );
    const sway = Math.sin(beat - 0.8) * 1.6 * go + Math.sin(t * 1.9) * 0.8,
      root: Pt = [hip[0] - 4.4, hip[1] - 4.6 + s.flat * 2],
      [ax, ay, bx, by, cx, cy] = s.tail;
    tail(g, [
      root,
      [root[0] + ax, root[1] + ay + sway * 0.4],
      [root[0] + bx - sway * 0.6, root[1] + by],
      [root[0] + cx - sway * 1.4, root[1] + cy],
    ]);
    g.save();
    g.translate(hip[0], hip[1]);
    g.rotate(Math.atan2(sho[1] - hip[1], sho[0] - hip[0]));
    g.scale(spine / SPINE, 1);
    blit(g, torso(), 0, 0);
    g.restore();
    const nearFront = () =>
      leg(
        g,
        front([sho[0] - 1, sho[1]], nf, 3),
        [4, 2.9, 2, 1.9],
        false,
        lean(nf, 0.12),
      );
    // A paw at its face is nearer than the head.
    if (s.over < 0.5) nearFront();
    const back = hind(hip, nh);
    leg(g, back, [4.8, 3.2, 2, 1.9], false, lean(nh, -0.09));
    blit(
      g,
      haunch(),
      hip[0] + 0.4 + s.flat * 1.4,
      hip[1] + 0.8 - s.flat * 0.6,
      1,
      false,
      1,
      (Math.atan2(back[1][1] - hip[1], back[1][0] - hip[0]) - 0.9) *
        0.5 *
        (1 - s.flat),
    );
    // The head rides level, as a walking cat's does.
    const at: Pt = [HIP[0] + SPINE + 9 + s.head[0], HIP[1] - 10.4 + s.head[1]];
    reachTo(g, [sho[0] + 3.4, sho[1] - 3.4], [at[0] - 1, at[1] + 3], 8, () =>
      blit(g, neck(), 0, 0),
    );
    head(
      g,
      at[0],
      at[1],
      s.nod,
      t,
      Math.max(0.1, s.lid, slow, swell(t % 4.4, 0, 0.22, 0.09)),
      s.open,
      1 - s.back * 4,
    );
    if (s.over >= 0.5) nearFront();
  }

  /** On the bench, asleep or awake. */
  function rest(
    g: Ctx,
    w: ReturnType<typeof walkerOf>,
    t: number,
    dt: number,
    awake: boolean,
  ) {
    const since = doing(w, awake ? "awake" : "sleep", t),
      up = hold(w, "up", awake ? 1 : 0, dt, awake ? 3.4 : 2.2),
      // Woken: it yawns as its head comes up.
      yawn = awake && w.changes > 1 ? swell(since, 0.25, 1.35, 0.35) : 0,
      slow = swell(t % 5.2, 0, 0.75, 0.28),
      blink = swell((t + 2) % 5.2, 0, 0.22, 0.09),
      lid = Math.max(1 - up * 1.25, yawn, slow, blink, 0.08),
      br = Math.sin(t * (awake ? 2.2 : 1.5)) * 0.018,
      tip = Math.sin(t * 1.9) * 0.8 + swell(t % 3.7, 0, 0.7, 0.25) * 2.6;
    // The tail comes round from behind the haunch to the front paws.
    const rope: Pt[] = [
      [-13, -6],
      [-26, 1],
      [-15, 2.4],
      [5, -0.4 - tip],
    ];
    tail(g, rope);
    g.save();
    g.scale(1 - br * 0.4, 1 + br);
    blit(g, loaf(), 0, 0);
    g.restore();
    tail(g, rope, 4);
    blit(g, paws(), 8.4, 0.2);
    head(
      g,
      14 + up * 0.6 + yawn * 0.4,
      -7.4 - up * 9.6 - yawn * 0.6 + br * 10,
      (1 - up) * 0.13 - yawn * 0.16,
      t,
      Math.min(1, Math.max(0, lid)),
      yawn,
      up,
    );
    if (up < 0.4) {
      const k = (t * 0.45) % 1;
      blit(
        g,
        catZ(),
        22 + k * 8 + Math.sin(k * 5) * 1.4,
        -18 - k * 16,
        0.6 + k * 0.45,
        false,
        riseThenThin(k) * (1 - up / 0.4),
      );
    }
  }

  const held: Parameters<typeof easeStance>[0] = new WeakMap();
  const views = makeCatViews(K, makeCatTurned(K, B), {
    leg,
    neck,
    haunch,
    ear,
    yawnMouth,
    rope: (g, p) => tail(g, p),
    eyesAt: note,
    cornerHead: (g, p) => head(g, 0, 0, 0, p.at, p.lid, p.open, 1),
  });

  /** `st`: sleep or awake (on the bench), or what it does on its feet
   *  (cat-poses.ts). */
  function cat(
    g: Ctx,
    st: string,
    t: number,
    x: number,
    y: number,
    s = 1,
    face = 1,
    who?: object,
    o: CatLook = {},
  ) {
    const w = walkerOf(who, "cat"),
      onIts = isCatPose(st) ? st : null,
      heading = (onIts && o.heading) || "side",
      since = onIts ? doing(w, st, t) : 0,
      to = onIts && CAT_POSES[onIts](since, !!o.calm),
      spec =
        heading === "side"
          ? to
            ? standing(GAIT, to)
            : GAIT
          : TURNED[heading][to?.flat ? "sat" : "up"],
      slow = o.slow ?? 0;
    eyesSeen = o.eyes;
    if (eyesSeen) eyesSeen.open = 0;
    if (o.heading && onIts) faceAs(w, heading, face, spec);
    const dt = walkOn(w, spec, t, x, y, face, s);
    if (onIts) {
      ground.draw(g, heading, x, y, s);
    }
    g.save();
    g.translate(x, y);
    g.scale(turned(w.turn) * s, s);
    g.lineCap = "round";
    g.lineJoin = "round";
    if (!to) rest(g, w, t, dt, st === "awake");
    else if (heading === "side")
      onFeet(g, w, t, easeStance(held, w, to, since), spec.home, slow);
    else
      views.draw(g, heading, w.feet, {
        sit: hold(w, "sit", to.flat, dt, 8),
        go: w.go,
        beat: w.stride * Math.PI * 4,
        wag: Math.sin(t * 1.9) * 0.5 + swell(t % 3.7, 0, 0.7, 0.25) * 0.5,
        breath: Math.sin(t * 2.2) * 0.3,
        tip: o.tip ?? 0,
        low: hold(w, "low", Math.max(0, to.head[1]) / 12, dt),
        open: to.open,
        flick: swell(t % 4.7, 0, 0.22, 0.09) * 0.34,
        lid: Math.max(0.1, to.lid, slow, swell(t % 4.4, 0, 0.22, 0.09)),
        at: t,
      });
    g.restore();
  }

  /** Every part of the cat on the bench but its "z", whose font may still
   *  be loading: a cat asleep paints that with its first frame. */
  function warm() {
    ground.warm();
    [loaf, paws, skull, snout, yawnMouth, torso, haunch, neck].forEach((part) =>
      part(),
    );
    for (const v of [true, false]) {
      ear(v);
      eyes(v);
      paw(v);
    }
    views.warm();
  }
  return { cat, shine, warm };
}
