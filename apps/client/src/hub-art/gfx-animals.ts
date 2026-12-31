import { makeBirdParts } from "./animals/bird-parts";
import { makeCat } from "./animals/cat";
import { makeCorgi } from "./animals/corgi";
import { makeBrushes, type AnimalKit, type Ctx } from "./animals/kit";
import { makeDuck } from "./animals/duck";
import { makePigeon } from "./animals/pigeon";
/**
 * The Plaza's animals (owner, 5 Dec 2026: "thêm nhiều chi tiết và chuyên
 * nghiệp hơn"): the corgi and the other dogs, the cat on the bench, the
 * ducks, the pigeons, sparrows and crows, perched and flying, the
 * butterflies, the koi and the dragonflies.
 *
 * Drawn in the champions' and pets' style (pets/pet-bodies.ts): every part
 * has an ink outline, light from the top left with a rim of light along the
 * back and a shade underneath, glossy eyes (the colour gleaming up from
 * below, a lash line and sparkles), blush on the mammals, and the small
 * marks that make an animal read at a glance: toes, fur tufts, a mallard's
 * fine-lined flank, a pigeon's wing bars, wing veins, koi scales.
 *
 * Cheap for the Plaza: whatever does not move is painted once into a 3x
 * canvas (`bake`, kept in GFX's cache, so `release` frees it too); only the
 * parts that move each frame are drawn live (legs, tails, ears, jaws,
 * wings, feet). The functions keep the signatures they had in gfx.ts, all
 * facing +x and standing on y = 0.
 */

