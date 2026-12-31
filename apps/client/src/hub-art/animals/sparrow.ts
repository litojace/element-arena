import {
  doing,
  hold,
  swell,
  turned,
  walkers,
  walkOn,
  type GaitSpec,
} from "./gait";
import { BIRD_PEN, wingbeat, wingLift, type BirdParts } from "./bird-parts";
import { outline, type AnimalKit, type Brushes, type Ctx } from "./kit";
import type { Pt } from "./limb";
import { down, feather, plumage } from "./feathers";

/**
 * A house sparrow: a round buff body, a chestnut back streaked with dark, a
 * white bar on the wing, a grey cap, white cheeks, a black bib and a stout
 * bill. It hops, both feet at once, where a pigeon walks; it looks about in
 * quick turns, flicks its wings, fluffs into a ball, and flies in fast
 * beats.
 */
const BELLY = "#e6d7bd",
  BACK = "#a8683a",
  STREAK = "#4a2c1a",
  CAP = "#93929e",
  BIB = "#2b1d1c",
  LEG = "#d99a78",
  LINE = "#4b3022";

/** Its drawn size: the art here is a little larger than the bird. */
const SIZE = 0.92;
const BEAT = 24;

/** A hop: both feet leave the ground and land together. */
const GAIT: GaitSpec = {
  home: [
    [2.4, -1.2],
    [0.2, 0],
  ],
  beat: [0, 0],
  stride: 11,
  swing: 0.5,
  lift: 3.4,
};

