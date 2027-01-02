import {
  doing,
  hold,
  swell,
  turned,
  walkers,
  walkOn,
  type GaitSpec,
} from "./gait";
import { reachTo, type Pt } from "./limb";
import { outline, PEN, type AnimalKit, type Brushes, type Ctx } from "./kit";
import { down, feather, plumage } from "./feathers";
import { riseThenThin } from "../../animation/fade-curves";

/**
 * The pond's mallards: the drake with his glossy green head, white ring,
 * chestnut breast and curled tail, the hen in streaked brown. They ride on
 * the water with the belly under it, wag their tails, shake their heads
 * dry, and tip up to dabble: the whole duck tips, head under and tail in
 * the air, and comes back. On land they waddle on orange webbed feet.
 */
const KINDS = {
  drake: {
    body: "#ddd9d2",
    flank: "#8d8a88",
    back: "#8a7f76",
    wing: "#a79d92",
    breast: "#8c4a2c",
    head: "#1f9a58",
    glow: "#7df0a4",
    deep: "#1c4f86",
    bill: "#f4cf3a",
    line: "#3a3432",
    eye: "#4a2c18",
  },
  hen: {
    body: "#c89a68",
    flank: "#80542f",
    back: "#8c5e38",
    wing: "#a87a4c",
    breast: "#b98350",
    head: "#c69a6a",
    glow: "#f2d6aa",
    deep: "#9a6a40",
    bill: "#ee9440",
    line: "#4c2f1c",
    eye: "#4a2c18",
  },
} as const;
type Kind = keyof typeof KINDS;

/** Its drawn size: the art here is a little larger than the bird. */
const SIZE = 0.9;

const GAIT: GaitSpec = {
  home: [
    [3.4, -1.6],
    [0.2, 0],
  ],
  beat: [0.5, 0],
  stride: 15,
  swing: 0.4,
  lift: 2.6,
};