export function makeAnimals(K: AnimalKit) {
  const { memo, blit, shadow, lt, dk, mix, rgba } = K;
  const B = makeBrushes(K);
  const { bake, ell, dot, ink, fillLine, topLit, eye } = B;
  const parts = makeBirdParts(K, B);
  const { duck, warm: warmDuck } = makeDuck(K, B);
  const { pigeon, warm: warmPigeon } = makePigeon(K, B, parts);
  const { cat, warm: warmCat } = makeCat(K, B);
  const { corgi, warm: warmCorgi } = makeCorgi(K, B);
  /* =============================================================== birds */

  const BIRD_C = {
    crow: {
      b: "#2e2c3c",
      l: "#4a4a66",
      w: "#22202e",
      beak: "#3a3a46",
      eye: "#6a6a8a",
      leg: "#2a2832",
    },
    pigeon: {
      b: "#9aa4ba",
      l: "#d4d0e0",
      w: "#b4bccc",
      beak: "#3a3a46",
      eye: "#ff9a3a",
      leg: "#e0707e",
    },
    sparrow: {
      b: "#9a6a3e",
      l: "#ecdcc0",
      w: "#7a4e28",
      beak: "#3e3430",
      eye: "#3a2a20",
      leg: "#c48a6a",
    },
  };
  type BirdKind = keyof typeof BIRD_C;
  const birdC = (k: string) => BIRD_C[(k in BIRD_C ? k : "pigeon") as BirdKind];
  /** A perched bird's body: plump at the chest, sloping to the tail. */
  function birdShape(g: Ctx) {
    g.beginPath();
    g.moveTo(7.4, -3);
    g.bezierCurveTo(9.6, 1.4, 6.6, 6, 0.6, 6.2);
    g.bezierCurveTo(-4.6, 6.4, -8.4, 4, -10.6, 1.4);
    g.lineTo(-9, -1.6);
    g.bezierCurveTo(-5, -5.2, 2, -7.4, 7.4, -3);
    g.closePath();
  }
  /**
   * A perched bird's body, baked per kind: a fanned tail (a pigeon's with
   * its dark band), the body lit on its back and shaded below with a pale
   * breast, the folded wing over long dark primaries (a pigeon's two black
   * bars, a sparrow's streaks and white bar, a crow's blue gloss) and a
   * pigeon's green-to-violet neck.
   */
  function birdBody(kind: string) {
    const C = birdC(kind);
    return memo(`bird-body2:${kind}`, () =>
      bake(42, 24, 23, 12, (g) => {
        const line = ink(C.b);
        // The tail: three feathers fanned.
        for (const [a, c] of [
          [0.2, dk(C.w, 0.25)],
          [-0.08, dk(C.w, 0.1)],
          [0.06, C.w],
        ] as const) {
          g.save();
          g.translate(-8, 1);
          g.rotate(a);
          g.beginPath();
          g.moveTo(0, -2.2);
          g.lineTo(-8.8, -1.8);
          g.quadraticCurveTo(-10.2, 0.5, -8.8, 2.8);
          g.lineTo(0, 2.2);
          g.closePath();
          fillLine(g, kind === "pigeon" ? "#8a92a6" : c, line, 0.9);
          if (kind === "pigeon") {
            g.fillStyle = "#3a4050";
            g.beginPath();
            g.moveTo(-7, -1.9);
            g.lineTo(-8.8, -1.8);
            g.quadraticCurveTo(-10.2, 0.5, -8.8, 2.8);
            g.lineTo(-7, 2.7);
            g.quadraticCurveTo(-7.8, 0.4, -7, -1.9);
            g.fill();
          }
          g.restore();
        }
        birdShape(g);
        fillLine(g, topLit(g, C.b, -7, 6), line, 1.1);
        g.save();
        birdShape(g);
        g.clip();
        // A pale breast toward the front.
        g.fillStyle = rgba(C.l, kind === "crow" ? 0.2 : 0.75);
        ell(g, 4.6, 3, 5, 4, 0.3);
        g.fill();
        if (kind === "pigeon") {
          // The neck's sheen, green into violet.
          const ng = g.createLinearGradient(2, -6, 8, 1);
          ng.addColorStop(0, "#6fcf8a");
          ng.addColorStop(0.5, "#5aa8a0");
          ng.addColorStop(1, "#b07ad8");
          g.fillStyle = ng;
          ell(g, 6, -3, 4, 3.6);
          g.fill();
        }
        if (kind === "crow") {
          g.fillStyle = "rgba(110,140,255,.25)";
          ell(g, 0, -4, 7, 2.4);
          g.fill();
        }
        g.fillStyle = rgba(dk(C.b, 0.5), 0.22);
        ell(g, -1, 7, 10, 3);
        g.fill();
        g.restore();
        // The folded wing: dark primaries, then the coverts.
        g.beginPath();
        g.moveTo(3, -3.6);
        g.quadraticCurveTo(-5, -4.6, -13.6, 0.6);
        g.quadraticCurveTo(-5, 3.6, 2.6, 2.4);
        g.closePath();
        fillLine(g, dk(C.w, kind === "pigeon" ? 0.45 : 0.3), line, 0.9);
        g.strokeStyle = rgba(lt(C.w, 0.4), 0.5);
        g.lineWidth = 0.5;
        g.beginPath();
        for (let k = 0; k < 3; k++) {
          g.moveTo(-2 - k * 3, 1.6 - k * 0.4);
          g.lineTo(-8 - k * 2, 0.4 + k * 0.3);
        }
        g.stroke();
        const wing = () => {
          g.beginPath();
          g.moveTo(4.4, -2.2);
          g.bezierCurveTo(3, -5, -4, -5.4, -8.6, -1.6);
          g.bezierCurveTo(-5, 1.8, 1.6, 2.6, 4.4, -2.2);
          g.closePath();
        };
        wing();
        fillLine(g, topLit(g, C.w, -5, 2), line, 0.9);
        g.save();
        wing();
        g.clip();
        for (let row = 0; row < 2; row++)
          for (let k = 0; k < 4; k++) {
            const fx = 2.2 - k * 2.6 - row * 1.2,
              fy = -2.6 + row * 2.2;
            g.strokeStyle = rgba(dk(C.w, 0.3), 0.55);
            g.lineWidth = 0.45;
            g.beginPath();
            g.arc(fx, fy, 1.5, 0.2, Math.PI - 0.2);
            g.stroke();
          }
        if (kind === "pigeon") {
          g.fillStyle = "#3a4050";
          g.beginPath();
          g.moveTo(-1.6, -4.6);
          g.lineTo(-0.2, -4.6);
          g.lineTo(-1.6, 2);
          g.lineTo(-3, 2);
          g.closePath();
          g.moveTo(-5, -3.6);
          g.lineTo(-3.6, -3.8);
          g.lineTo(-5, 1.6);
          g.lineTo(-6.4, 1.4);
          g.closePath();
          g.fill();
        }
        if (kind === "sparrow") {
          g.strokeStyle = "rgba(40,22,10,.7)";
          g.lineWidth = 0.8;
          g.beginPath();
          for (let k = 0; k < 4; k++) {
            g.moveTo(2 - k * 2.6, -4);
            g.lineTo(0 - k * 2.6, -1.4);
          }
          g.stroke();
          g.strokeStyle = "#fff6e6";
          g.lineWidth = 0.8;
          g.beginPath();
          g.moveTo(1.6, 0.4);
          g.quadraticCurveTo(-2, 1.2, -5.6, 0.2);
          g.stroke();
        }
        g.restore();
        // The sheen on its back.
        g.fillStyle = "rgba(255,255,255,.35)";
        ell(g, 1.5, -4.6, 3.6, 1, -0.1);
        g.fill();
      }),
    );
  }
  /**
   * A perched bird's head, baked per kind: round with its outline, an eye
   * with a ring and a glint (a pigeon's orange), a two-tone beak (a
   * pigeon's pale cere), a sparrow's grey crown, chestnut nape, white
   * cheek and black bib.
   */
  function birdHead(kind: string) {
    const C = birdC(kind);
    return memo(`bird-head2:${kind}`, () =>
      bake(22, 18, 8, 9, (g) => {
        const hc = kind === "pigeon" ? "#8a94aa" : C.b,
          line = ink(hc);
        // The beak first, under the head's outline.
        g.beginPath();
        g.moveTo(3, -1.6);
        g.quadraticCurveTo(6.6, -1.2, kind === "crow" ? 9 : 8, 0.2);
        g.lineTo(3, 0.6);
        g.closePath();
        fillLine(g, C.beak, ink(C.beak), 0.6);
        g.beginPath();
        g.moveTo(3, 0.6);
        g.lineTo(kind === "crow" ? 8.2 : 7.2, 0.4);
        g.quadraticCurveTo(5.4, 1.8, 3, 1.8);
        g.closePath();
        fillLine(g, dk(C.beak, 0.25), ink(C.beak), 0.6);
        dot(g, 0, 0, 4.4);
        const hg = g.createRadialGradient(-1.2, -1.8, 0.4, 0, 0, 4.6);
        hg.addColorStop(0, lt(hc, 0.36));
        hg.addColorStop(1, hc);
        fillLine(g, hg, line, 1);
        if (kind === "sparrow") {
          g.save();
          dot(g, 0, 0, 4.4);
          g.clip();
          g.fillStyle = "#8a8a94";
          ell(g, 0, -4, 4.4, 2.6);
          g.fill();
          g.fillStyle = "#8a4a22";
          ell(g, -3.6, -0.6, 2.2, 3.4);
          g.fill();
          g.fillStyle = "#f4ead6";
          ell(g, 0.6, 1.4, 2.6, 1.8);
          g.fill();
          g.fillStyle = "#231a14";
          ell(g, 2.4, 3.6, 2, 1.6);
          g.fill();
          g.restore();
        }
        if (kind === "pigeon") {
          g.fillStyle = "#f4f0ea";
          ell(g, 3.6, -1.4, 1.3, 0.8);
          g.fill();
        }
        // The eye: a ring, the iris, a pupil and a glint.
        g.fillStyle = kind === "pigeon" ? "#ffe0c0" : rgba("#ffffff", 0.35);
        dot(g, 1.2, -1.2, 1.7);
        g.fill();
        g.fillStyle = C.eye;
        dot(g, 1.3, -1.2, 1.25);
        g.fill();
        g.fillStyle = "#120e18";
        dot(g, 1.4, -1.2, 0.7);
        g.fill();
        g.fillStyle = "#fff";
        dot(g, 1.0, -1.65, 0.45);
        g.fill();
        g.fillStyle = "rgba(255,255,255,.4)";
        ell(g, -1.6, -2.6, 1.4, 0.7, -0.4);
        g.fill();
      }),
    );
  }
  /** A flying bird's body, head and tail, baked per kind. */
  function birdFlyBody(kind: string) {
    const C = birdC(kind);
    return memo(`bird-fly:${kind}`, () =>
      bake(42, 20, 21, 10, (g) => {
        const line = ink(C.b);
        // The tail fanned behind.
        g.beginPath();
        g.moveTo(-8, -1.6);
        g.lineTo(-17.6, -4.4);
        g.quadraticCurveTo(-19, 0, -17.6, 4);
        g.lineTo(-8, 1.6);
        g.closePath();
        fillLine(g, dk(C.w, 0.1), line, 0.9);
        g.strokeStyle = rgba(dk(C.w, 0.45), 0.7);
        g.lineWidth = 0.5;
        g.beginPath();
        g.moveTo(-9, 0);
        g.lineTo(-17.8, 0);
        g.moveTo(-9, -0.8);
        g.lineTo(-17, -2.6);
        g.moveTo(-9, 0.8);
        g.lineTo(-17, 2.6);
        g.stroke();
        if (kind === "pigeon") {
          g.fillStyle = "#3a4050";
          g.beginPath();
          g.moveTo(-15.6, -3.8);
          g.lineTo(-17.6, -4.4);
          g.quadraticCurveTo(-19, 0, -17.6, 4);
          g.lineTo(-15.6, 3.4);
          g.quadraticCurveTo(-16.6, 0, -15.6, -3.8);
          g.fill();
        }
        // The body, a teardrop.
        const body = () => {
          g.beginPath();
          g.moveTo(-10, 0);
          g.bezierCurveTo(-6, -5, 4, -5.4, 9, -2.4);
          g.bezierCurveTo(11, -1, 11, 2, 8, 3.4);
          g.bezierCurveTo(2, 5.6, -6, 4, -10, 0);
          g.closePath();
        };
        body();
        fillLine(g, topLit(g, C.b, -5, 5), line, 1);
        g.save();
        body();
        g.clip();
        g.fillStyle = rgba(C.l, kind === "crow" ? 0.2 : 0.7);
        ell(g, 3, 3.4, 6.6, 2.6);
        g.fill();
        if (kind === "pigeon") {
          g.fillStyle = "rgba(110,200,150,.6)";
          ell(g, 7, -0.6, 3, 2.6);
          g.fill();
        }
        g.restore();
        // The head, its beak and an eye.
        g.beginPath();
        g.moveTo(12.6, -2.4);
        g.lineTo(17.6, -0.8);
        g.lineTo(12.6, 0.8);
        g.closePath();
        fillLine(g, C.beak, ink(C.beak), 0.6);
        dot(g, 10.2, -1.2, 3.8);
        fillLine(
          g,
          topLit(g, kind === "pigeon" ? "#8a94aa" : C.b, -5, 3),
          line,
          1,
        );
        if (kind === "sparrow") {
          g.fillStyle = "#f4ead6";
          ell(g, 10.8, 0.4, 2, 1.4);
          g.fill();
        }
        g.fillStyle = C.eye;
        dot(g, 11.2, -2, 1.05);
        g.fill();
        g.fillStyle = "#120e18";
        dot(g, 11.3, -2, 0.6);
        g.fill();
        g.fillStyle = "#fff";
        dot(g, 11, -2.4, 0.4);
        g.fill();
      }),
    );
  }
  /**
   * One wing, up from the shoulder: broad coverts, then the primaries swept
   * back to a fingered tip. `k` is its height (1 up, negative down: the
   * wingbeat seen from the side); points are squashed, not the pen, so the
   * outline stays even through the beat.
   */
  function flyWing(
    g: Ctx,
    C: (typeof BIRD_C)["pigeon"],
    k: number,
    far: boolean,
  ) {
    const c = far ? dk(C.w, 0.22) : C.w,
      line = ink(C.b),
      tip = dk(c, C === BIRD_C.pigeon ? 0.55 : 0.32);
    const P = (pts: number[]) => {
      g.beginPath();
      g.moveTo(pts[0], pts[1] * k);
      for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1] * k);
      g.closePath();
    };
    // The outline of the whole wing: leading edge, fingers, trailing edge.
    const wing = [
      5, 0, 5.6, -5, 4.6, -10, 2, -15, -2.4, -19.4, -7.6, -22, -6.8, -19, -9.4,
      -19.2, -7.6, -16.4, -10, -15.8, -7.8, -13.2, -9.8, -12, -7.4, -9.8, -8.4,
      -7.4, -6.2, -5.6, -6.6, -2.4, -5, 0,
    ];
    P(wing);
    g.fillStyle = c;
    g.fill();
    // The primaries' dark ends, clipped to the wing.
    g.save();
    P(wing);
    g.clip();
    P([-11, -24, 2, -16, -1, -11, -12, -13]);
    g.fillStyle = tip;
    g.fill();
    // Coverts: a paler band at the shoulder with a scalloped edge.
    P([
      5.4, 0, 5.4, -6, 3.4, -9.6, -1, -10.4, -3, -8.4, -5, -8.6, -6, -5.4, -5.4,
      0,
    ]);
    g.fillStyle = lt(c, 0.18);
    g.fill();
    g.strokeStyle = rgba(dk(c, 0.4), 0.6);
    g.lineWidth = 0.45;
    g.beginPath();
    for (const [x0, y0, x1, y1] of [
      [-1, -11, -6.6, -14.4],
      [1, -12.6, -5, -17.6],
      [0, -9, -6.6, -9.8],
    ]) {
      g.moveTo(x0, y0 * k);
      g.lineTo(x1, y1 * k);
    }
    g.stroke();
    g.restore();
    P(wing);
    g.strokeStyle = line;
    g.lineWidth = 0.9;
    g.stroke();
  }
  /**
   * The wingbeat baked in WING_FRAMES heights from fully down to fully up:
   * a wing is drawn live in a dozen paths and a clip, and six birds of a
   * flock flap at once. At this size and about three beats a second the
   * steps don't show.
   */
  const WING_FRAMES = 10,
    WING_LO = -0.7;
  function wingFrame(kind: string, k: number, far: boolean) {
    const i = Math.round(
      ((Math.max(WING_LO, Math.min(1, k)) - WING_LO) / (1 - WING_LO)) *
        (WING_FRAMES - 1),
    );
    return wingFrameAt(kind, i, far);
  }
  /** The wingbeat's frame `i` (0: fully down, WING_FRAMES - 1: fully up). */
  function wingFrameAt(kind: string, i: number, far: boolean) {
    return memo(`bird-wing:${kind}:${far}:${i}`, () => {
      const kk = WING_LO + (i / (WING_FRAMES - 1)) * (1 - WING_LO);
      return bake(24, 48, 12, 24, (g) => flyWing(g, birdC(kind), kk, far));
    });
  }
  function bird(
    g: Ctx,
    kind: string,
    st: string,
    t: number,
    x: number,
    y: number,
    s = 1,
    face = 1,
    who?: object,
  ) {
    if (kind === "pigeon") return pigeon(g, st, t, x, y, s, face, who);
    const C = birdC(kind);
    g.save();
    g.translate(x, y);
    g.scale(face * s, s);
    if (st === "fly") {
      // The wingbeat: wings swing from over the back to under the belly.
      const a = Math.sin(t * 17);
      blit(g, wingFrame(kind, 0.25 + a * 0.75, true), -1, -1.6);
      blit(g, birdFlyBody(kind), 0, 0);
      blit(g, wingFrame(kind, 0.15 + a * 0.85, false), 0.6, -0.6);
    } else {
      const walk = st === "walk",
        peck = st === "peck",
        p = t * 10;
      shadow(g, 0, 1, 11, 3, 0.25);
      const step = walk ? Math.sin(p) * 2.5 : 0;
      // Legs with toes: an outline, then the colour.
      for (const [lx, d] of [
        [-2, step],
        [2, -step],
      ]) {
        const fx = lx + d * 0.4;
        g.beginPath();
        g.moveTo(lx, -6);
        g.lineTo(fx, 0);
        g.moveTo(fx - 1.6, 0.2);
        g.lineTo(fx + 2.4, 0.2);
        g.strokeStyle = ink(C.leg);
        g.lineWidth = 2.2;
        g.stroke();
        g.strokeStyle = C.leg;
        g.lineWidth = 1.1;
        g.stroke();
      }
      const tilt = peck ? Math.max(0, Math.sin(t * 8)) * 0.55 : 0;
      g.save();
      g.translate(0, -9);
      g.rotate(tilt);
      // The body and the head, baked; the head bobs as it walks.
      blit(g, birdBody(kind), 0, 0);
      const hb = walk ? ((p / Math.PI) % 1 < 0.5 ? 2.5 : -1) : 0;
      blit(g, birdHead(kind), 8 + hb, -6);
      g.restore();
    }
    g.restore();
  }

  /* ========================================================== butterflies */

  /** One side's wings, baked per colour: veins, a dark border with white spots, an eye-spot. */
  function butterflyWing(c: string) {
    return memo(`bfly-wing:${c}`, () =>
      bake(14, 16, 1, 8, (g) => {
        const pale = c.toLowerCase() === "#ffffff",
          edge = pale ? "#5a5a6a" : dk(c, 0.62),
          line = pale ? "#4a4a5a" : ink(c);
        const fore = () => {
          g.beginPath();
          g.moveTo(0, -0.6);
          g.bezierCurveTo(2, -6.6, 7, -8.2, 10.6, -7.2);
          g.bezierCurveTo(12, -6.4, 11.4, -3, 9.4, -1.4);
          g.bezierCurveTo(6, 0, 2.4, 0.2, 0, -0.6);
          g.closePath();
        };
        const hind = () => {
          g.beginPath();
          g.moveTo(0, 0.2);
          g.bezierCurveTo(3.6, -0.4, 8.2, 0.6, 8.4, 3.8);
          g.bezierCurveTo(8.4, 6.6, 5, 7.6, 3.2, 6.6);
          g.bezierCurveTo(1.4, 5.6, 0.4, 3, 0, 0.2);
          g.closePath();
        };
        for (const [shape, sc] of [
          [hind, lt(c, 0.05)],
          [fore, c],
        ] as const) {
          shape();
          const gr = g.createRadialGradient(0, 0, 0.5, 0, 0, 11);
          gr.addColorStop(0, lt(sc, 0.45));
          gr.addColorStop(0.6, sc);
          gr.addColorStop(1, dk(sc, 0.15));
          g.fillStyle = gr;
          g.fill();
          g.save();
          shape();
          g.clip();
          // The dark border with white spots.
          g.strokeStyle = edge;
          g.lineWidth = 2.6;
          shape();
          g.stroke();
          g.restore();
          shape();
          g.strokeStyle = line;
          g.lineWidth = 0.7;
          g.stroke();
        }
        g.fillStyle = "#fff";
        for (const [sx, sy, r] of [
          [10.4, -5.6, 0.55],
          [9.6, -2.8, 0.45],
          [7.6, -7.1, 0.45],
          [7, 5.4, 0.4],
          [4.6, 6.6, 0.35],
        ]) {
          dot(g, sx, sy, r);
          g.fill();
        }
        // Veins out from the body.
        g.strokeStyle = rgba(edge, 0.55);
        g.lineWidth = 0.35;
        g.beginPath();
        for (const [ex, ey] of [
          [9, -6.2],
          [9.8, -3.6],
          [7.4, -1.2],
          [6.6, 2],
          [6.4, 5.2],
          [3.6, 5.6],
        ]) {
          g.moveTo(0.4, 0);
          g.quadraticCurveTo(ex * 0.45, ey * 0.3, ex, ey);
        }
        g.stroke();
        // The eye-spot on the hind wing.
        g.fillStyle = edge;
        dot(g, 5.2, 3.2, 1.1);
        g.fill();
        g.fillStyle = pale ? "#ffd65b" : lt(c, 0.6);
        dot(g, 5.2, 3.2, 0.55);
        g.fill();
      }),
    );
  }
  const butterflyBody = () =>
    memo("bfly-body", () =>
      bake(8, 16, 4, 8, (g) => {
        // Antennae with clubbed tips.
        g.strokeStyle = "#2a2430";
        g.lineWidth = 0.45;
        g.beginPath();
        g.moveTo(-0.3, -3.6);
        g.quadraticCurveTo(-1.4, -6, -2.4, -7);
        g.moveTo(0.3, -3.6);
        g.quadraticCurveTo(1.4, -6, 2.4, -7);
        g.stroke();
        g.fillStyle = "#2a2430";
        dot(g, -2.4, -7, 0.55);
        g.fill();
        dot(g, 2.4, -7, 0.55);
        g.fill();
        // Head, a fuzzy thorax and a ringed abdomen.
        dot(g, 0, -3.4, 0.9);
        g.fill();
        ell(g, 0, -1.2, 1.25, 1.8);
        g.fill();
        ell(g, 0, 2.6, 0.9, 3);
        g.fill();
        g.strokeStyle = "rgba(255,255,255,.35)";
        g.lineWidth = 0.3;
        g.beginPath();
        for (const yy of [1.2, 2.6, 4]) {
          g.moveTo(-0.8, yy);
          g.lineTo(0.8, yy);
        }
        g.stroke();
        g.fillStyle = "rgba(255,255,255,.45)";
        ell(g, -0.4, -1.8, 0.4, 0.8);
        g.fill();
      }),
    );
  function butterfly(
    g: Ctx,
    t: number,
    x: number,
    y: number,
    c = "#ffb3d1",
    s = 1,
  ) {
    const f = Math.abs(Math.sin(t * 16));
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    shadow(g, 0, 18, 5, 1.6, 0.18);
    const w = butterflyWing(c);
    for (const sd of [-1, 1]) {
      g.save();
      g.scale(sd * (0.25 + f * 0.75), 1);
      blit(g, w, 0, 0);
      g.restore();
    }
    blit(g, butterflyBody(), 0, 0);
    g.restore();
  }

  /* ================================================================ fish */

  /** A koi's body outline, nose at +x. */
  function koiShape(g: Ctx) {
    g.beginPath();
    g.moveTo(11, 0);
    g.bezierCurveTo(11, -3.4, 6, -4.8, 0, -4.4);
    g.bezierCurveTo(-5, -4, -8, -2, -10, -0.6);
    g.lineTo(-10, 0.6);
    g.bezierCurveTo(-8, 2, -5, 4, 0, 4.4);
    g.bezierCurveTo(6, 4.8, 11, 3.4, 11, 0);
    g.closePath();
  }
  /** A koi's patches, by its colour: kohaku, ogon, orange with white. */
  function koiArt(c: string) {
    return memo(`koi:${c}`, () =>
      bake(30, 16, 13, 8, (g) => {
        const white = c.toLowerCase() === "#ffffff",
          base = white ? "#fbf6ee" : c,
          patch = white
            ? "#ff6a3a"
            : c.toLowerCase() === "#ffd65b"
              ? "#ff9a3a"
              : "#fff6ea",
          line = white ? "#8a5a4a" : ink(c);
        // The dorsal fin and the pectorals.
        g.beginPath();
        g.moveTo(4, -4.2);
        g.quadraticCurveTo(-1, -7.4, -5, -3.4);
        g.closePath();
        fillLine(g, rgba(white ? "#ffd0c0" : lt(c, 0.3), 0.85), line, 0.7);
        g.beginPath();
        g.moveTo(5, 3.6);
        g.quadraticCurveTo(3, 7, 0.6, 6.4);
        g.quadraticCurveTo(2, 4.8, 2.6, 3.6);
        g.closePath();
        fillLine(g, rgba(white ? "#ffd0c0" : lt(c, 0.3), 0.85), line, 0.7);
        koiShape(g);
        fillLine(g, topLit(g, base, -4.4, 4.4), line, 0.9);
        g.save();
        koiShape(g);
        g.clip();
        g.fillStyle = patch;
        ell(g, 3, -2.6, 4.4, 2.6, 0.2);
        g.fill();
        ell(g, -5, -1, 3, 2.4, -0.2);
        g.fill();
        // Scales: rows of small arcs.
        g.strokeStyle = rgba(dk(base, 0.4), 0.35);
        g.lineWidth = 0.35;
        g.beginPath();
        for (let r = 0; r < 3; r++)
          for (let k = 0; k < 6; k++) {
            const sx = -7 + k * 2.4 + (r % 2) * 1.2,
              sy = -2.4 + r * 2.2;
            g.moveTo(sx + 1, sy - 0.9);
            g.arc(sx, sy, 1.3, -0.8, 0.8);
          }
        g.stroke();
        g.fillStyle = "rgba(255,255,255,.55)";
        ell(g, 2, -2.8, 6, 0.9, -0.05);
        g.fill();
        g.restore();
        // A gill line, the eye and the barbels.
        g.strokeStyle = rgba(line, 0.7);
        g.lineWidth = 0.5;
        g.beginPath();
        g.arc(9.6, 0, 3.6, Math.PI * 0.75, Math.PI * 1.25);
        g.stroke();
        eye(g, 8.4, -1, 0.95, 1.05, "#3a2a2a", false);
        g.strokeStyle = line;
        g.lineWidth = 0.4;
        g.beginPath();
        g.moveTo(10.6, 0.8);
        g.quadraticCurveTo(12, 2, 11.6, 3);
        g.stroke();
      }),
    );
  }
  function fish(
    g: Ctx,
    t: number,
    x: number,
    y: number,
    a: number,
    c = "#ff8a3d",
    jump = 0,
  ) {
    g.save();
    g.translate(x, y - jump);
    g.rotate(a);
    const sw = Math.sin(t * 10) * 0.3;
    if (!jump) {
      // Under the water: a koi's shape, dim and blue with the depth.
      g.fillStyle = rgba(mix(c, "#0e4f6a", 0.72), 0.55);
      koiShape(g);
      g.fill();
      g.beginPath();
      g.moveTo(-9, 0);
      g.quadraticCurveTo(-13, -3 + sw * 5, -16, -4.6 + sw * 6);
      g.quadraticCurveTo(-14, sw * 6, -16, 4.6 + sw * 6);
      g.quadraticCurveTo(-13, 3 + sw * 5, -9, 0);
      g.fill();
      ell(g, 3, -4, 2.6, 1, -0.3);
      g.fill();
      ell(g, 3, 4, 2.6, 1, 0.3);
      g.fill();
    } else {
      // Leaping: the tail's fan swishes, the body baked (koiArt).
      const white = c.toLowerCase() === "#ffffff",
        line = white ? "#8a5a4a" : ink(c);
      g.beginPath();
      g.moveTo(-9, 0);
      g.quadraticCurveTo(-13, -2.6 + sw * 4, -17, -5.4 + sw * 6);
      g.quadraticCurveTo(-14.6, sw * 6, -17, 5.4 + sw * 6);
      g.quadraticCurveTo(-13, 2.6 + sw * 4, -9, 0);
      fillLine(g, rgba(white ? "#ffd8c8" : lt(c, 0.35), 0.9), line, 0.8);
      g.strokeStyle = rgba(line, 0.5);
      g.lineWidth = 0.4;
      g.beginPath();
      for (const e of [-3.6, 0, 3.6]) {
        g.moveTo(-10, 0);
        g.lineTo(-15.6, e + sw * 6);
      }
      g.stroke();
      blit(g, koiArt(c), 0, 0);
    }
    g.restore();
  }

  /* ========================================================== dragonflies */

  /** A dragonfly's body, baked per colour: big eyes, a thorax, a ringed abdomen. */
  function dragonBody(c: string) {
    return memo(`dragon:${c}`, () =>
      bake(22, 8, 14, 4, (g) => {
        const line = ink(c);
        // The abdomen: long, in rings.
        g.beginPath();
        g.moveTo(1, -0.9);
        g.lineTo(-12.4, -0.5);
        g.quadraticCurveTo(-13.4, 0, -12.4, 0.5);
        g.lineTo(1, 0.9);
        g.closePath();
        fillLine(g, topLit(g, c, -1, 1), line, 0.6);
        g.strokeStyle = dk(c, 0.5);
        g.lineWidth = 0.5;
        g.beginPath();
        for (let k = 0; k < 6; k++) {
          g.moveTo(-1.6 - k * 1.8, -0.8);
          g.lineTo(-1.6 - k * 1.8, 0.8);
        }
        g.stroke();
        // The thorax and the eyes.
        ell(g, 2.4, 0, 2.2, 1.5);
        fillLine(g, topLit(g, dk(c, 0.1), -1.5, 1.5), line, 0.6);
        dot(g, 5.2, -0.6, 1.4);
        fillLine(g, topLit(g, lt(c, 0.15), -2, 1), line, 0.5);
        dot(g, 5.4, 0.9, 1.1);
        fillLine(g, dk(c, 0.1), line, 0.5);
        g.fillStyle = "#fff";
        dot(g, 5.6, -1.1, 0.45);
        g.fill();
      }),
    );
  }
  /** One wing: clear, veined, a dark spot near the tip. */
  const dragonWing = () =>
    memo("dragon-wing", () =>
      bake(12, 4, 0.5, 2, (g) => {
        g.beginPath();
        g.moveTo(0, -0.4);
        g.bezierCurveTo(3, -1.8, 9, -1.8, 11, -0.6);
        g.bezierCurveTo(11.4, 0.4, 8, 1.2, 0, 0.6);
        g.closePath();
        g.fillStyle = "rgba(225,248,255,.6)";
        g.fill();
        g.strokeStyle = "rgba(90,130,150,.8)";
        g.lineWidth = 0.35;
        g.stroke();
        g.strokeStyle = "rgba(120,160,180,.55)";
        g.lineWidth = 0.25;
        g.beginPath();
        g.moveTo(0.6, -0.2);
        g.lineTo(10.4, -0.8);
        g.moveTo(3, -1.1);
        g.lineTo(3.4, 0.7);
        g.moveTo(6, -1.4);
        g.lineTo(6.2, 0.8);
        g.stroke();
        g.fillStyle = "rgba(40,40,60,.7)";
        ell(g, 9.4, -1, 0.8, 0.4);
        g.fill();
        g.fillStyle = "rgba(255,255,255,.6)";
        ell(g, 5, -0.8, 3, 0.25);
        g.fill();
      }),
    );
  /** A dragonfly hovering, facing +x (face -1 turns it). */
  function dragonfly(
    g: Ctx,
    t: number,
    x: number,
    y: number,
    face = 1,
    c = "#4fd0ff",
  ) {
    g.save();
    g.translate(x, y);
    g.scale(face, 1);
    // Four wings, a blur flickering up and down.
    const w = dragonWing(),
      f = 0.5 + 0.5 * Math.abs(Math.sin(t * 40 + x));
    for (const [wx, sd, r] of [
      [1.2, -1, -0.35],
      [1.2, 1, 0.35],
      [3, -1, -0.15],
      [3, 1, 0.15],
    ]) {
      g.save();
      g.translate(wx, 0);
      g.rotate(sd * (Math.PI / 2) + r);
      g.scale(0.78, 0.6 + f * 0.6);
      blit(g, w, 0, 0, 1, false, 0.6 + f * 0.4);
      g.restore();
    }
    blit(g, dragonBody(c), 0, 0);
    g.restore();
  }

  /**
   * Every pose an animal takes only now and then, baked now: a dog's blink,
   * the cat waking up, a duck upending, a bird's walk and peck, a flock's
   * flight and each frame of its wingbeat. Baked on first use, they landed
   * whenever that moment first came, long after the Plaza opened (a duck's
   * first dabble and a flock's first wingbeats, five canvases in one frame
   * on a return visit: main's full run 49104500856). Called while the Plaza
   * opens (plaza-scene.ts prep), with the ground. The parts every frame
   * draws (a swimming duck, a sleeping cat and its "z", whose font must
   * have loaded, a butterfly's wing in its scene colour) are baked by their
   * first frame anyway.
   */
  function warmPoses() {
    warmCorgi();
    warmCat();
    warmPigeon();
    warmDuck();
    for (const kind of Object.keys(BIRD_C)) {
      birdBody(kind);
      birdHead(kind);
      birdFlyBody(kind);
      for (const far of [false, true])
        for (let i = 0; i < WING_FRAMES; i++) wingFrameAt(kind, i, far);
    }
  }

  return {
    dog: corgi,
    cat,
    duck,
    bird,
    butterfly,
    fish,
    dragonfly,
    warmPoses,
  };
}