export function makeSparrow(K: AnimalKit, B: Brushes, parts: BirdParts) {
  const { memo, blit, shadow, lt, dk, rgba } = K;
  const { bake, ell, dot, soft, eye, shut, fillLine } = B;
  const within: Brushes["within"] = (g, shape, line, paint, lw = BIRD_PEN) =>
    B.within(g, shape, line, paint, lw);
  const walkerOf = walkers();
  const { leg, warm: warmLegs } = parts.legs("sparrow", LEG, "#7a4632");
  const { wing, warm: warmWings } = parts.wings("sparrow", {
    base: BACK,
    tip: STREAK,
    edge: "#f0d9b4",
    line: LINE,
    bars: (g, P) => {
      for (const [c, x, w] of [
        ["#fff4e0", -2.4, 1.5],
        [STREAK, -0.6, 0.9],
      ] as const) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(...P(x, 0));
        g.quadraticCurveTo(...P(x + 0.8, -7), ...P(x + 2, -14));
        g.stroke();
      }
    },
  });

  /** The belly's buff, lit from above, with the chestnut back over it. */
  const coat = (g: Ctx, x0: number, x1: number) => {
    const gr = g.createLinearGradient(0, -7, 0, 7);
    gr.addColorStop(0, lt(BELLY, 0.45));
    gr.addColorStop(0.6, BELLY);
    gr.addColorStop(1, dk(BELLY, 0.2));
    g.fillStyle = gr;
    g.fillRect(-30, -30, 60, 60);
    down(
      B,
      g,
      130,
      207,
      [x0, -7, x1, 7],
      () => Math.PI * 0.86,
      (_x, _y, r) => (r < 0.45 ? rgba("#a98a64", 0.4) : rgba("#ffffff", 0.55)),
    );
  };

  /** The body with its folded wing and tail; the hips are at (0, 0). */
  const body = () =>
    memo("sparrow-body3", () =>
      bake(34, 24, 20, 13, (g) => {
        // A short tail, a little cocked.
        for (const [a, c] of [
          [-0.1, dk(BACK, 0.4)],
          [0.04, dk(BACK, 0.22)],
          [0.17, BACK],
        ] as const)
          feather(g, -6, 0.6, Math.PI + a, 11, 3.6, c, rgba("#f0d9b4", 0.7));
        within(
          g,
          outline([
            [-8.4, -0.4],
            [-5, -5.4],
            [0.6, -8],
            [6, -8.4],
            [9, -4],
            [8.6, 1.8],
            [4.4, 6],
            [-1.6, 6.2],
            [-6.4, 3.6],
          ]),
          LINE,
          () => {
            coat(g, -8, 10);
            patch(g, 8.2, -4.4, 3, 3.6, BIB, 0.3);
            soft(g, -3, -6, 9, 4.4, BACK, 0.9, -0.3);
            soft(g, 1, 7, 9, 2.6, "#7a5a48", 0.45);
          },
        );
        // The folded wing: long dark quills under chestnut coverts.
        for (let k = 0; k < 4; k++)
          feather(
            g,
            -2.4 + k * 0.5,
            1.6 - k * 0.9,
            Math.PI - 0.02 + k * 0.08,
            10.4 - k,
            2.4,
            k % 2 ? "#6b4128" : STREAK,
            rgba("#f0d9b4", 0.8),
          );
        within(
          g,
          outline([
            [4.8, -5],
            [5.8, -1.2],
            [2.6, 2.2],
            [-3, 2.4],
            [-8, 0],
            [-5, -3.8],
            [0, -6.2],
          ]),
          LINE,
          () => {
            const gr = g.createLinearGradient(0, -6, 0, 3);
            gr.addColorStop(0, lt(BACK, 0.3));
            gr.addColorStop(1, dk(BACK, 0.06));
            g.fillStyle = gr;
            g.fillRect(-20, -20, 40, 40);
            plumage(g, {
              box: [-8, -5, 5, 3],
              step: 2,
              seed: 15,
              lie: () => Math.PI + 0.12,
              c: (_x, _y, r) =>
                r < 0.36 ? rgba(STREAK, 0.8) : rgba("#e9b27c", 0.3),
              edge: rgba("#f3d3a6", 0.5),
            });
            // The white bar across it.
            g.lineCap = "round";
            for (const [c, w, x] of [
              [STREAK, 1.1, -1.6],
              ["#fff6e6", 1.5, -0.2],
            ] as const) {
              g.strokeStyle = c;
              g.lineWidth = w;
              g.beginPath();
              g.moveTo(x + 1.4, -4.2);
              g.quadraticCurveTo(x + 0.2, -1, x - 1.2, 2);
              g.stroke();
            }
            soft(g, 0.4, -5.2, 6, 1.6, "#ffffff", 0.45, -0.1);
          },
          BIRD_PEN * 0.9,
        );
      }),
    );

  /** A patch of colored down: whole in the middle, feathered at its rim. */
  const patch = (
    g: Ctx,
    x: number,
    y: number,
    rx: number,
    ry: number,
    c: string,
    rot: number,
  ) => {
    soft(g, x, y, rx * 1.35, ry * 1.35, c, 0.8, rot);
    g.fillStyle = c;
    ell(g, x, y, rx * 0.86, ry * 0.86, rot);
    g.fill();
  };

  /** The head, its middle at (0, 0): cap, cheek, bib and bill. */
  const head = () =>
    memo("sparrow-head3", () =>
      bake(19, 16, 7.5, 8, (g) => {
        // The bill: short, deep, and lit along the top.
        outline([
          [3.6, -1.6],
          [6.4, -0.9],
          [8.6, 0.9],
          [6.4, 2],
          [3.6, 2.4],
        ])(g);
        fillLine(g, "#5a4a46", "#2a1c1a", BIRD_PEN * 0.8);
        g.strokeStyle = "#a08e86";
        g.lineWidth = 0.45;
        g.beginPath();
        g.moveTo(5, -0.7);
        g.quadraticCurveTo(6.8, -0.3, 7.6, 0.5);
        g.stroke();
        g.strokeStyle = "#2a1c1a";
        g.lineWidth = 0.35;
        g.beginPath();
        g.moveTo(4.2, 0.9);
        g.lineTo(8, 0.95);
        g.stroke();
        within(
          g,
          outline([
            [-5.8, 0.6],
            [-4.6, -4.2],
            [-0.4, -6.2],
            [3.8, -4.4],
            [5.2, -0.2],
            [4, 4],
            [-0.4, 5.8],
            [-4.6, 4.4],
          ]),
          LINE,
          () => {
            g.fillStyle = "#fbf1de";
            g.fillRect(-10, -10, 20, 20);
            // Chestnut from behind the eye down the nape.
            patch(g, -5.6, 0.6, 3.2, 6.4, BACK, 0.1);
            patch(g, -2, -2, 4.6, 1.7, BACK, 0.06);
            // The cap.
            patch(g, 0.4, -5.8, 5.6, 3, CAP, 0.06);
            soft(g, -0.4, -5.6, 4.4, 1.6, "#ffffff", 0.6);
            // The bib, from the bill down.
            patch(g, 4, 4.4, 2.5, 2.7, BIB, 0);
            patch(g, 4, -0.9, 1.7, 0.9, BIB, 0.3);
            down(
              B,
              g,
              46,
              221,
              [-6, -6, 4, 5],
              (x, y) => Math.atan2(y, x - 4),
              (_x, y, r) =>
                r < 0.5
                  ? rgba(y < -2 ? "#5d5a66" : "#7a4a2a", 0.3)
                  : rgba("#ffffff", 0.45),
            );
          },
        );
        eye(g, 1.3, -1, 1.55, 1.7, "#7a4a2a", false);
        ell(g, -1.4, 2.2, 1.3, 0.8);
        g.fillStyle = rgba("#ff9c8a", 0.4);
        g.fill();
      }),
    );
  /** The lid, drawn over the eye in a blink. */
  const lid = () =>
    memo("sparrow-lid", () =>
      bake(6, 6, 3, 3, (g) => {
        dot(g, 0, 0, 1.9);
        g.fillStyle = "#ead7ba";
        g.fill();
        shut(g, 0, 0, 1.3, 0.55);
      }),
    );
  /** The body in flight: stretched out, the tail a short fan. */
  const flier = () =>
    memo("sparrow-flier3", () =>
      bake(40, 20, 19, 10, (g) => {
        for (const a of [-0.24, 0.24, -0.1, 0.1])
          feather(
            g,
            -6,
            0.2,
            Math.PI + a,
            11,
            3.4,
            a < 0 ? dk(BACK, 0.2) : BACK,
            rgba("#f0d9b4", 0.7),
          );
        within(
          g,
          outline([
            [-8.4, -0.4],
            [-3, -4.4],
            [4, -5.4],
            [9.6, -4],
            [11.6, -0.6],
            [9, 3.4],
            [3, 5.4],
            [-4, 3.6],
          ]),
          LINE,
          () => {
            coat(g, -8, 12);
            soft(g, 0, -5.6, 10, 3.6, BACK, 1);
          },
        );
        blit(g, head(), 11, -2.4);
      }),
    );

  function fly(g: Ctx, t: number) {
    const lift = wingLift(t, BEAT),
      // A smaller bird's wings: the same feathers, shorter.
      open = (k: number, far: boolean, x: number, y: number) => {
        g.save();
        g.translate(x, y + lift);
        g.scale(0.84, 0.8);
        blit(g, wing(k, far), 0, 0);
        g.restore();
      };
    open(wingbeat(t, BEAT, 0.25), true, 1.6, -2);
    blit(g, flier(), 0, lift);
    open(wingbeat(t, BEAT), false, 0.8, -0.8);
  }

  function stand(
    g: Ctx,
    w: ReturnType<typeof walkerOf>,
    st: string,
    t: number,
    dt: number,
  ) {
    const since = doing(w, st, t),
      idle = st === "idle",
      peck = hold(w, "peck", st === "peck" ? 1 : 0, dt, 14),
      // Three quick dabs, then a look round.
      dab =
        peck *
        Math.max(0, Math.sin(since * 12)) *
        (since % 1.5 < 1.3 ? 1 : 0.2),
      bend = peck * 0.72 + dab * 0.28,
      air = Math.max(w.feet[0].up, w.feet[1].up) / GAIT.lift,
      crouch = hold(w, "crouch", st === "crouch" ? 1 : 0, dt, 24),
      fluff = idle ? swell((since + 0.2) % 4.3, 2.4, 1, 0.22) : 0,
      flick = idle ? swell(since % 4.3, 0.9, 0.22, 0.09) : 0,
      // It looks about: a new way every so often, reached in a dart.
      look = hold(
        w,
        "look",
        idle ? [0, -0.26, 0.12, -0.1][Math.floor(since / 0.7) % 4] : 0,
        dt,
        22,
      ),
      raise = Math.max(crouch, flick * 0.45),
      hips: Pt = [0, -8.6 - air * 2.6 + crouch * 1.8 + fluff * 0.5],
      tilt = bend * 0.98 - air * 0.12 - crouch * 0.2,
      turn = (x: number, y: number): Pt => [
        hips[0] + x * Math.cos(tilt) - y * Math.sin(tilt),
        hips[1] + x * Math.sin(tilt) + y * Math.cos(tilt),
      ];
    leg(g, [hips[0] + 2.4, hips[1] + 4.4], w.feet[0], true);
    leg(g, [hips[0] + 0.2, hips[1] + 5], w.feet[1], false);
    const raised = (far: boolean) => {
      if (raise < 0.04) return;
      g.save();
      g.globalAlpha *= Math.min(1, raise * 3);
      g.translate(far ? 1.6 : 0.8, -2);
      g.scale(0.84, 0.8);
      blit(g, wing(raise * (far ? 0.9 : 1), far), 0, 0);
      g.restore();
    };
    g.save();
    g.translate(...hips);
    g.rotate(tilt + fluff * Math.sin(t * 36) * 0.05);
    raised(true);
    g.scale(1 + fluff * 0.08, 1 + fluff * 0.12 + Math.sin(t * 3.4) * 0.014);
    blit(g, body(), 0, 0);
    raised(false);
    g.restore();
    const at = turn(5.6 + bend * 4.6, -9.2 + fluff * 1.6 + bend * 1.7);
    g.save();
    g.translate(...at);
    g.rotate(tilt + look + fluff * Math.sin(t * 36) * 0.18);
    blit(g, head(), 0, 0);
    const blink = Math.max(swell(t % 2.7, 0, 0.16, 0.06), fluff);
    if (blink > 0.05) blit(g, lid(), 1.3, -1, 1, false, Math.min(1, blink));
    g.restore();
  }

  /** `st`: idle, walk, peck, crouch (before and after a flight) or fly. */
  function sparrow(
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
    const k = s * SIZE;
    if (st === "fly") {
      g.scale(face * k, k);
      fly(g, t);
    } else {
      const w = walkerOf(who, "sparrow"),
        dt = walkOn(w, GAIT, t, x, y, face, k);
      g.scale(turned(w.turn) * k, k);
      g.lineCap = "round";
      g.lineJoin = "round";
      shadow(g, 0, 0, 9, 2.6, 0.28);
      stand(g, w, st, t, dt);
    }
    g.restore();
  }

  function warm() {
    [body, head, lid, flier, warmLegs, warmWings].forEach((part) => part());
  }
  return { sparrow, warm };
}
