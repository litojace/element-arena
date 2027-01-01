import { drawClods, drawDrops, drawHole } from "./corgi-flung";
import {
  hold,
  doing,
  faceAs,
  swell,
  turned,
  walkers,
  walkOn,
  type GaitSpec,
} from "./gait";
import { COAT, CREAM, DEEP, LIGHT, LINE, WHITE } from "./corgi-coat";
import { makeCorgiTurned } from "./corgi-turned";
import { CORGI_FEET, CORGI_SAT, makeCorgiViews } from "./corgi-views";
import { CORGI_POSES, isCorgiPose } from "./corgi-poses";
import { makeCorgiRoll } from "./corgi-roll";
import { easeStance, footAt, standing } from "./stance";
import type { BodyPose } from "./turned-body";
import { gaitsAt, makeGroundShadow, type Heading } from "./heading";
import { joint, reachTo, traceLimb, type Pt } from "./limb";
import {
  outline,
  PEN,
  type AnimalKit,
  type Brushes,
  type Ctx,
  type Knot,
  type Sprite,
} from "./kit";

/**
 * The Plaza's corgi: a long low body with a deep white chest, a fox's face
 * under two big ears, short legs that bend at the elbow, the knee and the
 * hock, a fluffy pale rump and a stub of a tail. Painted once in parts
 * (coat, haunch, neck, head, ears, muzzle), then posed on its joints: it
 * trots, sits, sniffs the ground, bows in a stretch, pants and barks.
 */
/** Where its joints are, standing: the hip, and the shoulder from it. */
const HIP: Pt = [-13, -16.5],
  SPINE = 25;
const GAIT: GaitSpec = {
  // Far hind, far front, near hind, near front.
  home: [
    [-11.5, -2.4],
    [14, -2.4],
    [-15.5, 0],
    [10.5, 0],
  ],
  // A trot: the feet go in diagonal pairs.
  beat: [0, 0.5, 0.52, 0.02],
  stride: 34,
  swing: 0.5,
  lift: 4,
};
/** The same dog's feet where the other headings show them. */
const TURNED = gaitsAt(GAIT, CORGI_FEET, CORGI_SAT);
/** Sitting, the hind feet come under it. */
const SAT: GaitSpec = {
  ...GAIT,
  home: [
    [-1, -2.2],
    [14, -2.4],
    [-4, 0],
    [10.5, 0],
  ],
};

export interface DogLook {
  /** Just out of the pond: drops fly as it shakes. */
  wet?: boolean;
  /** Fewer bits in the air (Low graphics). */
  few?: boolean;
  collar?: string;
  pant?: boolean;
  /** The dog itself: it keeps its own walk (gait.ts). */
  who?: object;
  /** The way it faces; `face` mirrors every one but front and back. */
  heading?: Heading;
  /** Its head tipped to a side (radians), as a puzzled dog's. */
  tip?: number;
  /** Reduce motion: its stances without the fidgeting. */
  calm?: boolean;
}