export function makeDuck(K: AnimalKit, B: Brushes) {
  const { memo, blit, shadow, lt, dk, rgba } = K;
  const { bake, ell, soft, within, melt, eye, shut } = B;
  const walkerOf = walkers();

  /** The body, the waterline at y = 0: tail, belly, breast, folded wing. */
  const body = (kind: Kind) =>
    memo(`duck-body4:${kind}`, () =>
      bake(44, 29, 26, 19, (g) => {
        const C = KINDS[kind],
          drake = kind === "drake";
        // The tail: a fan of pointed feathers, and the drake's black curl.
        for (const [a, c] of [
          [0.16, dk(C.back, 0.2)],
          [0.3, drake ? "#efece6" : C.wing],
          [0.46, drake ? "#ffffff" : lt(C.wing, 0.2)],
        ] as const)
          feather(g, -13, -7.4, Math.PI + a, 11.6, 4.2, c, rgba(C.line, 0.9));
        if (drake) {
          within(
            g,
            outline([
              [-11, -11],
              [-17, -11.4],
              [-19, -9.4],
              [-17, -5.4],
              [-11, -3],
            ]),
            "#15131c",
            () => {
              g.fillStyle = "#2b2a36";
              g.fillRect(-30, -20, 30, 20);
              soft(g, -15, -10.4, 5, 1.6, "#6f7fb0", 0.7);
            },
          );
          for (const [c, w] of [
            ["#15131c", 1.5],
            ["#4a4d66", 0.5],
          ] as const) {
            g.strokeStyle = c;
            g.lineWidth = w;
            g.beginPath();
            g.moveTo(-15.4, -10.8);
            g.bezierCurveTo(-19.6, -12.4, -21.4, -15.6, -18.6, -16.4);
            g.bezierCurveTo(-16.6, -16.8, -16.2, -14.4, -17.8, -14.2);
            g.stroke();
          }
        }
        const shape = outline([
          [-17, -8.4],
          [-9, -13],
          [1, -14.2],
          [9, -12.4],
          [14.6, -7.6],
          [15.4, -1],
          [11.6, 5],
          [3, 7.6],
          [-7, 6.6],
          [-14, 1.4],
        ]);
        within(g, shape, C.line, () => {
          const gr = g.createLinearGradient(-3, -14, 1, 8);
          gr.addColorStop(0, lt(C.body, 0.28));
          gr.addColorStop(0.55, C.body);
          gr.addColorStop(1, dk(C.body, 0.2));
          g.fillStyle = gr;
          g.fillRect(-30, -30, 60, 60);
          if (drake) {
            // Fine grey lines across the flank, each a little broken.
            g.strokeStyle = rgba(C.flank, 0.5);
            g.lineWidth = 0.4;
            g.beginPath();
            for (let k = 0; k < 24; k++) {
              const x = -15 + k * 1.15;
              g.moveTo(x, -6 + (k % 3) * 0.4);
              g.quadraticCurveTo(x - 1.5, -1, x + 0.3, 5.6 - (k % 2));
            }
            g.stroke();
            soft(g, -4, -1.6, 12, 3, "#ffffff", 0.6);
          } else {
            plumage(g, {
              box: [-15, -11, 13, 5],
              step: 3,
              seed: 151,
              lie: (_x, y) => Math.PI + 0.1 - y * 0.02,
              c: (_x, _y, r) =>
                rgba(r < 0.5 ? C.flank : "#6d4527", 0.55 + r * 0.25),
              edge: rgba("#f3d7a8", 0.95),
              long: 3.9,
            });
          }
          // The breast swells forward: chestnut, scalloped.
          soft(g, 13.4, -4, 9.6, 12, C.breast, 1, -0.25);
          soft(g, 14, -5, 7.6, 10, C.breast, 1, -0.25);
          if (!drake) soft(g, 13, -2, 7, 8, lt(C.breast, 0.3), 0.5);
          plumage(g, {
            box: [7, -12, 15, 4],
            step: 2.2,
            seed: 161,
            lie: () => Math.PI - 0.5,
            c: (x, y, r) =>
              x > 8.4 + y * 0.1
                ? rgba(dk(C.breast, 0.35), 0.14 + r * 0.16)
                : null,
            edge: rgba(lt(C.breast, 0.55), 0.6),
            long: 2.9,
          });
          soft(g, 11, -10, 4, 3.4, lt(C.breast, 0.5), 0.55);
          // The underside, dim.
          soft(g, 0, 7, 19, 5.4, "#4c4668", 0.5);
        });
        // The folded wing: flight feathers crossing over the tail, the
        // blue speculum between two white bars, then the coverts.
        for (let k = 0; k < 4; k++)
          feather(
            g,
            -6 + k * 1.2,
            -4.8 - k * 1.1,
            Math.PI + 0.24 + k * 0.05,
            13.4 - k * 1.1,
            3,
            k % 2 ? dk(C.back, 0.3) : dk(C.back, 0.12),
            rgba("#fff3dc", 0.6),
          );
        const wing = outline([
          [8, -10.6],
          [9, -6.6],
          [5, -3.4],
          [-2.4, -2.8],
          [-9.4, -4.4],
          [-13.4, -7.8],
          [-8, -11.6],
          [0.6, -13.2],
        ]);
        within(
          g,
          wing,
          C.line,
          () => {
            const gr = g.createLinearGradient(0, -13, 0, -3);
            gr.addColorStop(0, lt(C.wing, 0.3));
            gr.addColorStop(1, dk(C.wing, 0.12));
            g.fillStyle = gr;
            g.fillRect(-30, -30, 60, 60);
            plumage(g, {
              box: [-11, -13, 8, -5],
              step: 2.6,
              seed: 171,
              lie: () => Math.PI + 0.2,
              c: (_x, _y, r) =>
                rgba(r < 0.5 ? C.back : lt(C.wing, 0.25), drake ? 0.4 : 0.7),
              edge: rgba(drake ? "#f4efe6" : "#f6ddb2", 0.75),
              long: 4,
            });
            // The speculum.
            g.lineCap = "butt";
            for (const [c, w] of [
              ["#ffffff", 3.2],
              ["#2b3f9e", 1.9],
            ] as const) {
              g.strokeStyle = c;
              g.lineWidth = w;
              g.beginPath();
              g.moveTo(-9.6, -5.4);
              g.quadraticCurveTo(-3.6, -3.6, 1.6, -4.6);
              g.stroke();
            }
            g.lineCap = "round";
            soft(g, -4.6, -4.6, 3.6, 0.9, "#6fa8ff", 0.95, 0.2);
            soft(g, 1, -12.6, 9, 2, "#ffffff", 0.6, -0.04);
          },
          PEN * 0.9,
        );
        // Light along the top of the back.
        soft(g, 4, -13, 6, 1.4, "#ffffff", 0.35);
      }),
    );

  /** The neck: 8 units from the breast (0, 0) up to the head. */
  const neck = (kind: Kind) =>
    memo(`duck-neck4:${kind}`, () =>
      bake(18, 20, 9, 7, (g) => {
        const C = KINDS[kind],
          drake = kind === "drake";
        within(
          g,
          outline([
            [-6, -3.6],
            [-4, 1.4],
            [-3.4, 5],
            [-3.6, 10],
            [3.8, 10],
            [3.8, 5],
            [5, 1],
            [6.4, -2.6],
            [0, -5.4],
          ]),
          C.line,
          () => {
            g.fillStyle = C.head;
            g.fillRect(-12, -12, 30, 30);
            if (drake) {
              g.fillStyle = C.breast;
              g.fillRect(-12, -12, 30, 12.6);
              soft(g, 0, -1, 8, 2.4, lt(C.breast, 0.35), 0.5);
              // The white ring, following the round of the neck.
              g.strokeStyle = "#ffffff";
              g.lineWidth = 1.7;
              g.beginPath();
              g.moveTo(-6, 1.6);
              g.quadraticCurveTo(0, 0.2, 6, 1.6);
              g.stroke();
              soft(g, 2.6, 6, 2, 5, C.glow, 0.6);
            } else soft(g, 2.4, 4, 2.2, 7, C.glow, 0.7);
            soft(g, -3.4, 5, 2, 7, C.deep, 0.6);
            down(
              B,
              g,
              60,
              181,
              [-5, 2.6, 5, 10],
              () => -Math.PI / 2,
              (_x, _y, r) => (r < 0.5 ? rgba(C.deep, 0.5) : rgba(C.glow, 0.45)),
            );
            if (!drake)
              down(
                B,
                g,
                40,
                191,
                [-6, -5, 6, 4],
                () => -Math.PI / 2,
                (_x, _y, r) => (r < 0.6 ? rgba(C.flank, 0.6) : null),
              );
          },
        );
        melt(g, 0, -1, 0, -5);
      }),
    );

  const head = (kind: Kind) =>
    memo(`duck-head4:${kind}`, () =>
      bake(26, 19, 8.5, 9.5, (g) => {
        const C = KINDS[kind],
          drake = kind === "drake";
        // The bill: broad and flat at its end, its corner turned up in a
        // smile, a nail at the tip.
        within(
          g,
          outline([
            [3.6, 1.6],
            [8, 2.6],
            [13.4, 2.2],
            [14.6, 3],
            [12, 4.6],
            [6, 4.4],
            [3.4, 3.6],
          ]),
          dk(C.bill, 0.62),
          () => {
            g.fillStyle = dk(C.bill, 0.22);
            g.fillRect(0, -5, 20, 20);
          },
          PEN * 0.9,
        );
        within(
          g,
          outline([
            [3.2, -2.4],
            [7, -1.2],
            [11, 0.2],
            [14.8, 0.6],
            [15.6, 2],
            [13.4, 3],
            [8, 2.8],
            [3.6, 2.4],
          ]),
          dk(C.bill, 0.62),
          () => {
            const gr = g.createLinearGradient(0, -2, 0, 3);
            gr.addColorStop(0, lt(C.bill, 0.45));
            gr.addColorStop(1, dk(C.bill, 0.06));
            g.fillStyle = gr;
            g.fillRect(0, -5, 20, 20);
            if (!drake) soft(g, 8.6, 0, 3.4, 1.4, "#7a4220", 0.7, 0.2);
            soft(g, 15.4, 1.8, 1.6, 1.4, "#4a3a20", 0.85);
          },
          PEN * 0.9,
        );
        g.fillStyle = dk(C.bill, 0.6);
        ell(g, 7.4, -0.1, 0.75, 0.36, 0.3);
        g.fill();
        within(
          g,
          outline([
            [-6.2, 0.6],
            [-4.8, -5],
            [-0.4, -7.4],
            [4, -6],
            [6, -1.8],
            [5, 3],
            [1.4, 5.6],
            [-3.4, 5],
          ]),
          C.line,
          () => {
            const gr = g.createRadialGradient(-0.6, -4, 0.5, 0, -0.6, 8.4);
            gr.addColorStop(0, lt(C.head, drake ? 0.42 : 0.36));
            gr.addColorStop(0.5, C.head);
            gr.addColorStop(1, drake ? C.deep : dk(C.head, 0.1));
            g.fillStyle = gr;
            g.fillRect(-10, -10, 30, 30);
            if (drake) {
              // The gloss slides from green to violet on the cheek.
              soft(g, -3.4, 2.6, 4, 3, "#6a55c8", 0.6);
              soft(g, -0.4, -5.4, 3.6, 1.6, "#d4ffd8", 0.75, -0.1);
            } else {
              // A dark crown and eye line, a pale brow and cheek.
              soft(g, -0.6, -7, 6.4, 3, "#6b4326", 1);
              soft(g, 1, 2.4, 5, 2.8, "#f5dcb4", 0.8);
              soft(g, -2.4, -0.9, 4.4, 1, "#5a361c", 0.95, 0.06);
              soft(g, 4.4, -0.2, 2, 0.7, "#5a361c", 0.8, 0.2);
              soft(g, 1, -3.9, 4.6, 0.9, "#fff0d2", 0.8, 0.1);
            }
            down(
              B,
              g,
              70,
              201,
              [-6, -7, 5, 5],
              (x, y) => Math.atan2(y + 0.5, x - 5),
              (_x, _y, r) => (r < 0.5 ? rgba(C.deep, 0.4) : rgba(C.glow, 0.5)),
            );
          },
        );
      }),
    );
  const eyes = (open: boolean) =>
    memo(`duck-eye4:${open}`, () =>
      bake(8, 8, 4, 4, (g) => {
        if (open) eye(g, 0, 0, 1.9, 2.3, "#8a5a34", false);
        else {
          g.save();
          g.translate(0, 0.4);
          shut(g, 0, 0, 1.6, 0.8);
          g.restore();
        }
      }),
    );

  /** A webbed foot, flat on the ground, toes to +x. */
  const foot = (far: boolean) =>
    memo(`duck-foot4:${far}`, () =>
      bake(12, 7, 4, 4, (g) => {
        const c = far ? "#d97a2a" : "#ff9c3c";
        within(
          g,
          outline([
            [-1.2, -1.2],
            [2.4, -2],
            [6, -1.4],
            [5.6, 0],
            [6, 1],
            [2.6, 1.2],
            [-1, 0.4],
          ]),
          "#8f4616",
          () => {
            g.fillStyle = c;
            g.fillRect(-6, -6, 20, 20);
            g.strokeStyle = rgba("#8f4616", 0.6);
            g.lineWidth = 0.45;
            g.beginPath();
            g.moveTo(-0.6, -0.6);
            g.lineTo(5.4, -0.2);
            g.stroke();
            soft(g, 1.4, -1.6, 3.4, 0.9, "#ffffff", 0.45);
          },
          PEN * 0.9,
        );
      }),
    );
  function shank(g: Ctx, a: Pt, b: Pt, far: boolean, lean: number) {
    for (const [c, w] of [
      ["#8f4616", 1.7 + PEN * 1.8],
      [far ? "#d97a2a" : "#ff9c3c", 1.7],
    ] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(...a);
      g.lineTo(...b);
      g.stroke();
    }
    blit(g, foot(far), b[0], b[1], 1, false, 1, lean);
  }

  /** The bird above its feet: body, neck and head, the wag and the shake. */
  function bird(
    g: Ctx,
    kind: Kind,
    t: number,
    nod: number,
    shake: number,
    calm: number,
    /** Tipping up: how far its neck reaches down into the water. */
    dip = 0,
    /** Looking up at somebody: neck long, bill up. */
    gaze = 0,
  ) {
    const twist = shake * Math.sin(t * 32),
      wag = swell((t + 1.6) % 4.6, 0, 0.8, 0.2) * Math.sin(t * 30);
    g.save();
    g.rotate(wag * 0.018 + twist * 0.02);
    blit(g, body(kind), 0, 0);
    g.restore();
    const root: Pt = [10.4, -8.6],
      at: Pt = [
        12.4 + nod - shake * 1.6 + dip * 6 - gaze * 1.2,
        -21.4 + shake * 2 + calm * 0.4 + dip * 7 - gaze * 2.4,
      ];
    reachTo(g, root, [at[0] - 0.8, at[1] + 2.6], 8, () =>
      blit(g, neck(kind), 0, 0),
    );
    g.save();
    g.translate(...at);
    g.rotate(twist * 0.2 + nod * 0.03 - gaze * 0.24);
    blit(g, head(kind), 0, 0);
    const lid = Math.max(swell(t % 3.9, 0, 0.2, 0.08), shake);
    if (lid > 0.72) blit(g, eyes(false), 1.6, -1.9);
    else {
      g.save();
      g.translate(1.6, -1.9 + lid * 0.8);
      g.scale(1, 1 - lid);
      blit(g, eyes(true), 0, 0);
      g.restore();
    }
    g.restore();
  }

  /** `st`: swim, dabble, look (up at somebody; all three on the water, its
   *  line at y) or walk. */
  function duck(
    g: Ctx,
    kindName: string,
    st: string,
    t: number,
    x: number,
    y: number,
    s = 1,
    face = 1,
    moving = true,
    /** Its rings and wake: off where the water draws them itself. */
    stirs = true,
    who?: object,
  ) {
    const kind: Kind = kindName === "drake" ? "drake" : "hen",
      k = s * SIZE,
      w = walkerOf(who, `duck:${kind}`),
      dt = walkOn(w, GAIT, t, x, y, face, k),
      since = doing(w, st, t),
      tip = hold(w, "tip", st === "dabble" ? 1 : 0, dt, 6.5),
      gaze = hold(w, "gaze", st === "look" ? 1 : 0, dt, 5),
      // Up from a dabble it shakes the water off its head.
      shake = st === "swim" && w.changes > 1 ? swell(since, 0.45, 0.8, 0.2) : 0;
    if (st === "walk") {
      const beat = w.stride * Math.PI * 2,
        go = w.go,
        roll = Math.sin(beat) * 0.07 * go,
        rise = -11.4 - Math.abs(Math.cos(beat)) * 0.7 * go,
        [ff, nf] = w.feet;
      shadow(g, x, y, 15 * k, 4 * k, 0.28);
      g.save();
      g.translate(x, y);
      g.scale(turned(w.turn) * k, k);
      g.lineCap = g.lineJoin = "round";
      shank(g, [3.4, -5.4], [ff.x, ff.y - 0.8 - ff.up], true, ff.up * 0.2);
      shank(g, [0.4, -4.8], [nf.x, nf.y - 0.8 - nf.up], false, nf.up * 0.2);
      g.translate(0, rise);
      g.rotate(-0.1 + roll);
      bird(g, kind, t, Math.sin(beat * 2 - 0.7) * 1.1 * go, 0, 0);
      g.restore();
      return;
    }
    g.save();
    g.translate(x, y);
    g.scale(turned(w.turn) * k, k);
    g.lineCap = g.lineJoin = "round";
    if (stirs) {
      const ring = (t * 0.8) % 1;
      g.strokeStyle = `rgba(255,255,255,${0.45 * riseThenThin(ring)})`;
      g.lineWidth = 1.2;
      ell(g, 0, 1, 14 - tip * 5 + ring * 16, 4 + ring * 4);
      g.stroke();
      if (moving && tip < 0.3) {
        g.strokeStyle = "rgba(255,255,255,.35)";
        g.beginPath();
        g.moveTo(-14, 1);
        g.lineTo(-34, -3);
        g.moveTo(-14, 2);
        g.lineTo(-34, 6);
        g.stroke();
      }
    }
    // Its reflection, broken by the ripple it makes.
    soft(g, 1, 3.4, 17 - tip * 5, 3.6, dk(KINDS[kind].body, 0.45), 0.4);
    const bob = Math.sin(t * 2.2) * 0.7,
      // Where it meets the water, and how wide: tipped, further forward.
      // While its head goes under, as far as the head.
      back = tip * 6 - 16,
      front = 16 + tip * 0.8 + swell(tip, 0.05, 0.95, 0.4) * 16,
      mid = (back + front) / 2,
      half = (front - back) / 2;
    g.save();
    // Only what is above the water; its edge there is a shallow curve.
    g.beginPath();
    g.moveTo(-60, -60);
    g.lineTo(60, -60);
    g.lineTo(60, 0.6);
    g.lineTo(front, 0.6);
    g.quadraticCurveTo(mid, 4.4, back, 0.6);
    g.lineTo(-60, 0.6);
    g.closePath();
    g.clip();
    g.translate(0, bob);
    if (tip > 0.02) {
      // Tipping up: it turns on its breast until the head is under.
      const kick = Math.sin(t * 15) * 0.4 * tip;
      g.translate(3 * tip, 3.6 * tip);
      g.rotate(tip * 1.26 + Math.sin(t * 5) * 0.035 * tip);
      g.save();
      g.translate(-7.6, 4.6);
      g.rotate(2.2);
      for (const [dx, a, far] of [
        [-2.2, -0.2 - kick, true],
        [1.4, 0.24 + kick, false],
      ] as const) {
        g.save();
        g.translate(dx, 0);
        g.rotate(a);
        shank(g, [0, -1], [3.4, 0], far, 0);
        g.restore();
      }
      g.restore();
    }
    bird(
      g,
      kind,
      t,
      moving ? Math.sin(t * 4.4) * 0.8 : 0,
      shake,
      Math.sin(t * 1.3),
      tip,
      gaze,
    );
    g.restore();
    // The water laps up its side: a thin bright line, dim under it.
    g.strokeStyle = "rgba(255,255,255,.5)";
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(back, 0.8);
    g.quadraticCurveTo(mid, 4.8, front, 0.8);
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,.22)";
    g.beginPath();
    g.moveTo(mid - half * 0.7, 3.8);
    g.quadraticCurveTo(
      mid,
      6.2 + Math.sin(t * 2.2) * 0.4,
      mid + half * 0.7,
      3.8,
    );
    g.stroke();
    g.restore();
  }

  function warm() {
    for (const kind of Object.keys(KINDS) as Kind[]) {
      body(kind);
      neck(kind);
      head(kind);
    }
    for (const v of [true, false]) {
      eyes(v);
      foot(v);
    }
  }
  return { duck, warm };
}
