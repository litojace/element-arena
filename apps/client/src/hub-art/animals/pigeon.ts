import {
  doing,
  hold,
  swell,
  turned,
  walkers,
  walkOn,
  type GaitSpec,
} from "./gait";
import { joint, reachTo, type Pt } from "./limb";
import { outline, type AnimalKit, type Brushes, type Ctx } from "./kit";
import { rim } from "../tree-line";
import { down, feather, plumage } from "./feathers";

/**
 * A town pigeon: a plump pale-grey body with two dark wing bars and a
 * banded tail, a neck that shines green into violet, an orange eye and
 * pink feet with real toes. Walking, its head stays where it is while the
 * body goes on under it, then darts ahead, as a pigeon's does. It pecks,
 * fluffs itself up now and then, and flies on feathered wings.
 */
const BODY = "#a9b3c8",
  WING = "#bcc5d6",
  DARK = "#4a5166",
  SLATE = "#7f8aa4",
  PALE = "#dfe4ee",
  LEG = "#ea7a86",
  LINE = "#3b4058";

/** Its outline: as thin on so small a bird as the pen allows. */
const PEN = rim(1.1);
/** Its drawn size: the art here is a little larger than the bird. */
const SIZE = 0.92;

const GAIT: GaitSpec = {
  home: [
    [2, -1.2],
    [-0.4, 0],
  ],
  beat: [0.5, 0],
  stride: 12,
  swing: 0.42,
  lift: 2.4,
};
/** The wingbeat is baked in this many heights, from fully down to up. */
const WING_FRAMES = 14,
  WING_LO = -0.75;