export function makeCorgi(K: AnimalKit, B: Brushes) {
  const { memo, blit, lt, dk, rgba } = K;
  const { bake, ell, dot, ink, fillLine, soft, within, fur, melt, eye, shut } =
    B;
  const walkerOf = walkers(),
    ground = makeGroundShadow(K, B, 26, 6.4);

  /* ------------------------------------------------------------ the parts */

  const TORSO: Knot[] = [
    [-8.6, -1],
    [-8.2, -7.6],
    [-3, -11.4],
    [5, -11.6],
    [13, -11.2],
    [21, -12.6],
    [28.5, -12.4],
    [33.6, -7, 1.3, 4],
    [34.6, 1, 1.5, 3],
    [30.4, 7.6],
    [23, 9.4],
    [14, 8, 1, 4],
    [6, 6.4],
    [-2.5, 7.4, 1.4, 3],
  ];
  /** The body, from the hip (0, 0) to the shoulder (SPINE, 0). */
  const torso = () =>
    memo("corgi-torso", () =>
      bake(50, 27, 12, 15, (g) => {
        const shape = outline(TORSO);
        within(g, shape, LINE, () => {
          const gr = g.createLinearGradient(0, -12, 0, 9);
          gr.addColorStop(0, lt(COAT, 0.2));
          gr.addColorStop(0.45, COAT);
          gr.addColorStop(1, dk(COAT, 0.12));
          g.fillStyle = gr;
          g.fillRect(-20, -20, 70, 50);
          // The belly and the bib, white, their edge broken by fur.
          soft(g, 33, 1, 11, 13, WHITE, 1);
          soft(g, 32, 0, 9, 11, WHITE, 1);
          soft(g, 16, 10.5, 19, 5.6, WHITE, 1);
          soft(g, -7, 1, 5, 9, CREAM, 0.9);
          // The barrel turns away from the light: deeper along the flank.
          soft(g, 12, 2.4, 20, 4.2, DEEP, 0.34);
          soft(g, 19, -1, 7, 8, DEEP, 0.2);
          soft(g, 22, 8.6, 13, 3.4, "#8a6a7a", 0.3);
          soft(g, 5, 8.4, 10, 3, "#8a5a4a", 0.35);
          // Light along the back.
          soft(g, 8, -11, 19, 4.4, LIGHT, 0.85, 0.02);
          soft(g, 4, -11.4, 9, 2, "#fff4d8", 0.6);
          fur(g, {
            n: 300,
            seed: 5,
            box: [-9, -12, 28, 6],
            lie: (x, y) =>
              Math.PI - 0.12 - (y + 4) * 0.035 + (x < -3 ? -0.5 : 0),
            ink: (_x, y, r) =>
              r < 0.5
                ? rgba(DEEP, 0.32 + (y + 12) * 0.012)
                : rgba(y < -5 ? "#fff0cc" : LIGHT, y < -5 ? 0.6 : 0.34),
          });
          fur(g, {
            n: 90,
            seed: 9,
            box: [24, -10, 36, 9],
            lie: () => Math.PI * 0.62,
            ink: (x, y, r) =>
              x + r * 2 < 30 || y < -6
                ? null
                : r < 0.4
                  ? rgba("#c9a58c", 0.55)
                  : "#ffffff",
            len: [2, 4],
          });
        });
      }),
    );

  /** The thigh over the hip, melting into the flank above it. */
  const haunch = () =>
    memo("corgi-haunch", () =>
      bake(21, 18, 11, 8, (g) => {
        const shape = outline([
          [-8.4, -5],
          [-1, -9],
          [6.4, -5.6],
          [7.2, 0.6],
          [4.4, 5.6],
          [0.6, 8.2],
          [-3.6, 6.8, 0.9, 2],
          [-7.4, 2, 1, 3],
        ]);
        within(g, shape, LINE, () => {
          const gr = g.createLinearGradient(-4, -8, 3, 10);
          gr.addColorStop(0, lt(COAT, 0.16));
          gr.addColorStop(0.6, COAT);
          gr.addColorStop(1, dk(COAT, 0.1));
          g.fillStyle = gr;
          g.fillRect(-20, -20, 50, 50);
          soft(g, -8.4, 4, 5, 9, CREAM, 1);
          soft(g, 6.6, 2, 3.4, 8, DEEP, 0.42, 0.1);
          soft(g, -0.5, -2.5, 5.4, 4.6, LIGHT, 0.7);
          fur(g, {
            n: 80,
            seed: 21,
            box: [-8, -7, 7, 9],
            lie: (x) => Math.PI * 0.62 + x * 0.03,
            ink: (x, _y, r) =>
              r < 0.5
                ? rgba(x < -5 ? "#c9966a" : DEEP, 0.28)
                : rgba(x < -5 ? "#ffffff" : LIGHT, 0.55),
          });
        });
        melt(g, 1, 5, -1, -4.5);
      }),
    );

  const EAR: Knot[] = [
    [-4.6, 1],
    [-4.6, -7],
    [-1.6, -15],
    [0.4, -16.4],
    [2.6, -13.6],
    [5, -6],
    [5, 1],
  ];
  /** A big upright ear, its open side to us. */
  const ear = (far: boolean) =>
    memo(`corgi-ear:${far}`, () =>
      bake(14, 23, 7, 18.5, (g) => {
        const c = far ? dk(COAT, 0.16) : COAT;
        within(g, outline(EAR), LINE, () => {
          g.fillStyle = c;
          g.fillRect(-10, -20, 20, 30);
          soft(g, -3, -10, 3, 8, LIGHT, 0.7);
          soft(g, 0.6, -16, 3, 4, DEEP, 0.55);
          // The pink hollow, deeper toward the root, and its white fringe.
          g.fillStyle = far ? "#e59a8c" : "#f7b3a4";
          outline([
            [-2.2, 1.6],
            [-2.2, -6],
            [0.2, -12.4],
            [3, -6],
            [3.4, 1.6],
          ])(g);
          g.fill();
          soft(g, 0.8, 0, 3.4, 6, "#b85f58", 0.5);
          fur(g, {
            n: 26,
            seed: 3,
            box: [-2.6, -4, 0.6, 2],
            lie: () => -Math.PI * 0.42,
            ink: () => rgba("#fffaf2", 0.85),
            len: [2.4, 4.6],
          });
        });
      }),
    );

  /** The neck: 10 units from the withers (0, 0) down to the head. */
  const neck = () =>
    memo("corgi-neck", () =>
      bake(24, 17, 11, 1, (g) => {
        within(
          g,
          outline([
            [-8.6, -3],
            [-7.6, 6],
            [-6, 13],
            [6, 13],
            [8.6, 6, 1.2, 2],
            [10.4, -2],
            [3, -6.6],
          ]),
          LINE,
          () => {
            g.fillStyle = COAT;
            g.fillRect(-20, -10, 40, 40);
            soft(g, 8, 4, 9, 16, WHITE, 1);
            soft(g, 7, 2, 7, 13, WHITE, 1);
            soft(g, -7, 5, 4, 12, LIGHT, 0.7);
            soft(g, 1, 12, 9, 4.5, "#9a5a3a", 0.4);
            fur(g, {
              n: 120,
              seed: 31,
              box: [-8, -6, 10, 12],
              lie: () => -Math.PI * 0.46,
              ink: (x, _y, r) =>
                x + r * 3 > 2.4
                  ? r < 0.45
                    ? rgba("#c9a58c", 0.5)
                    : "#ffffff"
                  : r < 0.5
                    ? rgba(DEEP, 0.4)
                    : rgba(LIGHT, 0.5),
              len: [2, 4],
            });
          },
        );
        melt(g, 0, 7, 0, 0.5);
      }),
    );

  /** The skull, turned a little toward us: no ears, eyes or muzzle. */
  const skull = () =>
    memo("corgi-skull", () =>
      bake(28, 25, 15, 13, (g) => {
        const shape = outline([
          [-11, 1.4],
          [-9.6, -6.4],
          [-3.6, -10.6],
          [4, -10.6],
          [9.8, -6.4],
          [11.4, 0],
          [9.6, 6],
          [3, 9.6],
          [-5, 9.4, 1.5, 3],
          [-10.4, 6, 1.5, 2],
        ]);
        within(g, shape, LINE, () => {
          const gr = g.createRadialGradient(-3, -6, 1, 0, 0, 14);
          gr.addColorStop(0, lt(COAT, 0.3));
          gr.addColorStop(0.55, COAT);
          gr.addColorStop(1, dk(COAT, 0.12));
          g.fillStyle = gr;
          g.fillRect(-20, -20, 40, 40);
          // The white of the cheeks and the blaze between the eyes.
          soft(g, 1, 9.6, 12.5, 6.6, WHITE, 1);
          soft(g, 0, 9.6, 11, 5.4, WHITE, 1);
          g.fillStyle = WHITE;
          outline([
            [5.6, -11.6],
            [6.6, -5],
            [9.4, 1],
            [8, 6],
            [2.6, 5],
            [4.2, -1],
            [4.2, -6],
          ])(g);
          g.fill();
          soft(g, -3, -9.2, 7, 2.6, "#fff0cc", 0.7, -0.15);
          soft(g, -9, 3, 3.6, 6, DEEP, 0.3);
          soft(g, -1, 10.4, 10, 2.6, "#a98a90", 0.5);
          fur(g, {
            n: 150,
            seed: 41,
            box: [-11, -10, 4, 9],
            lie: (x, y) => Math.atan2(y + 1, x - 4),
            ink: (_x, y, r) =>
              y + r * 2 > 5.4
                ? r < 0.4
                  ? rgba("#c9a58c", 0.6)
                  : "#ffffff"
                : r < 0.5
                  ? rgba(DEEP, 0.34)
                  : rgba(LIGHT, 0.5),
            len: [1.6, 3],
          });
          // Pale brows, as the breed has them.
          soft(g, -0.6, -6.2, 2, 1.2, "#ffeccb", 0.9, -0.3);
          // A rosy cheek.
          soft(g, -4.6, 4.2, 3.2, 2, "#ff8f8f", 0.6);
        });
      }),
    );

  /** The muzzle with its nose and smile, drawn over the open jaw. */
  const muzzle = () =>
    memo("corgi-muzzle", () =>
      bake(20, 14, 9, 6.5, (g) => {
        within(
          g,
          outline([
            [-5.6, 0],
            [-3, -3.8],
            [2, -4.4],
            [6, -2.6],
            [7.2, 0.8],
            [5, 3.6],
            [1.6, 3],
            [-2.4, 4],
          ]),
          rgba(LINE, 0.75),
          () => {
            g.fillStyle = WHITE;
            g.fillRect(-12, -12, 30, 30);
            soft(g, 0, 4.4, 8, 3, "#b99a9c", 0.6);
            soft(g, 0, -3.6, 5, 2, "#ffffff", 1);
          },
          PEN * 0.8,
        );
        // Whisker dots, and the lip under the nose.
        g.fillStyle = rgba(LINE, 0.55);
        for (const [x, y] of [
          [-2.6, 0.6],
          [-1.4, 1.6],
          [-3.4, 1.8],
        ]) {
          dot(g, x, y, 0.32);
          g.fill();
        }
        g.strokeStyle = LINE;
        g.lineWidth = 0.65;
        g.beginPath();
        g.moveTo(3.6, 0.2);
        g.lineTo(3.4, 2);
        g.quadraticCurveTo(1.4, 3.8, -1.4, 2.8);
        g.moveTo(3.4, 2);
        g.quadraticCurveTo(4.8, 3.2, 6, 2);
        g.stroke();
        outline([
          [0.9, -2.6],
          [3.4, -3.9],
          [6.2, -2.8],
          [5.8, -0.6],
          [3.7, 0.7],
          [1.6, -0.5],
        ])(g);
        fillLine(g, "#251c26", "#130e16", 0.4);
        soft(g, 2.9, -2.6, 1.5, 0.8, "#ffffff", 0.95, -0.2);
      }),
    );

  /** The open mouth and its tongue, hung from the lip at (0, 0). */
  /** The mouth open wide, for a yawn or a bark: the dark of it, the tongue
   *  lying inside, and the white chin under it. */
  const gape = () =>
    memo("corgi-gape", () =>
      bake(18, 18, 8, 3, (g) => {
        outline([
          [-5.4, -1],
          [5, -1],
          [5.6, 4],
          [4.4, 9],
          [0.6, 11.4],
          [-3.6, 9.4],
          [-5.6, 4],
        ])(g);
        fillLine(g, WHITE, LINE, PEN);
        soft(g, 0.4, 10, 4.4, 1.8, "#b99a9c", 0.6);
        outline([
          [-3.9, -1],
          [3.8, -1],
          [4.2, 3.6],
          [3, 7.2],
          [0.4, 8.8],
          [-2.6, 7.4],
          [-4.2, 3.6],
        ])(g);
        fillLine(g, "#5e1e2c", "#3c1220", 0.5);
        outline([
          [-2.4, 5.4],
          [0.3, 4],
          [3, 5.2],
          [2.4, 7.2],
          [0.4, 8.2],
          [-1.9, 7.3],
        ])(g);
        fillLine(g, "#ff8597", "#b3445a", 0.4);
        soft(g, 0, 5.6, 1.4, 0.8, "#ffffff", 0.5);
      }),
    );
  const jaw = () =>
    memo("corgi-jaw", () =>
      bake(14, 14, 6, 2, (g) => {
        outline([
          [-4, 0],
          [4, 0],
          [3.6, 4],
          [0.4, 6],
          [-3, 4],
        ])(g);
        fillLine(g, "#5e1e2c", LINE, PEN);
        outline([
          [-1.6, 2],
          [2.6, 1.6],
          [3.4, 5.6],
          [1.8, 9],
          [-0.8, 8.4],
          [-1.8, 5],
        ])(g);
        fillLine(g, "#ff8597", "#b3445a", 0.5);
        soft(g, 0.2, 5, 1, 2.6, "#ffffff", 0.55);
        g.strokeStyle = "#d9566f";
        g.lineWidth = 0.5;
        g.beginPath();
        g.moveTo(1, 2.6);
        g.lineTo(1, 6.4);
        g.stroke();
      }),
    );

  const eyes = (open: boolean) =>
    memo(`corgi-eyes:${open}`, () =>
      bake(20, 12, 7, 6, (g) => {
        if (open) {
          eye(g, 0, 0, 2.8, 3.4, "#8a4a1c");
          eye(g, 8.8, -0.3, 2, 3.1, "#8a4a1c");
        } else {
          shut(g, 0, 0.6, 2.4, 0.9);
          shut(g, 8.9, 0.3, 1.7, 0.9);
        }
      }),
    );

  const paw = (far: boolean) =>
    memo(`corgi-paw:${far}`, () =>
      bake(11, 8, 4.6, 5.6, (g) => {
        const c = far ? "#e6d3c4" : WHITE;
        within(
          g,
          outline([
            [-3.2, -3.2],
            [1.4, -3.6],
            [4.6, -1.6],
            [4.8, 0.6],
            [0.6, 1.2],
            [-3, 0.8],
          ]),
          LINE,
          () => {
            g.fillStyle = c;
            g.fillRect(-10, -10, 20, 20);
            soft(g, 0, 1.4, 6, 1.8, "#9a7a80", 0.55);
          },
        );
        g.strokeStyle = rgba(LINE, 0.7);
        g.lineWidth = 0.5;
        g.beginPath();
        g.moveTo(1.6, -1.1);
        g.quadraticCurveTo(1.2, 0, 1.6, 0.8);
        g.moveTo(3.3, -1);
        g.quadraticCurveTo(3, 0, 3.3, 0.7);
        g.stroke();
      }),
    );

  /** The stub of a tail: a tuft, cream at its tip. */
  const tail = () =>
    memo("corgi-tail", () =>
      bake(16, 18, 9, 14, (g) => {
        within(
          g,
          outline([
            [3.4, 2],
            [-2.6, 2.4],
            [-5.4, -3, 1.2, 2],
            [-4.4, -9, 1.4, 2],
            [0.4, -10.4],
            [3.6, -5],
          ]),
          LINE,
          () => {
            g.fillStyle = COAT;
            g.fillRect(-12, -16, 24, 24);
            soft(g, -2, -9.4, 5, 4.6, WHITE, 1);
            soft(g, 1, -4, 3, 6, LIGHT, 0.6);
            fur(g, {
              n: 40,
              seed: 51,
              box: [-5, -10, 3, 2],
              lie: () => -Math.PI * 0.6,
              ink: (_x, _y, r) =>
                r < 0.5 ? rgba(DEEP, 0.4) : rgba("#fff6e2", 0.7),
            });
          },
        );
        melt(g, 0, -2, 1.5, 3);
      }),
    );

  /* ------------------------------------------------------------- the dog */

  /** A leg from its first joint in the body down to the paw. */
  function leg(
    g: Ctx,
    pts: Pt[],
    r: number[],
    far: boolean,
    lean: number,
    foot?: Sprite,
  ) {
    const [a, b] = [pts[0], pts[pts.length - 1]],
      coat = far ? dk(COAT, 0.2) : COAT,
      sock = far ? "#dcc6b6" : WHITE,
      hue = (alpha: number) => {
        const gr = g.createLinearGradient(a[0], a[1], b[0], b[1]);
        gr.addColorStop(0, rgba(coat, alpha));
        gr.addColorStop(0.28, coat);
        gr.addColorStop(0.42, coat);
        gr.addColorStop(0.66, sock);
        gr.addColorStop(1, sock);
        return gr;
      },
      rimmed = () => {
        const gr = g.createLinearGradient(a[0], a[1], b[0], b[1]);
        gr.addColorStop(0.2, rgba(LINE, 0));
        gr.addColorStop(0.42, LINE);
        return gr;
      };
    traceLimb(g, pts, r);
    g.strokeStyle = far ? LINE : rimmed();
    g.lineWidth = PEN * 2;
    g.stroke();
    g.fillStyle = hue(far ? 1 : 0);
    g.fill();
    if (foot) blit(g, foot, b[0], b[1]);
    else blit(g, paw(far), b[0] + 0.6, b[1], 1, false, 1, lean);
  }
  /** A hind leg: hip, knee forward, hock back, foot. `sat` lays the foot
   *  flat under a sitting dog. */
  function hind(hip: Pt, x: number, y: number, up: number, sat: number): Pt[] {
    const foot: Pt = [x, y - 1.6 - up],
      hock: Pt = [
        x - 2.6 - sat * 1.4 - up * 0.5,
        y - 6 + sat * 2.2 - up * 1.05,
      ];
    return [hip, joint(hip, hock, 8.4, 7.4, 1), hock, foot];
  }
  function front(sho: Pt, x: number, y: number, up: number): Pt[] {
    const foot: Pt = [x, y - 1.6 - up],
      wrist: Pt = [x - 0.4 - up * 0.55, y - 4.6 - up * 0.8];
    // The elbow comes down to the ground in a bow, never into it.
    const [ex, ey] = joint(sho, wrist, 7, 7.6, -1);
    return [sho, [ex, Math.min(ey, y - 4.4)], wrist, foot];
  }

  function corgi(
    g: Ctx,
    st: string,
    t: number,
    x: number,
    y: number,
    s = 1,
    face = 1,
    o: DogLook = {},
  ) {
    const w = walkerOf(o.who, "corgi"),
      heading = o.heading ?? "side",
      since = doing(w, st, t),
      to = (isCorgiPose(st) ? CORGI_POSES[st] : CORGI_POSES.stand)(
        since,
        !!o.calm,
      ),
      spec =
        heading === "side"
          ? st === "sit"
            ? SAT
            : standing(GAIT, to)
          : TURNED[heading][st === "sit" || to.flat ? "sat" : "up"];
    if (o.heading) faceAs(w, heading, face, spec);
    const dt = walkOn(w, spec, t, x, y, face, s),
      hs = easeStance(held, w, to, since),
      sit = hold(w, "sit", st === "sit" ? 1 : 0, dt, 8),
      go = w.go,
      still = st === "idle",
      // Up from a sit it stretches or has a sniff, turn about, then pants.
      bow = hold(
        w,
        "bow",
        still && w.changes % 4 < 2 ? swell(since, 0.15, 1.3, 0.4) : 0,
        dt,
        16,
      ),
      sniff = hold(
        w,
        "sniff",
        still && w.changes % 4 >= 2 ? swell(since, 0.15, 1.5, 0.35) : 0,
        dt,
        16,
      ),
      bark = hold(w, "bark", st === "bark" ? 1 : 0, dt, 20),
      pant = hold(w, "pant", o.pant ? 1 - Math.max(bow, sniff) : 0, dt, 9),
      yap = bark * Math.max(0, Math.sin(t * 15)) ** 0.6,
      beat = w.stride * Math.PI * 4,
      bob = go * (Math.cos(beat) * 0.8 - 0.4) - yap * 1.2,
      breath = Math.sin(t * (o.pant ? 9 : 2.6)) * (o.pant ? 0.25 : 0.18);
    // On its back it lies along the ground, head and all.
    if (st === "roll")
      ground.draw(
        g,
        heading,
        x + 7 * turned(w.turn) * s,
        y - 1.6 * s,
        s * 1.34,
      );
    else ground.draw(g, heading, x, y, s);
    const digs = hold(w, "digs", st === "dig" ? 1 : 0, dt, 9),
      hole = hold(w, "hole", st === "dig" ? 1 : 0, dt, 1.5),
      dries = hold(w, "dries", o.wet && st === "shake" ? 1 : 0, dt, 9);
    g.save();
    g.translate(x, y);
    g.scale(turned(w.turn) * s, s);
    g.lineCap = "round";
    g.lineJoin = "round";
    if (heading === "side") {
      drawHole(g, hole);
      drawClods(g, t, o.calm ? 0 : digs, !!o.few);
      drawDrops(g, t, o.calm ? 0 : dries, !!o.few);
    }
    if (st === "roll") {
      // Over onto its back: the turn is over in a moment.
      g.scale(1, 0.72 + 0.28 * Math.min(1, since / 0.24));
      roll.draw(g, t, !!o.calm, resting(t), () => blit(g, tail(), 0, 0));
      g.restore();
      return;
    }
    if (heading !== "side") {
      views.draw(
        g,
        heading,
        w.feet,
        {
          sit: Math.max(sit, hs.flat),
          go,
          beat,
          wag: Math.sin(t * (st === "walk" ? 11 : 15)) * (0.5 + 0.5 * pant),
          breath,
          tip: o.tip ?? 0,
          low: Math.max(sniff, bow * 0.2, Math.min(1, hs.head[1] / 14)),
          open: Math.max(
            yap * 0.6,
            hs.open,
            pant * (0.8 + Math.sin(t * 9) * 0.12),
          ),
          flick: swell(t % 5.3, 0, 0.24, 0.1) * 0.4,
          lid: Math.max(hs.lid, swell(t % 4.4, 0, 0.2, 0.08)),
          at: t,
        },
        o.collar ?? "#ef4f61",
      );
      g.restore();
      return;
    }
    // The hip and the shoulder: sitting drops the hip, a bow the chest.
    const hip: Pt = [
        HIP[0] + sit * 3 + bow * -2 + hs.hip[0],
        HIP[1] + sit * 5.4 + bow * -0.6 + bob + hs.hip[1],
      ],
      // Sitting, the back stands steep over the rump, seen a little short.
      up = Math.min(0.72, sit * 0.7 - bow * 0.3 - sniff * 0.06),
      reach = SPINE * (1 - sit * 0.14),
      sho: Pt = [
        hip[0] - hs.hip[0] + Math.cos(up) * reach + hs.shoulder[0],
        hip[1] -
          hs.hip[1] -
          Math.sin(up) * reach -
          go * Math.sin(beat) * 0.5 +
          hs.shoulder[1],
      ],
      spine = Math.hypot(sho[0] - hip[0], sho[1] - hip[1]),
      // Heels down: sitting, or lying.
      flat = Math.max(sit, hs.flat),
      tilt = Math.atan2(sho[1] - hip[1], sho[0] - hip[0]);
    const [fh, ff, nh, nf] = w.feet.map((f, i) =>
      footAt(f, GAIT.home[i], hs, i),
    );
    // Stretching, the forepaws lie well out in front.
    const reachOut = bow * 8;
    // Far legs, tail, body, near legs: the far side is behind.
    leg(
      g,
      hind([hip[0] + 2, hip[1] + 1], fh.x, fh.y, fh.up, flat),
      [4.6, 3.4, 2.3, 2.3 - flat * 1.4],
      true,
      -fh.up * 0.09,
    );
    leg(
      g,
      front(
        [sho[0] + 2 - sit * 1.5, sho[1] + 1.5 + sit * 5],
        ff.x + reachOut,
        ff.y,
        ff.up,
      ),
      [4, 3, 2.3, 2.3],
      true,
      ff.up * 0.12,
    );
    const wag =
      Math.sin(t * (st === "walk" ? 11 : 15)) *
      (0.16 + 0.22 * Math.max(pant, bow, bark));
    blit(
      g,
      tail(),
      hip[0] - 7 + sit * 1,
      hip[1] - 6 + sit * 4,
      1,
      false,
      1,
      -0.75 + wag * (1 - hs.lid) - sit * 0.5 + hs.tail[0],
    );
    g.save();
    g.translate(hip[0], hip[1]);
    g.rotate(tilt);
    g.scale(spine / SPINE, 1 + breath * 0.05);
    blit(g, torso(), 0, 0);
    g.restore();
    const nearFront = () =>
      leg(
        g,
        front(
          [sho[0] - 1.4 + sit * 3, sho[1] - 1 + sit * 6],
          nf.x + reachOut,
          nf.y,
          nf.up,
        ),
        [5, 3.7, 2.5, 2.4 - bow * 1.4],
        false,
        nf.up * 0.12,
      );
    nearFront();
    const back = hind(hip, nh.x, nh.y, nh.up, flat);
    leg(g, back, [6, 4, 2.5, 2.4 - flat * 1.4], false, -nh.up * 0.09);
    // The thigh swings with the knee.
    const swing =
      (Math.atan2(back[1][1] - hip[1], back[1][0] - hip[0]) - Math.PI * 0.3) *
      0.55;
    g.save();
    g.translate(hip[0] + 0.6 + sit * 0.6, hip[1] + 1);
    g.rotate(swing * (1 - flat));
    g.scale(1 + flat * 0.12, 1 + flat * 0.06);
    blit(g, haunch(), 0, 0);
    g.restore();
    // The neck and the head it carries.
    const low = Math.max(sniff, bow * 0.2),
      nod = go * Math.sin(beat - 0.6) * 0.7,
      root: Pt = [sho[0] + 5 - low * 2.4, sho[1] - 5 + low * 3.6],
      head: Pt = [
        root[0] + 5.6 + low * 10.8 - sit * 1 + yap * 2.6 + hs.head[0],
        root[1] -
          10.4 +
          low * 15.8 +
          nod +
          Math.sin(t * 1.4) * 0.35 -
          yap * 0.6 +
          sniff * Math.sin(t * 11) * 0.7 +
          hs.head[1],
      ];
    reachTo(g, root, [head[0] - 1.6, head[1] + 3.4], 10, () =>
      blit(g, neck(), 0, 0),
    );
    collar(g, o.collar ?? "#ef4f61", root, head, t, go);
    g.save();
    g.translate(head[0], head[1]);
    g.rotate(
      low * 0.42 -
        yap * 0.12 +
        Math.sin(t * 0.7) * 0.05 * (1 - go) * (1 - hs.lid) +
        hs.nod,
    );
    const flop = go * Math.sin(beat - 1.2) * 0.1 + low * 0.25 + hs.back,
      // An ear flicks now and then.
      flick = swell(t % 5.3, 0, 0.24, 0.1) * 0.4;
    blit(g, ear(true), 6.6, -7.6, 1, false, 1, 0.3 - flop);
    blit(g, ear(false), -5.8, -7.4, 1, false, 1, -0.24 - flop - flick);
    blit(g, skull(), 0, 0);
    const wide = Math.max(hs.open, pant * (0.8 + Math.sin(t * 9) * 0.12)),
      shout = Math.max(hs.gape, yap * 0.78);
    if (shout > 0.04) {
      g.save();
      g.translate(8, 5.4);
      g.scale(0.84 + shout * 0.16, shout);
      blit(g, gape(), 0, 0);
      g.restore();
    }
    if (wide > 0.04 && shout <= 0.04) {
      g.save();
      g.translate(8, 6.4);
      g.scale(0.7 + wide * 0.3, wide);
      blit(g, jaw(), 0, 0);
      g.restore();
    }
    blit(g, muzzle(), 6.2 + sniff * Math.sin(t * 22) * 0.2, 4);
    look(
      g,
      1.2,
      -1.4,
      eyes,
      swell(t % 4.4, 0, 0.2, 0.08),
      Math.max(bow, hs.lid),
    );
    g.restore();
    g.restore();
  }
  /** The head turned a little toward us, as from the side. */
  function cornerHead(g: Ctx, p: BodyPose) {
    const flop = p.go * Math.sin(p.beat - 1.2) * 0.1 + p.low * 0.25;
    blit(g, ear(true), 6.6, -7.6, 1, false, 1, 0.3 - flop);
    blit(g, ear(false), -5.8, -7.4, 1, false, 1, -0.24 - flop - p.flick);
    blit(g, skull(), 0, 0);
    if (p.open > 0.04) {
      g.save();
      g.translate(8, 6.4);
      g.scale(0.7 + p.open * 0.3, p.open);
      blit(g, jaw(), 0, 0);
      g.restore();
    }
    blit(g, muzzle(), 6.2, 4);
    look(g, 1.2, -1.4, eyes, p.lid, 0);
  }
  /** The collar round a neck seen from the front or from behind. */
  function band(g: Ctx, [x, y]: Pt, wide: number, tag: boolean, c: string) {
    for (const [color, w] of [
      [ink(c), 2.4 + PEN * 2],
      [c, 2.4],
      [lt(c, 0.5), 0.7],
    ] as const) {
      g.strokeStyle = color;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x - wide, y - 1.6);
      g.quadraticCurveTo(x, y + 2.6, x + wide, y - 1.6);
      g.stroke();
    }
    if (!tag) return;
    dot(g, x, y + 3.2, 1.9);
    fillLine(g, "#ffd65b", "#8a5a10", 0.6);
    soft(g, x - 0.5, y + 2.6, 0.9, 0.9, "#ffffff", 0.9);
  }
  const held: Parameters<typeof easeStance>[0] = new WeakMap();
  const views = makeCorgiViews(K, makeCorgiTurned(K, B), {
    leg,
    neck,
    haunch,
    tail,
    ear,
    jaw,
    cornerHead,
    collar: band,
  });

  const roll = makeCorgiRoll(K, B, {
    leg,
    face: (g, p) => views.head(g, "front", p),
  });
  /** A body at rest, its mouth open: a dog having its belly seen to. */
  const resting = (t: number): BodyPose => ({
    sit: 0,
    go: 0,
    beat: 0,
    wag: 0,
    breath: 0,
    tip: 0,
    low: 0,
    open: 0.8 + Math.sin(t * 7) * 0.1,
    flick: 0,
    lid: swell(t % 2.6, 0, 1, 0.3),
    at: t,
  });

  /** The eyes, their lids closing and opening over a blink. */
  function look(
    g: Ctx,
    x: number,
    y: number,
    of: typeof eyes,
    blink: number,
    dozy: number,
  ) {
    const lid = Math.max(blink, dozy);
    if (lid > 0.72) return blit(g, of(false), x, y);
    g.save();
    g.translate(x, y + lid * 1.2);
    g.scale(1, 1 - lid);
    blit(g, of(true), 0, 0);
    g.restore();
  }
  /** The collar lies across the neck; its tag hangs, and swings. */
  function collar(
    g: Ctx,
    c: string,
    root: Pt,
    head: Pt,
    t: number,
    go: number,
  ) {
    const k = 0.5,
      mx = root[0] + (head[0] - 1.6 - root[0]) * k,
      my = root[1] + (head[1] + 3.4 - root[1]) * k,
      a = Math.atan2(head[1] + 3.4 - root[1], head[0] - 1.6 - root[0]);
    g.save();
    g.translate(mx, my);
    g.rotate(a + Math.PI / 2);
    for (const [color, wide] of [
      [ink(c), 2.4 + PEN * 2],
      [c, 2.4],
      [lt(c, 0.5), 0.7],
    ] as const) {
      g.strokeStyle = color;
      g.lineWidth = wide;
      g.beginPath();
      g.moveTo(-6.8, -1);
      g.quadraticCurveTo(0, 3, 8.4, 0.4);
      g.stroke();
    }
    g.translate(5, 2);
    g.rotate(-a - Math.PI / 2 + Math.sin(t * 9) * 0.22 * (0.2 + go));
    dot(g, 0, 2.4, 1.9);
    fillLine(g, "#ffd65b", "#8a5a10", 0.6);
    soft(g, -0.5, 1.8, 0.9, 0.9, "#ffffff", 0.9);
    g.restore();
    void ell;
  }

  /** Every part, painted now rather than when it is first seen. */
  function warm() {
    ground.warm();
    [torso, haunch, neck, skull, muzzle, jaw, gape, tail].forEach((part) =>
      part(),
    );
    for (const v of [true, false]) {
      ear(v);
      eyes(v);
      paw(v);
    }
    views.warm();
    roll.warm();
  }
  return { corgi, warm };
}