export function makePigeon(K: AnimalKit, B: Brushes) {
  const { memo, blit, shadow, lt, dk, rgba } = K;
  const { bake, ell, dot, soft, melt, fillLine } = B;
  const within: Brushes["within"] = (g, shape, line, paint, lw = PEN) =>
    B.within(g, shape, line, paint, lw);
  const walkerOf = walkers();

  /** Green over the throat, violet toward the breast. */
  const sheen = (g: Ctx, y0: number, y1: number) => {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, "#7b88a6");
    gr.addColorStop(0.3, "#4fb08a");
    gr.addColorStop(0.62, "#6a8fc0");
    gr.addColorStop(1, "#b184cf");
    return gr;
  };

  /** The body with its folded wing and tail; the hips are at (0, 0). */
  const body = () =>
    memo("pigeon-body3", () =>
      bake(38, 22, 23, 12, (g) => {
        // The tail: long feathers, a dark band at the end.
        for (const [a, y, c] of [
          [0.3, 1.2, dk(SLATE, 0.2)],
          [0.18, 0.4, SLATE],
          [0.08, -0.4, lt(SLATE, 0.14)],
        ] as const) {
          g.save();
          g.translate(-8, y);
          g.rotate(-a * 0.6);
          within(
            g,
            outline([
              [1, -1.8],
              [-5, -1.7],
              [-10.6, -1.3],
              [-11.4, 0.4],
              [-10.4, 1.8],
              [-4, 1.7],
              [1, 1.8],
            ]),
            LINE,
            () => {
              g.fillStyle = c;
              g.fillRect(-14, -4, 20, 8);
              g.fillStyle = DARK;
              g.fillRect(-10, -4, 2.8, 8);
              g.fillStyle = rgba(PALE, 0.5);
              g.fillRect(-14, -4, 4, 8);
              soft(g, -4, -1.8, 7, 1.2, "#ffffff", 0.4);
            },
            PEN * 0.9,
          );
          g.restore();
        }
        const shape = outline([
          [-9.6, -1],
          [-5, -5.6],
          [1.4, -7.4],
          [7, -6.4],
          [10, -2.4],
          [9.4, 2.6],
          [5.4, 6],
          [-0.6, 6.4],
          [-6, 3.8],
        ]);
        within(g, shape, LINE, () => {
          const gr = g.createLinearGradient(-2, -7, 1, 7);
          gr.addColorStop(0, lt(BODY, 0.3));
          gr.addColorStop(0.55, BODY);
          gr.addColorStop(1, dk(BODY, 0.18));
          g.fillStyle = gr;
          g.fillRect(-20, -20, 40, 40);
          soft(g, 9, -4, 6, 7, "#a586c8", 0.75);
          soft(g, 9.4, -5, 4, 4, "#58a898", 0.7);
          soft(g, 6.6, 2, 4, 4, PALE, 0.55);
          down(
            B,
            g,
            120,
            101,
            [-2, -6, 10, 6],
            (_x, y) => Math.PI * 0.8 - y * 0.05,
            (_x, _y, r) => (r < 0.5 ? rgba(DARK, 0.28) : rgba("#ffffff", 0.45)),
          );
          soft(g, 1, 6.6, 9, 2.6, "#565a7c", 0.5);
        });
        // The folded wing: long dark flight feathers, then the coverts
        // with their two bars.
        for (let k = 0; k < 4; k++)
          feather(
            g,
            -3 + k * 0.6,
            1.8 - k * 0.9,
            Math.PI + 0.02 + k * 0.07,
            12.6 - k * 1.2,
            2.6,
            k % 2 ? DARK : dk(DARK, 0.2),
            rgba(PALE, 0.55),
          );
        const wing = outline([
          [5.6, -4.4],
          [6.4, -0.6],
          [3, 2.8],
          [-3, 3],
          [-9.4, 0.2],
          [-6, -3.6],
          [0, -5.8],
        ]);
        within(
          g,
          wing,
          LINE,
          () => {
            const gr = g.createLinearGradient(0, -6, 0, 3);
            gr.addColorStop(0, lt(WING, 0.36));
            gr.addColorStop(1, dk(WING, 0.08));
            g.fillStyle = gr;
            g.fillRect(-20, -20, 40, 40);
            plumage(g, {
              box: [-8, -5, 5, 3],
              step: 2,
              seed: 5,
              lie: () => Math.PI + 0.12,
              c: (_x, y, r) =>
                rgba(r < 0.5 ? "#ffffff" : SLATE, 0.16 - y * 0.01),
              edge: rgba(SLATE, 0.55),
            });
            // The bars: dark feather tips in two rows.
            for (const [x0, n, w] of [
              [-1.6, 5, 2.5],
              [-5.4, 4, 2.3],
            ])
              for (let k = 0; k < n; k++)
                feather(
                  g,
                  x0 + 1.4 - k * 0.42,
                  -3.4 + k * 1.5,
                  Math.PI + 0.1,
                  w,
                  1.9,
                  "#3c4259",
                  rgba("#8f98b4", 0.7),
                );
            soft(g, 0.4, -5, 6.4, 1.8, "#ffffff", 0.7, -0.1);
            soft(g, 0, 3.4, 8, 1.6, DARK, 0.35);
          },
          PEN * 0.9,
        );
      }),
    );
  /** The neck: 6 units from the breast (0, 0) up to the head. */
  const neck = () =>
    memo("pigeon-neck3", () =>
      bake(14, 14, 7, 5, (g) => {
        within(
          g,
          outline([
            [-4.8, -2.4],
            [-3.4, 3],
            [-2.8, 7],
            [2.8, 7],
            [3.2, 3],
            [2.4, -1.6],
            [-0.4, -4],
          ]),
          LINE,
          () => {
            g.fillStyle = sheen(g, 7, -3);
            g.fillRect(-10, -10, 20, 20);
            soft(g, 2.4, 1, 2, 4.6, "#d9b4f2", 0.55);
            soft(g, -2.6, 2.6, 1.6, 4, "#1f3f55", 0.35);
            down(
              B,
              g,
              60,
              111,
              [-5, -3, 5, 7],
              () => -Math.PI / 2,
              (_x, _y, r) =>
                r < 0.5 ? rgba("#d6fff0", 0.45) : rgba("#2b3f63", 0.35),
            );
          },
        );
        melt(g, 0, 3, 0, -1.4);
      }),
    );
  const head = () =>
    memo("pigeon-head3", () =>
      bake(17, 13, 6.5, 6.5, (g) => {
        // The bill, with its white cere, tucked under the brow.
        outline([
          [2.6, 0.4],
          [6, 0.3],
          [8.2, 1.4],
          [7.6, 2.1],
          [5, 2],
          [2.6, 2.2],
        ])(g);
        fillLine(g, "#4b4a5a", "#23222e", PEN * 0.8);
        g.strokeStyle = "#23222e";
        g.lineWidth = 0.35;
        g.beginPath();
        g.moveTo(3.4, 1.4);
        g.lineTo(7.4, 1.5);
        g.stroke();
        within(
          g,
          outline([
            [-4.8, 0.4],
            [-3.4, -3.8],
            [0.4, -5],
            [3.6, -3],
            [4.4, 0.4],
            [3, 3.6],
            [-0.6, 4.6],
            [-4, 3.4],
          ]),
          LINE,
          () => {
            const gr = g.createRadialGradient(-1, -3, 0.4, 0, 0, 6);
            gr.addColorStop(0, "#c3cce0");
            gr.addColorStop(0.6, "#8f9cb8");
            gr.addColorStop(1, "#7683a2");
            g.fillStyle = gr;
            g.fillRect(-10, -10, 20, 20);
            soft(g, -1, 4.6, 5, 2.4, "#4fb08a", 0.75);
            down(
              B,
              g,
              34,
              121,
              [-5, -5, 4, 4],
              (x, y) => Math.atan2(y, x - 3),
              (_x, _y, r) =>
                r < 0.5 ? rgba(DARK, 0.22) : rgba("#ffffff", 0.35),
            );
          },
        );
        ell(g, 4.1, 0.1, 1.3, 0.95, 0.2);
        fillLine(g, "#fbf7f0", rgba(LINE, 0.8), 0.35);
        // A bare pale ring, then an orange eye with a big pupil.
        dot(g, 1, -0.9, 2.15);
        fillLine(g, "#f3e3dc", rgba(LINE, 0.6), 0.35);
        dot(g, 1.05, -0.9, 1.7);
        g.fillStyle = "#ff8a2a";
        g.fill();
        dot(g, 1.15, -0.85, 1.12);
        g.fillStyle = "#17101c";
        g.fill();
        g.fillStyle = "#fff";
        dot(g, 1.6, -1.45, 0.5);
        g.fill();
      }),
    );
  /** The lid, drawn over the eye in a blink. */
  const lid = () =>
    memo("pigeon-lid", () =>
      bake(6, 6, 3, 3, (g) => {
        dot(g, 0, 0, 2.15);
        fillLine(g, "#b9c2d6", rgba(LINE, 0.7), 0.4);
        g.strokeStyle = LINE;
        g.lineWidth = 0.6;
        g.beginPath();
        g.arc(0, -0.5, 1.5, 0.3, Math.PI - 0.3);
        g.stroke();
      }),
    );
  /** A foot: three toes ahead and one behind, with their claws. */
  const foot = (far: boolean) =>
    memo(`pigeon-foot3:${far}`, () =>
      bake(9, 6, 3.6, 3.4, (g) => {
        const c = far ? dk(LEG, 0.2) : LEG;
        for (const [color, w] of [
          ["#8a3346", 0.9 + PEN],
          [c, 0.9],
        ] as const) {
          g.strokeStyle = color;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(0, -0.6);
          g.lineTo(3.9, 0);
          g.moveTo(0, -0.6);
          g.lineTo(3.1, 1.2);
          g.moveTo(0, -0.6);
          g.lineTo(3, -1.3);
          g.moveTo(0, -0.6);
          g.lineTo(-2, 0.2);
          g.stroke();
        }
      }),
    );

  /** One wing up from the shoulder at height `k` (1 up, below 0 down). */
  function spread(g: Ctx, k: number, far: boolean) {
    const base = far ? dk(WING, 0.16) : WING,
      P = (x: number, y: number): Pt => [x, y * k];
    // Primaries and secondaries: the trailing feathers, fanned.
    const n = 11;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1),
        root = P(4.4 - u * 6.4, -3 - u * 10.5),
        tip = P(-5.4 - Math.sin(u * 2.3) * 5 + u * 2.2, -1.6 - u * 23.5),
        a = Math.atan2(tip[1] - root[1], tip[0] - root[0]),
        long = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
      g.save();
      feather(
        g,
        root[0],
        root[1],
        a,
        long,
        4.2,
        lt(base, 0.1 - (i % 2) * 0.1),
        rgba(LINE, 0.55),
      );
      // Their dark tips.
      feather(
        g,
        root[0] + Math.cos(a) * long * 0.66,
        root[1] + Math.sin(a) * long * 0.66,
        a,
        long * 0.36,
        2.9,
        far ? dk(DARK, 0.2) : DARK,
        rgba(PALE, 0.35),
      );
      g.restore();
    }
    // The arm and its coverts over them.
    const arm = [
      P(5.6, 0.4),
      P(6.4, -6),
      P(4.6, -12),
      P(0.4, -16.4),
      P(-2.4, -15),
      P(-2, -10),
      P(-3.4, -5),
      P(-4.4, 0.4),
    ];
    const shape = outline(arm);
    within(
      g,
      shape,
      LINE,
      () => {
        g.fillStyle = lt(base, 0.18);
        g.fillRect(-20, -30, 40, 60);
        // The two bars run along it.
        g.strokeStyle = "#454c64";
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(...P(-2.6, 0));
        g.quadraticCurveTo(...P(-1.8, -7), ...P(-0.6, -14));
        g.stroke();
        soft(g, 5, -7 * k, 2.6, 9 * Math.abs(k) + 0.5, "#ffffff", 0.7);
      },
      PEN * 0.9,
    );
    // Its root melts into the shoulder.
    melt(g, 0, -4 * k, 0, 0.6 * k);
  }
  const wingAt = (i: number, far: boolean) =>
    memo(`pigeon-wing3:${far}:${i}`, () =>
      bake(28, 56, 16, 28, (g) =>
        spread(g, WING_LO + (i / (WING_FRAMES - 1)) * (1 - WING_LO), far),
      ),
    );
  const wing = (k: number, far: boolean) =>
    wingAt(
      Math.round(
        ((Math.max(WING_LO, Math.min(1, k)) - WING_LO) / (1 - WING_LO)) *
          (WING_FRAMES - 1),
      ),
      far,
    );
  /** The body in flight: stretched out, the tail fanned, feet tucked up. */
  const flier = () =>
    memo("pigeon-flier3", () =>
      bake(46, 18, 22, 9, (g) => {
        for (const a of [-0.3, 0.3, -0.18, 0.18, 0]) {
          g.save();
          g.translate(-8, 0.4);
          g.rotate(a);
          within(
            g,
            outline([
              [1, -1.4],
              [-6, -1.8],
              [-11, -1.5],
              [-11.8, 0],
              [-11, 1.5],
              [-6, 1.8],
              [1, 1.4],
            ]),
            LINE,
            () => {
              g.fillStyle = a ? SLATE : lt(SLATE, 0.14);
              g.fillRect(-14, -4, 20, 8);
              g.fillStyle = DARK;
              g.fillRect(-10.4, -4, 2.8, 8);
            },
            PEN * 0.8,
          );
          g.restore();
        }
        g.strokeStyle = LEG;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(-4, 3.6);
        g.lineTo(-8, 3.4);
        g.stroke();
        within(
          g,
          outline([
            [-10, -0.6],
            [-4, -4],
            [3, -5],
            [9, -4],
            [12.6, -2],
            [11, 1.6],
            [5, 4.6],
            [-3, 4.2],
          ]),
          LINE,
          () => {
            const gr = g.createLinearGradient(0, -5, 0, 5);
            gr.addColorStop(0, lt(BODY, 0.3));
            gr.addColorStop(0.55, BODY);
            gr.addColorStop(1, lt(BODY, 0.3));
            g.fillStyle = gr;
            g.fillRect(-20, -20, 40, 40);
            soft(g, 9.6, -0.6, 4.4, 5, "#58a898", 0.9);
            soft(g, 6, 2, 4, 3.6, "#b184cf", 0.7);
            down(
              B,
              g,
              90,
              131,
              [-9, -5, 11, 5],
              () => Math.PI,
              (_x, _y, r) =>
                r < 0.5 ? rgba(DARK, 0.25) : rgba("#ffffff", 0.42),
            );
          },
        );
        blit(g, head(), 12.4, -2.2);
      }),
    );

  function fly(g: Ctx, t: number) {
    // Down fast, up slower, the far wing a touch behind the near one. At 0
    // they are up, as the crouch before a flight leaves them.
    const beat = (o: number) => {
      const a = t * 20 + 1.25 + o;
      return 0.12 + 0.88 * Math.sin(a + Math.sin(a) * 0.35);
    };
    const lift = Math.cos(t * 20 + 1.25) * 0.9;
    blit(g, wing(beat(-0.25), true), 1.6, -2 + lift);
    blit(g, flier(), 0, lift);
    blit(g, wing(beat(0), false), 1, -0.8 + lift);
  }

  function leg(
    g: Ctx,
    hip: Pt,
    f: { x: number; y: number; up: number },
    far: boolean,
  ) {
    const ankle: Pt = [f.x - f.up * 0.5, f.y - 0.6 - f.up],
      knee = joint(hip, ankle, 3.6, 4.4, -1),
      c = far ? dk(LEG, 0.2) : LEG;
    for (const [color, w] of [
      ["#8a3346", 1.1 + PEN],
      [c, 1.1],
    ] as const) {
      g.strokeStyle = color;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(...hip);
      g.lineTo(...knee);
      g.lineTo(...ankle);
      g.stroke();
    }
    blit(g, foot(far), ankle[0], ankle[1] + 0.6, 1, false, 1, f.up * 0.24);
  }

  function stand(
    g: Ctx,
    w: ReturnType<typeof walkerOf>,
    st: string,
    t: number,
    dt: number,
  ) {
    const since = doing(w, st, t),
      peck = hold(w, "peck", st === "peck" ? 1 : 0, dt, 12),
      // Two quick dabs, a look up, two more.
      dab =
        peck *
        Math.max(0, Math.sin(since * 11)) *
        (since % 1.7 < 1.15 ? 1 : 0.25),
      bend = peck * 0.5 + dab * 0.5,
      go = w.go,
      // The head holds still over the ground, then darts on.
      u = (w.stride * 2) % 1,
      held = u < 0.68 ? 1 - (u / 0.68) * 2 : ((u - 0.68) / 0.32) * 2 - 1,
      thrust = go * held * 1.9,
      // Now and then it fluffs itself up and shakes.
      fluff = st === "idle" ? swell((since + 0.4) % 3.1, 1.3, 0.75, 0.2) : 0,
      shake = fluff * Math.sin(t * 34),
      // About to fly, or just down: low on its legs, the wings up.
      crouch = hold(w, "crouch", st === "crouch" ? 1 : 0, dt, 24),
      hips: Pt = [
        0,
        -10 +
          go * Math.abs(Math.sin(w.stride * Math.PI * 2)) * -0.5 +
          crouch * 2,
      ],
      tilt = bend * 0.62 - fluff * 0.08 + go * 0.03 - crouch * 0.22,
      turn = (x: number, y: number): Pt => [
        hips[0] + x * Math.cos(tilt) - y * Math.sin(tilt),
        hips[1] + x * Math.sin(tilt) + y * Math.cos(tilt),
      ];
    leg(g, [hips[0] + 2, hips[1] + 4.6], w.feet[0], true);
    leg(g, [hips[0] - 0.4, hips[1] + 5.2], w.feet[1], false);
    const raised = (far: boolean) => {
      if (crouch < 0.04) return;
      g.save();
      g.globalAlpha *= Math.min(1, crouch * 3);
      blit(g, wing(crouch * (far ? 0.9 : 1), far), far ? 1.6 : 1, -2);
      g.restore();
    };
    g.save();
    g.translate(...hips);
    g.rotate(tilt + shake * 0.05);
    raised(true);
    g.scale(1 + fluff * 0.05, 1 + fluff * 0.12 + Math.sin(t * 3) * 0.012);
    blit(g, body(), 0, 0);
    raised(false);
    g.restore();
    const root = turn(6.4 - bend * 0.6 + thrust * 0.3, -3.6 + bend * 2.2),
      at: Pt = [
        root[0] + 3 + bend * 3.2 + thrust - fluff * 0.8,
        root[1] - 5.8 + bend * 9.6 + dab * 3 + fluff * 1.4,
      ];
    reachTo(g, root, [at[0] - 0.6, at[1] + 1.4], 6, () =>
      blit(g, neck(), 0, 0),
    );
    g.save();
    g.translate(...at);
    g.rotate(bend * 0.85 + shake * 0.28);
    blit(g, head(), 0, 0);
    const shut = Math.max(swell(t % 3.3, 0, 0.18, 0.07), fluff);
    if (shut > 0.05) {
      g.globalAlpha *= Math.min(1, shut * 1.6);
      blit(g, lid(), 1, -0.9);
    }
    g.restore();
  }

  /** `st`: idle, walk, peck, crouch (before and after a flight) or fly,
   *  whose `t` is the time since it left the ground. */
  function pigeon(
    g: Ctx,
    st: string,
    t: number,
    x: number,
    y: number,
    s = 1,
    face = 1,
    who?: object,
  ) {
    g.save();
    g.translate(x, y);
    if (st === "fly") {
      g.scale(face * s * SIZE, s * SIZE);
      fly(g, t);
      g.restore();
      return;
    }
    const w = walkerOf(who, "pigeon"),
      k = s * SIZE,
      dt = walkOn(w, GAIT, t, x, y, face, k);
    g.scale(turned(w.turn) * k, k);
    g.lineCap = "round";
    g.lineJoin = "round";
    shadow(g, 0, 0, 10, 2.8, 0.28);
    stand(g, w, st, t, dt);
    g.restore();
  }

  function warm() {
    [body, neck, head, lid, flier].forEach((part) => part());
    for (const far of [false, true]) {
      foot(far);
      for (let i = 0; i < WING_FRAMES; i++) wingAt(i, far);
    }
  }
  return { pigeon, warm };
}
