import { rim } from "./tree-line";
import { canvasDisplay } from "../canvas-fonts";
import { riseThenThin } from "../animation/fade-curves";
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

type Ctx = CanvasRenderingContext2D;
interface Sprite {
  c: HTMLCanvasElement;
  w: number;
  h: number;
  ax: number;
  ay: number;
}
/** What gfx.ts lends the animals. */
export interface AnimalKit {
  memo: <T>(k: string, fn: () => T) => T;
  blit: (
    g: Ctx,
    s: Sprite,
    x: number,
    y: number,
    k?: number,
    flip?: boolean,
    alpha?: number,
    rot?: number,
  ) => void;
  shadow: (
    g: Ctx,
    x: number,
    y: number,
    rx: number,
    ry: number,
    a?: number,
  ) => void;
  lt: (c: string, t: number) => string;
  dk: (c: string, t: number) => string;
  mix: (a: string, b: string, t: number) => string;
  rgba: (c: string, a: number) => string;
}

/** Baked animal parts are painted at 3x: they are small and seen up close. */
const RES = 3;

export function makeAnimals(K: AnimalKit) {
  const { memo, blit, shadow, lt, dk, mix, rgba } = K;
  function bake(
    w: number,
    h: number,
    ax: number,
    ay: number,
    fn: (g: Ctx) => void,
  ): Sprite {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * RES);
    c.height = Math.ceil(h * RES);
    const g = c.getContext("2d")!;
    g.scale(RES, RES);
    g.translate(ax, ay);
    g.lineJoin = "round";
    g.lineCap = "round";
    fn(g);
    return { c, w, h, ax, ay };
  }
  const ell = (
    g: Ctx,
    x: number,
    y: number,
    rx: number,
    ry: number,
    rot = 0,
  ) => {
    g.beginPath();
    g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  };
  const dot = (g: Ctx, x: number, y: number, r: number) => {
    g.beginPath();
    g.arc(x, y, Math.max(0.05, r), 0, Math.PI * 2);
  };
  /** The outline: the part's own colour taken deep toward the ink. */
  const ink = (c: string) => dk(c, 0.62);
  /** Fill the current path and outline it. */
  function fillLine(
    g: Ctx,
    fill: string | CanvasGradient,
    line: string,
    lw: number,
  ) {
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = line;
    g.lineWidth = lw;
    g.stroke();
  }
  /** Top-lit body gradient: lit on top, the colour, shaded below. */
  function topLit(g: Ctx, c: string, y0: number, y1: number, k = 1) {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, lt(c, 0.28 * k));
    gr.addColorStop(0.5, c);
    gr.addColorStop(1, dk(c, 0.22 * k));
    return gr;
  }
  /**
   * One glossy eye, as the pets have (pet-bodies.ts `eye`): dark, its
   * colour gleaming up from below, a lash line over it and two sparkles.
   */
  function eye(
    g: Ctx,
    x: number,
    y: number,
    rx: number,
    ry: number,
    iris: string,
    lash = true,
  ) {
    const gr = g.createLinearGradient(0, y - ry, 0, y + ry);
    gr.addColorStop(0, "#130e20");
    gr.addColorStop(0.5, "#241b38");
    gr.addColorStop(1, iris);
    g.fillStyle = gr;
    ell(g, x, y, rx, ry);
    g.fill();
    g.fillStyle = "rgba(12,8,22,.7)";
    ell(g, x, y - ry * 0.1, rx * 0.5, ry * 0.56);
    g.fill();
    if (lash) {
      g.strokeStyle = "#130e20";
      g.lineWidth = Math.max(0.45, rx * 0.34);
      g.beginPath();
      g.moveTo(x - rx * 1.05, y - ry * 0.12);
      g.quadraticCurveTo(x, y - ry * 1.36, x + rx * 1.05, y - ry * 0.12);
      g.stroke();
    }
    g.fillStyle = "#fff";
    dot(g, x + rx * 0.3, y - ry * 0.36, rx * 0.42);
    g.fill();
    g.globalAlpha *= 0.9;
    dot(g, x - rx * 0.34, y + ry * 0.4, rx * 0.17);
    g.fill();
    g.globalAlpha /= 0.9;
  }
  /** A closed eye: a happy arc with a lash. */
  function shut(g: Ctx, x: number, y: number, r: number, lw: number) {
    g.strokeStyle = "#2a1a14";
    g.lineWidth = lw;
    g.beginPath();
    g.arc(x, y - r * 0.4, r, 0.25, Math.PI - 0.25);
    g.stroke();
    g.beginPath();
    g.moveTo(x + r * 0.95, y + r * 0.1);
    g.lineTo(x + r * 1.35, y - r * 0.15);
    g.stroke();
  }
  /** A rosy cheek with a glint (pet-bodies.ts `blush`). */
  function blush(g: Ctx, x: number, y: number, s: number, c = "#ff8fa0") {
    g.fillStyle = rgba(c, 0.45);
    ell(g, x, y, 2.6 * s, 1.5 * s);
    g.fill();
    g.fillStyle = rgba(c, 0.45);
    ell(g, x, y, 1.5 * s, 0.85 * s);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.75)";
    dot(g, x + 0.8 * s, y - 0.45 * s, 0.35 * s);
    g.fill();
  }
  /** Little "v" marks of fur, the cartoon way. */
  function tufts(
    g: Ctx,
    pts: [number, number, number][],
    c: string,
    lw: number,
  ) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    for (const [x, y, a] of pts) {
      const ca = Math.cos(a),
        sa = Math.sin(a);
      g.moveTo(x - ca * 1.6 - sa * 1.1, y - sa * 1.6 + ca * 1.1);
      g.lineTo(x, y);
      g.lineTo(x + ca * 1.4 - sa * 1.3, y + sa * 1.4 + ca * 1.3);
    }
    g.stroke();
  }

  /* ================================================================ dogs */

  const BREEDS = {
    gold: {
      b: "#e8a94c",
      l: "#fbe0a8",
      d: "#b5762c",
      ear: "#c4822f",
      fluff: false,
      short: false,
      sock: "",
      iris: "#9a5a22",
    },
    black: {
      b: "#3a3442",
      l: "#d29a5c",
      d: "#211c27",
      ear: "#2a242f",
      fluff: false,
      short: false,
      sock: "#d29a5c",
      iris: "#a8703a",
    },
    cream: {
      b: "#f6ecdc",
      l: "#ffffff",
      d: "#d8c6aa",
      ear: "#ead6b8",
      fluff: true,
      short: false,
      sock: "",
      iris: "#8a5a32",
    },
    corgi: {
      b: "#f0a04a",
      l: "#fff6ea",
      d: "#c07028",
      ear: "#e08a38",
      fluff: false,
      short: true,
      sock: "#fff6ea",
      iris: "#8a4a1c",
    },
  };
  type Breed = (typeof BREEDS)["gold"];
  const breedOf = (k: string): Breed =>
    (BREEDS as Record<string, Breed>)[k] || BREEDS.gold;
  /** A dog's torso: a bean, deep at the chest, tucked at the belly. */
  function dogBean(g: Ctx) {
    g.beginPath();
    g.moveTo(-21, -3.5);
    g.bezierCurveTo(-21.5, -10.5, -14, -12.6, -6, -11.6);
    g.bezierCurveTo(3, -10.6, 11, -12.4, 16.5, -9.6);
    g.bezierCurveTo(22.5, -6.5, 24, 1.5, 19.5, 6.8);
    g.bezierCurveTo(15.5, 10.6, 8, 10.4, 2, 8.6);
    g.bezierCurveTo(-5, 9.8, -12, 10.4, -17, 8);
    g.bezierCurveTo(-21.6, 5.6, -21.4, 1, -21, -3.5);
    g.closePath();
  }
  /**
   * A dog's torso, baked per breed: fur lit on the back and shaded beneath,
   * the pale chest and belly (a corgi's white bib, the black dog's tan),
   * tufts of fur, a rim of light along the back and the cream dog's curls.
   */
  function dogTorso(breed: string) {
    const B = breedOf(breed);
    return memo(`dog-torso2:${breed}`, () =>
      bake(56, 34, 27, 17, (g) => {
        const line = ink(B.b);
        if (B.fluff) {
          // Curls round the edge, under the body's own outline.
          g.fillStyle = B.b;
          g.strokeStyle = line;
          g.lineWidth = 1.3;
          for (let i = 0; i < 12; i++) {
            const a = Math.PI * (0.95 + (i / 11) * 1.1);
            dot(g, Math.cos(a) * 19 + 1, Math.sin(a) * 10.5 - 0.5, 3.6);
            g.fill();
            g.stroke();
          }
        }
        dogBean(g);
        fillLine(g, topLit(g, B.b, -12, 10), line, 1.5);
        g.save();
        dogBean(g);
        g.clip();
        // The pale underside: chest and belly (corgi: a full white bib).
        g.fillStyle = B.l;
        if (breed === "corgi") {
          ell(g, 18, 3, 8.4, 10);
          g.fill();
          ell(g, 3, 9.6, 15, 4.6);
          g.fill();
        } else if (breed === "black") {
          ell(g, 17, 5, 5.5, 4.4);
          g.fill();
          ell(g, 2, 10, 10, 2.6);
          g.fill();
        } else {
          ell(g, 4, 9.2, 15, 4.2);
          g.fill();
          ell(g, 17, 4, 6, 6);
          g.globalAlpha = 0.7;
          g.fill();
          g.globalAlpha = 1;
        }
        // Shade underneath and toward the rump.
        g.fillStyle = rgba(dk(B.b, 0.5), 0.22);
        ell(g, -2, 13, 26, 6);
        g.fill();
        g.fillStyle = rgba(dk(B.b, 0.5), 0.16);
        ell(g, -21, 2, 6, 12);
        g.fill();
        // Fur: a few tufts across the coat, dark below, lit above.
        tufts(
          g,
          [
            [-12, -3, 0.2],
            [-4, -5, 0.1],
            [5, -4, 0.15],
            [-15, 3, 0.4],
            [-7, 2.6, 0.3],
          ],
          rgba(dk(B.b, 0.45), 0.55),
          0.7,
        );
        // The rim of light along the back.
        g.strokeStyle = rgba(lt(B.b, 0.7), 0.75);
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(-18, -7);
        g.bezierCurveTo(-13, -10.6, -4, -10.6, 2, -9.6);
        g.bezierCurveTo(8, -9, 12, -10.4, 15, -8.6);
        g.stroke();
        g.strokeStyle = "rgba(255,255,255,.5)";
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(-12, -9.4);
        g.quadraticCurveTo(-7, -10.4, -2, -9.8);
        g.stroke();
        g.restore();
        // Fur notches where the chest's ruff breaks the outline.
        g.strokeStyle = line;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(21.6, 2);
        g.lineTo(19.6, 3.2);
        g.moveTo(20.6, 5.2);
        g.lineTo(18.4, 5.8);
        g.moveTo(-20.4, 4.4);
        g.lineTo(-18.6, 3.6);
        g.stroke();
      }),
    );
  }
  /**
   * A dog's head, baked per breed and eye (open or blinking): the skull
   * lit from the top left, a corgi's blaze and white cheeks, the muzzle
   * with its nose, a glossy eye, a brow, blush and fur at the cheek.
   */
  function dogHead(breed: string, blink: boolean) {
    const B = breedOf(breed);
    return memo(`dog-head2:${breed}:${blink}`, () =>
      bake(44, 36, 16, 18, (g) => {
        const line = ink(B.b);
        if (B.fluff) {
          g.fillStyle = lt(B.b, 0.2);
          g.strokeStyle = line;
          g.lineWidth = 1.2;
          for (let i = 0; i < 6; i++) {
            const a = Math.PI * (1.05 + i * 0.2);
            dot(g, Math.cos(a) * 9.5, Math.sin(a) * 9.5, 3.4);
            g.fill();
            g.stroke();
          }
        }
        // The skull: round, a little wider at the cheek.
        const skull = () => {
          g.beginPath();
          g.moveTo(-10.4, -1);
          g.bezierCurveTo(-10.6, -8, -5, -11.4, 0.5, -11.2);
          g.bezierCurveTo(6.5, -11, 10.6, -7, 10.8, -1.5);
          g.bezierCurveTo(11, 5, 7, 10, 0, 10.2);
          g.bezierCurveTo(-6, 10.4, -10.2, 5.6, -10.4, -1);
          g.closePath();
        };
        skull();
        const hg = g.createRadialGradient(-3, -5, 1, 0, 0, 12);
        hg.addColorStop(0, lt(B.b, 0.32));
        hg.addColorStop(0.65, B.b);
        hg.addColorStop(1, dk(B.b, 0.14));
        fillLine(g, hg, line, 1.5);
        g.save();
        skull();
        g.clip();
        if (breed === "corgi" || breed === "gold") {
          // A pale blaze down the forehead into the cheek.
          g.fillStyle = rgba(B.l, breed === "corgi" ? 1 : 0.5);
          g.beginPath();
          g.moveTo(1.2, -12);
          g.quadraticCurveTo(3.4, -5, 7.5, 2);
          g.lineTo(12, 12);
          g.lineTo(-2, 12);
          g.quadraticCurveTo(-1, 3, -1, -12);
          g.fill();
        }
        if (breed === "corgi") {
          // White cheeks.
          g.fillStyle = B.l;
          ell(g, 2, 7.6, 8, 4.4);
          g.fill();
        }
        if (breed === "black") {
          g.fillStyle = B.l;
          ell(g, 6, 6.5, 6, 3.8);
          g.fill();
        }
        // Shade under the jaw, light on the crown.
        g.fillStyle = rgba(dk(B.b, 0.5), 0.2);
        ell(g, -4, 9.5, 10, 4);
        g.fill();
        g.strokeStyle = rgba(lt(B.b, 0.75), 0.75);
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(0, 0, 9.4, Math.PI * 1.08, Math.PI * 1.55);
        g.stroke();
        g.restore();
        // Fur at the back of the cheek.
        tufts(
          g,
          [
            [-8.6, 4.4, 2.2],
            [-6.6, 7.4, 2.5],
          ],
          line,
          0.9,
        );
        // The muzzle, pale, with its outline.
        const mz = () => {
          g.beginPath();
          g.moveTo(3, -1.6);
          g.bezierCurveTo(7, -3.6, 13.6, -3.4, 16, -0.6);
          g.bezierCurveTo(17.6, 1.6, 16, 4.8, 12, 5.4);
          g.bezierCurveTo(8, 6, 4, 5.6, 2.6, 3.2);
        };
        mz();
        g.fillStyle = topLit(
          g,
          dk(B.l, breed === "cream" ? 0.04 : 0.02),
          -3,
          6,
        );
        g.fill();
        g.strokeStyle = line;
        g.lineWidth = 1.3;
        g.stroke();
        // The mouth's line and a dimple.
        g.strokeStyle = rgba(line, 0.85);
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(14.6, 2.2);
        g.quadraticCurveTo(13.8, 4, 11.6, 4.1);
        g.quadraticCurveTo(10, 4.2, 9.2, 3.2);
        g.stroke();
        // Whisker dots.
        g.fillStyle = rgba(line, 0.5);
        for (const [wx, wy] of [
          [10.5, 1.2],
          [12, 0.6],
          [11.4, 2.2],
        ]) {
          dot(g, wx, wy, 0.35);
          g.fill();
        }
        // The nose: a soft triangle with a shine.
        g.beginPath();
        g.moveTo(13.4, -1.6);
        g.bezierCurveTo(15, -3.2, 18.2, -2.6, 18.2, -0.8);
        g.bezierCurveTo(18.2, 1, 16.4, 1.8, 15.4, 1.8);
        g.bezierCurveTo(14, 1.6, 12.8, 0, 13.4, -1.6);
        g.fillStyle = "#1e1822";
        g.fill();
        g.fillStyle = "rgba(255,255,255,.7)";
        ell(g, 15.6, -1.4, 1.1, 0.55, -0.2);
        g.fill();
        // The eye and its brow.
        if (blink) shut(g, 4.2, -2.6, 2.2, 1.1);
        else eye(g, 4.2, -3, 2.3, 2.9, B.iris);
        g.strokeStyle = breed === "black" ? B.l : rgba(line, 0.7);
        g.lineWidth = breed === "black" ? 1.6 : 0.8;
        g.beginPath();
        g.moveTo(2.2, -7.6);
        g.quadraticCurveTo(4.4, -8.6, 6.4, -7.4);
        g.stroke();
        blush(g, 7.4, 3.2, 0.9);
      }),
    );
  }
  /** One leg: upper and lower, an outline, a sock and a paw with toes. */
  function leg(
    g: Ctx,
    x0: number,
    y0: number,
    a1: number,
    l1: number,
    a2: number,
    l2: number,
    w: number,
    c: string,
    sock: string,
    line: string,
  ) {
    const x1 = x0 + Math.sin(a1) * l1,
      y1 = y0 + Math.cos(a1) * l1,
      x2 = x1 + Math.sin(a2) * l2,
      y2 = y1 + Math.cos(a2) * l2;
    // The outline starts below the body, so no ink shows inside it.
    const ox = x0 + (x1 - x0) * 0.45,
      oy = y0 + (y1 - y0) * 0.45;
    g.strokeStyle = line;
    g.lineWidth = w + 2.4;
    g.beginPath();
    g.moveTo(ox, oy);
    g.lineTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    if (sock) {
      g.strokeStyle = sock;
      g.lineWidth = w - 0.2;
      g.beginPath();
      g.moveTo(x1 + (x2 - x1) * 0.15, y1 + (y2 - y1) * 0.15);
      g.lineTo(x2, y2);
      g.stroke();
    }
    // The paw, a toe-split oval (baked per colour).
    blit(g, paw(sock || c, line, w), x2 + 1.4, y2 + 0.2);
  }
  /** A paw: an oval with its outline and two toe lines, baked per colour. */
  function paw(c: string, line: string, w: number) {
    return memo(`dog-paw:${c}:${line}:${w}`, () =>
      bake(w * 1.4 + 3, w * 0.9 + 3, w * 0.7 + 1.5, w * 0.45 + 1.5, (g) => {
        ell(g, 0, 0, w * 0.68, w * 0.44);
        fillLine(g, c, line, 1.1);
        g.strokeStyle = rgba(line, 0.75);
        g.lineWidth = 0.6;
        g.beginPath();
        g.moveTo(0.2, -0.8);
        g.lineTo(0.2, 0.6);
        g.moveTo(1.8, -0.6);
        g.lineTo(1.8, 0.6);
        g.stroke();
      }),
    );
  }
  /** state: walk | run | idle | sit | bark ; o: { look, pant, collar } */
  function dog(
    g: Ctx,
    breed: string,
    st: string,
    t: number,
    x: number,
    y: number,
    s = 1,
    face = 1,
    o: { look?: number; pant?: boolean; collar?: string } = {},
  ) {
    const B = breedOf(breed),
      sh = B.short ? 0.7 : 1,
      line = ink(B.b);
    const run = st === "run",
      walk = st === "walk" || run,
      sit = st === "sit",
      bark = st === "bark";
    const p = t * (run ? 15 : 9.5);
    const bob = walk
      ? -Math.abs(Math.sin(p)) * (run ? 3.2 : 1.6)
      : Math.sin(t * 2.4) * 0.5;
    shadow(g, x, y + 1, 30 * s, 7 * s, 0.3);
    g.save();
    g.translate(x, y);
    g.scale(face * s, s);
    g.lineCap = "round";
    g.lineJoin = "round";
    const hipY = -18 * sh,
      legL = 9 * sh,
      legW = 6.4;
    // backNear, frontNear, backFar, frontFar
    const gait = run
      ? [0, Math.PI, Math.PI, 0]
      : [0, Math.PI / 2, Math.PI, Math.PI * 1.5];
    const swing = (k: number) =>
      walk ? Math.sin(p + gait[k]) * (run ? 0.75 : 0.5) : 0;
    const lift = (k: number) =>
      walk ? Math.max(0, -Math.cos(p + gait[k])) * (run ? 0.5 : 0.3) : 0;
    const farC = dk(B.b, 0.18),
      farSock = B.sock ? dk(B.sock, 0.12) : "";
    if (!sit) {
      leg(
        g,
        -14,
        hipY + bob,
        swing(2) * 0.9,
        legL,
        swing(2) * 0.3 + 0.2 - lift(2),
        legL,
        legW,
        farC,
        farSock,
        line,
      );
      leg(
        g,
        13,
        hipY + bob,
        swing(3),
        legL,
        swing(3) * 0.2 - lift(3) * 1.2,
        legL,
        legW,
        farC,
        farSock,
        line,
      );
    }
    // The tail: a corgi's fluffy stub, a plume on the others.
    const wag =
      st === "idle" || sit || bark
        ? Math.sin(t * 13) * 0.55
        : Math.sin(p) * 0.25;
    g.save();
    g.translate(sit ? -16 : -20, (sit ? -10 : -25 * sh) + bob);
    g.rotate(-0.9 + wag);
    if (B.short) {
      g.beginPath();
      g.moveTo(-3, 1);
      g.bezierCurveTo(-5, -4, -3, -9, 1, -10);
      g.bezierCurveTo(4.6, -9, 5, -3, 3, 1.5);
      g.closePath();
      fillLine(g, topLit(g, B.b, -10, 2), line, 1.3);
      g.fillStyle = B.l;
      ell(g, 0.6, -8, 2, 1.8);
      g.fill();
    } else {
      const tail = () => {
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(-4, -10, 2, -17);
      };
      tail();
      g.strokeStyle = line;
      g.lineWidth = (B.fluff ? 8 : 5.5) + 2.4;
      g.stroke();
      g.strokeStyle = B.b;
      g.lineWidth = B.fluff ? 8 : 5.5;
      g.stroke();
      g.strokeStyle = rgba(lt(B.b, 0.6), 0.7);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-1.4, -3);
      g.quadraticCurveTo(-3.6, -9, 0.4, -14);
      g.stroke();
      if (breed === "black") {
        g.strokeStyle = B.l;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(1, -14.5);
        g.lineTo(2, -17);
        g.stroke();
      }
    }
    g.restore();
    // The body, breathing (sitting, it leans back on its haunch).
    g.save();
    if (sit) {
      g.translate(-8, -10);
      g.rotate(-0.65);
      g.translate(8, 10);
    }
    const by = (sit ? -16 : -24 * sh) + bob,
      breathe = 1 + Math.sin(t * 2.6) * 0.025;
    g.translate(0, by);
    g.scale(1, breathe);
    blit(g, dogTorso(breed), 0, 0);
    g.restore();
    if (sit) {
      // The haunch, the hind paw in front of it, and straight front legs.
      ell(g, -12, -7.5, 10, 7.6);
      fillLine(g, topLit(g, B.b, -15, 0), line, 1.4);
      g.strokeStyle = rgba(line, 0.6);
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(-12, -7, 6, Math.PI * 1.1, Math.PI * 1.75);
      g.stroke();
      ell(g, -5.5, -1.6, 6, 2.6);
      fillLine(g, B.sock || dk(B.b, 0.08), line, 1.1);
      leg(g, 8, -22, 0, 11, 0, 11, legW, B.b, B.sock, line);
      leg(g, 13, -22, -0.05, 11, 0, 11, legW, B.b, B.sock, line);
    } else {
      leg(
        g,
        -12,
        hipY + bob,
        swing(0) * 0.9,
        legL,
        swing(0) * 0.3 + 0.2 - lift(0),
        legL,
        legW,
        B.b,
        B.sock,
        line,
      );
      leg(
        g,
        15,
        hipY + bob,
        swing(1),
        legL,
        swing(1) * 0.2 - lift(1) * 1.2,
        legL,
        legW,
        B.b,
        B.sock,
        line,
      );
    }
    // The neck, then the head.
    const hx = sit ? 16 : 23,
      hy =
        (sit ? -40 : -37 * sh - 2) +
        bob * 0.6 +
        (walk ? Math.sin(p * 2) * 0.6 : Math.sin(t * 1.4) * 0.6);
    const nx = sit ? 8 : 12,
      ny = (sit ? -26 : -28 * sh) + bob;
    // Its outline starts clear of the body, so no ring shows on the chest.
    g.beginPath();
    g.moveTo(nx + (hx - 3 - nx) * 0.55, ny + (hy + 3 - ny) * 0.55);
    g.lineTo(hx - 3, hy + 3);
    g.strokeStyle = line;
    g.lineWidth = 15;
    g.stroke();
    g.beginPath();
    g.moveTo(nx, ny);
    g.lineTo(hx - 3, hy + 3);
    g.strokeStyle = B.b;
    g.lineWidth = 12.4;
    g.stroke();
    if (B.sock && breed === "corgi") {
      // The white bib runs up the throat.
      g.strokeStyle = B.l;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo((sit ? 8 : 12) + 4, (sit ? -24 : -26 * sh) + bob);
      g.lineTo(hx + 1, hy + 6);
      g.stroke();
    }
    g.save();
    g.translate(hx, hy);
    g.rotate(bark ? -0.25 : (o.look ?? 0));
    const earSw = walk
      ? Math.sin(p * 2 - 0.8) * 0.25
      : Math.sin(t * 3) * 0.06 + ((t * 1.3) % 5 < 0.15 ? 0.35 : 0);
    // The far ear.
    if (B.short) {
      g.save();
      g.translate(-4.5, -8);
      g.rotate(-0.35 + earSw * 0.4);
      cornerEar(g, dk(B.ear, 0.2), line, 0.8);
      g.restore();
    } else {
      g.save();
      g.translate(-4, -8);
      g.rotate(0.3 + earSw);
      ell(g, -2, 8, 4.5, 9);
      fillLine(g, dk(B.ear, 0.22), line, 1.2);
      g.restore();
    }
    // The near ear: a corgi's stands up from behind the skull.
    if (B.short) {
      g.save();
      g.translate(-1.5, -9);
      g.rotate(0.12 + earSw * 0.4);
      cornerEar(g, B.ear, line, 1);
      g.restore();
    }
    // The jaw (open when barking or panting), with the mouth and tongue.
    const jaw = bark
      ? 0.45 + Math.abs(Math.sin(t * 20)) * 0.2
      : o.pant
        ? 0.2
        : 0;
    if (jaw > 0.1) {
      g.fillStyle = "#5a1a2a";
      ell(g, 10, 4.2, 4.6, 2.4);
      g.fill();
    }
    g.save();
    g.translate(5, 4);
    g.rotate(jaw);
    g.beginPath();
    g.moveTo(0, -0.4);
    g.bezierCurveTo(3, 0.4, 7, 0, 9, -0.2);
    g.bezierCurveTo(9.4, 2, 7, 3.6, 4, 3.4);
    g.bezierCurveTo(1.4, 3.2, -0.4, 1.6, 0, -0.4);
    fillLine(g, dk(B.l, 0.08), line, 1.1);
    if (jaw > 0.1) {
      // The tongue: pink, a crease down the middle, a shine.
      g.beginPath();
      g.moveTo(3.4, 0.4);
      g.bezierCurveTo(3.4, 4.4, 4.6, 6.6, 6.4, 6.6);
      g.bezierCurveTo(8.2, 6.6, 8.6, 4, 8, 0.2);
      fillLine(g, "#ff7a90", "#a83a50", 0.8);
      g.strokeStyle = "#d24a66";
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(5.9, 1.6);
      g.lineTo(6.1, 4.6);
      g.stroke();
      g.fillStyle = "rgba(255,255,255,.55)";
      ell(g, 4.6, 3.4, 0.6, 1.1);
      g.fill();
    }
    g.restore();
    // The head, baked (dogHead): it blinks now and then.
    const blink = (t * 0.9 + x * 0.01) % 4 < 0.12;
    blit(g, dogHead(breed, blink), 0, 0);
    // A floppy ear hangs over the side of the head.
    if (!B.short) {
      g.save();
      g.translate(-2, -8);
      g.rotate(-0.1 + earSw);
      ell(g, -1, 8, 4.8, 9.5);
      fillLine(g, topLit(g, B.ear, -1, 17), line, 1.3);
      g.strokeStyle = rgba(lt(B.ear, 0.5), 0.6);
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(-3.2, 2);
      g.quadraticCurveTo(-4.4, 8, -2.6, 13.6);
      g.stroke();
      g.restore();
    }
    g.restore();
    // The collar and its tag.
    const col = o.collar || "#ef4f61";
    g.beginPath();
    g.moveTo(hx - 11, hy + 8);
    g.quadraticCurveTo(hx - 6, hy + 13, hx - 1, hy + 10);
    g.strokeStyle = ink(col);
    g.lineWidth = 4;
    g.stroke();
    g.strokeStyle = col;
    g.lineWidth = 2.5;
    g.stroke();
    g.strokeStyle = rgba(lt(col, 0.6), 0.8);
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(hx - 10, hy + 7.6);
    g.quadraticCurveTo(hx - 6, hy + 11.6, hx - 2, hy + 9.4);
    g.stroke();
    dot(g, hx - 5, hy + 14, 2.3);
    fillLine(g, "#ffd65b", "#8a5a10", 0.9);
    g.fillStyle = "rgba(255,255,255,.8)";
    dot(g, hx - 5.7, hy + 13.3, 0.7);
    g.fill();
    g.restore();
  }
  /** A corgi's big upright ear: outline, pink inside, a tuft of fur. */
  function cornerEar(g: Ctx, c: string, line: string, k: number) {
    g.beginPath();
    g.moveTo(-4.2, 1.5);
    g.bezierCurveTo(-4.4, -6, -2.6, -12.4, -0.4, -15);
    g.bezierCurveTo(2.6, -12, 5.6, -5, 5.4, 1);
    g.closePath();
    fillLine(g, topLit(g, c, -15, 2, 0.8), line, 1.3);
    if (k < 1) return;
    g.beginPath();
    g.moveTo(-2.2, 0.6);
    g.bezierCurveTo(-2.2, -5, -1.2, -9.6, -0.2, -11.4);
    g.bezierCurveTo(1.8, -9, 3.6, -4, 3.4, 0.4);
    g.closePath();
    g.fillStyle = "#ffb7a6";
    g.fill();
    g.strokeStyle = "#fff6ea";
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(-1.6, 0.4);
    g.lineTo(0.2, -3);
    g.moveTo(0.4, 0.6);
    g.lineTo(1.4, -2.6);
    g.moveTo(2.4, 0.4);
    g.lineTo(2.4, -2.2);
    g.stroke();
  }

  /* ================================================================= cat */

  const CAT_B = "#f2a556",
    CAT_D = "#c46a26",
    CAT_L = "#fff3e2";
  /** The loaf: a cat curled on the bench, its outline. */
  function catLoaf(g: Ctx) {
    g.beginPath();
    g.moveTo(-18, -4);
    g.bezierCurveTo(-19.5, -12, -12, -17.6, -2, -17.4);
    g.bezierCurveTo(8, -17.2, 14.6, -12.6, 14.6, -6);
    g.bezierCurveTo(14.6, -1.6, 11, 0.4, 4, 0.4);
    g.lineTo(-12, 0.4);
    g.bezierCurveTo(-16.4, 0.4, -18, -1.4, -18, -4);
    g.closePath();
  }
  /**
   * The ginger tabby's body, baked: lit from the top left, a cream belly,
   * tapered tabby stripes over the back, the curve of a hind leg, tufts,
   * and a front paw tucked in with its toes.
   */
  function catBody() {
    return memo("cat-body2", () =>
      bake(48, 26, 24, 20, (g) => {
        const line = ink(CAT_B);
        catLoaf(g);
        fillLine(g, topLit(g, CAT_B, -17, 0), line, 1.4);
        g.save();
        catLoaf(g);
        g.clip();
        g.fillStyle = CAT_L;
        ell(g, 3, 0.6, 11, 3.6);
        g.fill();
        // Tabby stripes: tapered, darker where they start on the spine.
        g.fillStyle = CAT_D;
        for (let k = 0; k < 6; k++) {
          const sx = -14 + k * 5.2,
            lean = -1 + k * 0.4;
          g.beginPath();
          g.moveTo(sx - 1.3, -18);
          g.quadraticCurveTo(
            sx + lean + 1.2,
            -13,
            sx + lean - 0.6,
            -8.6 + (k % 2) * 1.6,
          );
          g.quadraticCurveTo(sx + lean + 2.2, -13, sx + 1.4, -18);
          g.fill();
        }
        // The hind leg's curve, and shade underneath.
        g.strokeStyle = rgba(line, 0.75);
        g.lineWidth = 0.9;
        g.beginPath();
        g.arc(-9, -4.6, 6.4, Math.PI * 1.05, Math.PI * 1.85);
        g.stroke();
        g.fillStyle = rgba(dk(CAT_B, 0.5), 0.2);
        ell(g, -2, 3, 22, 4.4);
        g.fill();
        // A rim of light along the back.
        g.strokeStyle = rgba(lt(CAT_B, 0.75), 0.8);
        g.lineWidth = 1.3;
        g.beginPath();
        g.moveTo(-16, -9);
        g.bezierCurveTo(-13, -15.4, -5, -16.6, 2, -16.2);
        g.stroke();
        g.restore();
        tufts(
          g,
          [
            [-17.6, -6, 3.3],
            [14.3, -9, -0.2],
          ],
          line,
          0.9,
        );
        // The front paw tucked in, with its toes.
        g.beginPath();
        g.moveTo(5, -4.4);
        g.bezierCurveTo(12, -5.6, 19.6, -4.8, 19.8, -1.8);
        g.bezierCurveTo(20, 0.6, 16, 1, 10, 0.8);
        g.bezierCurveTo(6, 0.6, 4, -2.4, 5, -4.4);
        fillLine(g, topLit(g, CAT_L, -5, 1, 0.6), line, 1.2);
        g.strokeStyle = rgba(line, 0.7);
        g.lineWidth = 0.6;
        g.beginPath();
        for (const px of [15.6, 17.6]) {
          g.moveTo(px, -3.4);
          g.lineTo(px + 0.2, -1);
        }
        g.stroke();
      }),
    );
  }
  /**
   * The cat's head, awake (big green eyes with slit pupils) or asleep
   * (closed eyes, rosy), baked: pointed ears with pink insides and white
   * tufts, cheek fluff, the "M" on the forehead, a white muzzle, a pink
   * nose with a shine, its mouth and whiskers.
   */
  function catHead(awake: boolean) {
    return memo(`cat-head2:${awake}`, () =>
      bake(38, 34, 17, 18, (g) => {
        const line = ink(CAT_B);
        for (const [bx, tx, ty, ex, fx] of [
          [-7.6, -6.2, -15.6, 0, -0.6],
          [0.6, 5.4, -16, 7.8, 0],
        ]) {
          g.beginPath();
          g.moveTo(bx, -5);
          g.quadraticCurveTo(tx - 1, -11, tx, ty);
          g.quadraticCurveTo(tx + 3, -11, ex, -6);
          g.closePath();
          fillLine(g, topLit(g, CAT_B, ty, -5), line, 1.3);
          g.beginPath();
          g.moveTo(bx + 1.8, -5.6);
          g.quadraticCurveTo(tx - 0.2, -10.4, tx + 0.3, ty + 3.4);
          g.quadraticCurveTo(tx + 1.8, -10, ex - 1.8, -6.2);
          g.closePath();
          g.fillStyle = "#ffb3c0";
          g.fill();
          g.strokeStyle = "rgba(255,255,255,.9)";
          g.lineWidth = 0.6;
          g.beginPath();
          g.moveTo(tx + fx, -6.4);
          g.lineTo(tx + fx - 0.6, -9.6);
          g.moveTo(tx + fx + 1.4, -6.4);
          g.lineTo(tx + fx + 1.2, -9.2);
          g.stroke();
        }
        // The head, with fluff at the cheeks.
        const head = () => {
          g.beginPath();
          g.moveTo(-8.6, -1);
          g.bezierCurveTo(-8.6, -6.6, -4.6, -8.6, 0, -8.6);
          g.bezierCurveTo(4.8, -8.6, 9, -6.4, 9, -1);
          g.lineTo(10.4, 1.6);
          g.lineTo(8.8, 2.6);
          g.lineTo(9.6, 4.6);
          g.bezierCurveTo(7, 7.6, 3.6, 8, 0, 8);
          g.bezierCurveTo(-3.6, 8, -7, 7.4, -9.2, 4.6);
          g.lineTo(-8.2, 3);
          g.lineTo(-10, 1.6);
          g.closePath();
        };
        head();
        const hg = g.createRadialGradient(-2.6, -4, 0.6, 0, 0, 10);
        hg.addColorStop(0, lt(CAT_B, 0.34));
        hg.addColorStop(0.65, CAT_B);
        hg.addColorStop(1, dk(CAT_B, 0.14));
        fillLine(g, hg, line, 1.4);
        g.save();
        head();
        g.clip();
        g.fillStyle = CAT_L;
        ell(g, 0.6, 4.6, 6.4, 3.8);
        g.fill();
        // The "M" on the forehead and stripes at the cheek.
        g.strokeStyle = CAT_D;
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(-2.6, -5);
        g.lineTo(-2, -8.4);
        g.moveTo(0, -4.6);
        g.lineTo(0.2, -8.6);
        g.moveTo(2.4, -5);
        g.lineTo(2.2, -8.4);
        g.moveTo(-8.6, 0.6);
        g.lineTo(-6, 0.6);
        g.moveTo(-8.4, 2.6);
        g.lineTo(-6.2, 2.2);
        g.moveTo(8.8, 0.4);
        g.lineTo(6.6, 0.6);
        g.stroke();
        g.restore();
        if (awake) {
          for (const ex of [-3.2, 3.4]) {
            eye(g, ex, -1.4, 2.2, 2.6, "#7ae07a", true);
            g.fillStyle = "#130e20";
            ell(g, ex, -1.3, 0.55, 1.9);
            g.fill();
            g.fillStyle = "#fff";
            dot(g, ex + 0.7, -2.3, 0.8);
            g.fill();
          }
        } else {
          for (const ex of [-3.2, 3.4]) shut(g, ex, -0.6, 1.9, 0.9);
        }
        blush(g, -5.6, 2.8, 0.75);
        blush(g, 6, 2.8, 0.75);
        // Nose and mouth.
        g.beginPath();
        g.moveTo(-1, 2);
        g.lineTo(1.6, 2);
        g.lineTo(0.3, 3.4);
        g.closePath();
        fillLine(g, "#ff8a9a", "#b0485a", 0.6);
        g.fillStyle = "rgba(255,255,255,.75)";
        ell(g, 0, 2.4, 0.5, 0.3);
        g.fill();
        g.strokeStyle = "#7a3a2a";
        g.lineWidth = 0.6;
        g.beginPath();
        g.moveTo(0.3, 3.4);
        g.quadraticCurveTo(-0.6, 4.8, -1.8, 4.2);
        g.moveTo(0.3, 3.4);
        g.quadraticCurveTo(1.2, 4.8, 2.4, 4.2);
        g.stroke();
        // Whiskers, both sides.
        g.strokeStyle = "rgba(255,255,255,.9)";
        g.lineWidth = 0.45;
        g.beginPath();
        for (const sd of [-1, 1])
          for (const [dy, dx, ey] of [
            [3.2, 9, -0.6],
            [4.2, 8.6, 0.8],
          ]) {
            g.moveTo(sd * 4.2, dy);
            g.quadraticCurveTo(
              sd * (4.2 + dx * 0.6),
              dy + ey * 0.3 - 0.4,
              sd * (4.2 + dx),
              dy + ey,
            );
          }
        g.stroke();
      }),
    );
  }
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
  function cat(
    g: Ctx,
    st: string,
    t: number,
    x: number,
    y: number,
    s = 1,
    face = 1,
  ) {
    g.save();
    g.translate(x, y);
    g.scale(face * s, s);
    const br = 1 + Math.sin(t * 1.8) * 0.04,
      awake = st === "awake",
      line = ink(CAT_B);
    // The tail wraps round, ringed, flicking now and then.
    const flick =
      Math.sin(t * 2) * 0.2 + (t % 5 < 0.4 ? Math.sin(t * 30) * 0.2 : 0);
    const tail = () => {
      g.beginPath();
      g.moveTo(-15, -4);
      g.quadraticCurveTo(-5, 5.4, 11, 1.6 + flick * 6);
    };
    g.lineCap = "round";
    tail();
    g.strokeStyle = line;
    g.lineWidth = 7;
    g.stroke();
    g.strokeStyle = CAT_B;
    g.lineWidth = 4.6;
    g.stroke();
    g.lineCap = "butt";
    g.strokeStyle = CAT_D;
    g.setLineDash([2.2, 3]);
    g.lineDashOffset = -1;
    g.stroke();
    g.setLineDash([]);
    g.lineCap = "round";
    g.strokeStyle = rgba(lt(CAT_B, 0.7), 0.7);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-12, -2);
    g.quadraticCurveTo(-4, 4, 6, 1.4 + flick * 4);
    g.stroke();
    // The body, breathing.
    g.save();
    g.translate(0, -8);
    g.scale(1, br);
    g.translate(0, 8);
    blit(g, catBody(), 0, 0);
    g.restore();
    const hy = awake ? -20 : -9,
      hx = 12;
    // An ear twitches now and then (the head lifts a touch).
    blit(g, catHead(awake), hx, hy - (t % 7 < 0.15 ? 0.6 : 0));
    if (!awake) {
      const k = (t * 0.6) % 1;
      blit(
        g,
        catZ(),
        hx + 10 + k * 8,
        hy - 10 - k * 16,
        0.6 + k * 0.45,
        false,
        riseThenThin(k),
      );
    }
    g.restore();
  }

  /* =============================================================== ducks */

  /** The duck's hull afloat (k scales it in). */
  function duckHull(g: Ctx, k = 1) {
    g.beginPath();
    g.moveTo(-18 * k, -9);
    g.quadraticCurveTo(-8, -16 * k, 6, -13 * k);
    g.quadraticCurveTo(15 * k, -11, 14 * k, -2);
    g.quadraticCurveTo(12 * k, 4, 0, 4);
    g.lineTo(-12 * k, 3);
    g.quadraticCurveTo(-18 * k, -2, -18 * k, -9);
    g.closePath();
  }
  /** A mallard's colours: the drake and the hen. */
  const DUCK = {
    drake: {
      body: "#e4e0d8",
      back: "#6e6a62",
      head: "#2a8a4a",
      sheen: "#3a5ad0",
      breast: "#7a3a24",
      bill: "#f2d03a",
    },
    hen: {
      body: "#b08254",
      back: "#7a5232",
      head: "#9a7048",
      sheen: "#9a7048",
      breast: "#a07040",
      bill: "#e8902a",
    },
  };
  /**
   * A duck afloat, baked once per kind: a hull with its outline, the
   * drake's grey flank fine-lined (vermiculated) and the hen's mottled
   * scallops, the folded wing with its blue speculum between white bars,
   * the drake's chestnut breast, white collar, black curled tail and glossy
   * green head with its sheen, and a glossy eye over a bill with its nail.
   */
  function duckArt(drake: boolean) {
    return memo(`duck3:${drake}`, () =>
      bake(58, 40, 24, 31, (g) => {
        const C = drake ? DUCK.drake : DUCK.hen,
          line = ink(C.back);
        if (drake) {
          // The black tail coverts and their curl, the white tail fan.
          g.beginPath();
          g.moveTo(-15, -6);
          g.lineTo(-22.6, -8.6);
          g.lineTo(-21.6, -5);
          g.lineTo(-15, -3);
          g.closePath();
          fillLine(g, "#f2f0ea", line, rim(1.1));
          g.beginPath();
          g.moveTo(-17, -10);
          g.quadraticCurveTo(-21, -12.6, -21, -9.6);
          g.lineTo(-15, -5);
          g.closePath();
          fillLine(g, "#1c1a24", "#0e0c14", rim(1));
          g.strokeStyle = "#1c1a24";
          g.lineWidth = rim(1.3);
          g.beginPath();
          g.arc(-19.4, -14.6, 1.9, Math.PI * 0.35, Math.PI * 1.9);
          g.stroke();
        } else {
          g.beginPath();
          g.moveTo(-15, -8);
          g.lineTo(-22, -9.6);
          g.lineTo(-20.6, -5.4);
          g.lineTo(-15, -3.6);
          g.closePath();
          fillLine(g, C.back, line, rim(1.1));
        }
        // The neck and head, one shape (owner, 8 Dec: the neck looked cut
        // off): both outlines first, then both fills over them, so no line
        // crosses where the neck meets the head. The neck runs on down
        // behind the body, which hides where it joins.
        const neck = () => {
          g.beginPath();
          g.moveTo(5.6, -6);
          g.lineTo(6.4, -12);
          g.quadraticCurveTo(8.8, -15.4, 8, -20);
          g.lineTo(15.4, -19.4);
          // Its front meets the breast inside the body's edge.
          g.quadraticCurveTo(12.6, -15, 13.6, -10.6);
          g.lineTo(12, -6);
          g.closePath();
        };
        const head = () => {
          g.beginPath();
          g.moveTo(6.4, -20);
          g.bezierCurveTo(6, -25.6, 10, -28, 13.4, -27.6);
          g.bezierCurveTo(17, -27.2, 18.6, -24.6, 18.4, -22.4);
          g.lineTo(18, -18.8);
          g.bezierCurveTo(15, -16.4, 8.4, -16.4, 6.4, -20);
          g.closePath();
        };
        g.strokeStyle = drake ? ink(C.head) : line;
        g.lineWidth = 2 * rim(1.2);
        neck();
        g.stroke();
        head();
        g.stroke();
        neck();
        g.fillStyle = topLit(g, C.head, -20, -10);
        g.fill();
        const hgr = g.createRadialGradient(10.6, -25, 0.6, 12.4, -22, 7.6);
        hgr.addColorStop(0, lt(C.head, drake ? 0.5 : 0.3));
        hgr.addColorStop(0.55, C.head);
        hgr.addColorStop(1, drake ? C.sheen : dk(C.head, 0.12));
        head();
        g.fillStyle = hgr;
        g.fill();
        duckHull(g);
        fillLine(g, topLit(g, C.body, -14, 4), line, rim(1.3));
        g.save();
        duckHull(g);
        g.clip();
        if (drake) {
          // Fine wavy lines over the grey flank.
          g.strokeStyle = "rgba(110,104,96,.45)";
          g.lineWidth = 0.45;
          g.beginPath();
          for (let r = 0; r < 7; r++) {
            const yy = -11 + r * 2;
            g.moveTo(-16, yy);
            for (let xx = -16; xx < 10; xx += 2)
              g.quadraticCurveTo(
                xx + 1,
                yy + (xx % 4 ? 0.7 : -0.7),
                xx + 2,
                yy,
              );
          }
          g.stroke();
        } else {
          // Mottled scallops: each feather dark in the middle, pale edged.
          for (let row = 0; row < 4; row++)
            for (let k = 0; k < 8; k++) {
              const fx = -15 + k * 4 + (row % 2) * 2,
                fy = -11 + row * 3.4,
                v = ((k * 7 + row * 3) % 5) / 5;
              g.fillStyle = `rgba(74,44,20,${0.3 + v * 0.3})`;
              ell(g, fx, fy + 0.5, 1 + v * 0.6, 0.8 + v * 0.4, v - 0.5);
              g.fill();
              g.strokeStyle = "rgba(240,212,160,.6)";
              g.lineWidth = 0.55;
              g.beginPath();
              g.arc(fx, fy, 2.2, 0.2, Math.PI - 0.2);
              g.stroke();
            }
        }
        // Darker at the waterline; light along the back.
        g.fillStyle = "rgba(20,40,60,.22)";
        g.fillRect(-20, -0.6, 40, 6);
        g.strokeStyle = rgba(lt(C.body, 0.7), 0.7);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(-14, -12.4);
        g.quadraticCurveTo(-6, -15.4, 4, -13.6);
        g.stroke();
        g.restore();
        if (drake) {
          // The chestnut breast with its scallops.
          g.beginPath();
          g.moveTo(5, -12.8);
          g.bezierCurveTo(12, -13, 15.4, -8, 14, -2.6);
          g.bezierCurveTo(12.6, 0.6, 8, -1, 6.6, -4);
          g.closePath();
          fillLine(g, topLit(g, C.breast, -13, 0), line, rim(1.1));
          g.strokeStyle = "rgba(255,190,150,.35)";
          g.lineWidth = 0.5;
          for (const [bx, by] of [
            [10, -9],
            [12, -6],
            [9.6, -5.4],
            [11.6, -10.6],
          ]) {
            g.beginPath();
            g.arc(bx, by, 1.4, 0.2, Math.PI - 0.2);
            g.stroke();
          }
        }
        // The folded wing: tertials with pale edges, then the speculum.
        g.beginPath();
        g.moveTo(5, -11.6);
        g.bezierCurveTo(0, -13.6, -9, -13.2, -15.6, -9.4);
        g.bezierCurveTo(-10, -6.2, -1, -5.6, 5, -7.4);
        g.closePath();
        fillLine(g, topLit(g, C.back, -13, -6), line, rim(1.1));
        g.strokeStyle = rgba(lt(C.back, 0.55), 0.7);
        g.lineWidth = 0.6;
        g.beginPath();
        for (let k = 0; k < 4; k++) {
          g.moveTo(-12 + k * 3.4, -11 + k * 0.2);
          g.quadraticCurveTo(-9 + k * 3.4, -9, -13 + k * 3.4, -7.6);
        }
        g.stroke();
        g.beginPath();
        g.moveTo(3, -8.4);
        g.quadraticCurveTo(-3, -6.2, -9, -7.6);
        g.lineTo(-8, -9.4);
        g.quadraticCurveTo(-3, -8.2, 3, -10);
        g.closePath();
        g.fillStyle = "#fff";
        g.fill();
        g.beginPath();
        g.moveTo(2.4, -8.8);
        g.quadraticCurveTo(-3, -7, -8, -8.2);
        g.lineTo(-7.4, -9.2);
        g.quadraticCurveTo(-3, -8.2, 2.4, -9.6);
        g.closePath();
        const sp = g.createLinearGradient(-8, 0, 3, 0);
        sp.addColorStop(0, "#5a3ad8");
        sp.addColorStop(1, "#3a8ae8");
        g.fillStyle = sp;
        g.fill();
        if (drake) {
          // The white collar round the neck, just above the breast.
          g.beginPath();
          g.moveTo(7, -13.6);
          g.quadraticCurveTo(10.6, -11.8, 14.4, -12.8);
          g.strokeStyle = ink(C.head);
          g.lineWidth = 1.6 + 2 * rim(0.6);
          g.stroke();
          g.strokeStyle = "#fff";
          g.lineWidth = 1.6;
          g.stroke();
        }
        if (drake) {
          g.save();
          head();
          g.clip();
          g.fillStyle = "rgba(120,90,230,.35)";
          ell(g, 8, -19, 4, 2.6);
          g.fill();
          g.restore();
        } else {
          // A dark crown, the pale brow and the dark eye-stripe.
          g.save();
          head();
          g.clip();
          g.fillStyle = "#6a4626";
          ell(g, 12, -28, 7, 3.4);
          g.fill();
          g.strokeStyle = "#e8cfa0";
          g.lineWidth = 1.1;
          g.beginPath();
          g.moveTo(8.6, -24.6);
          g.lineTo(17.6, -24.4);
          g.stroke();
          g.strokeStyle = "#4a2e16";
          g.lineWidth = 1.1;
          g.beginPath();
          g.moveTo(9, -22.4);
          g.lineTo(18, -22.6);
          g.stroke();
          g.restore();
        }
        g.fillStyle = "rgba(255,255,255,.55)";
        ell(g, 10.6, -25.8, 2.2, 1, -0.4);
        g.fill();
        // The bill: upper and lower, its nail and nostril.
        g.beginPath();
        g.moveTo(17.4, -21.4);
        g.quadraticCurveTo(22, -20.6, 23.6, -20.6);
        g.quadraticCurveTo(20, -18.8, 17, -19.4);
        g.closePath();
        fillLine(g, dk(C.bill, 0.25), ink(C.bill), rim(0.8));
        g.beginPath();
        g.moveTo(17.2, -23.6);
        g.quadraticCurveTo(25, -23.4, 24.2, -20.6);
        g.quadraticCurveTo(20, -20, 17.2, -21);
        g.closePath();
        fillLine(g, topLit(g, C.bill, -24, -20), ink(C.bill), rim(0.9));
        if (!drake) {
          g.fillStyle = "rgba(60,30,10,.4)";
          ell(g, 19.6, -22.2, 1.4, 0.6);
          g.fill();
        }
        g.fillStyle = dk(C.bill, 0.55);
        ell(g, 23.4, -21.6, 0.9, 0.75);
        g.fill();
        ell(g, 19.2, -22.4, 0.8, 0.4);
        g.fill();
        eye(g, 14.4, -23.4, 1.5, 1.8, drake ? "#5a3a1a" : "#6a4a2a", false);
      }),
    );
  }
  /**
   * A dabbling duck, upended (it was the whole duck turned on its side): the
   * rump and tail in the air, the flank and a wingtip showing, the rest
   * under the water. Its feet paddle live.
   */
  function duckDabble(drake: boolean) {
    return memo(`duck-dab3:${drake}`, () =>
      bake(40, 30, 22, 26, (g) => {
        const C = drake ? DUCK.drake : DUCK.hen,
          line = ink(C.back);
        // Tipped forward: the head under the water (+x), the rump and tail
        // up and back.
        g.rotate(0.5);
        // The tail, pointing up and back.
        g.beginPath();
        g.moveTo(-10, -4);
        g.lineTo(-17.6, -7.6);
        g.lineTo(-16.6, -3.2);
        g.lineTo(-10, -1);
        g.closePath();
        fillLine(g, drake ? "#f2f0ea" : C.back, line, rim(1.1));
        if (drake) {
          g.beginPath();
          g.moveTo(-12, -8.4);
          g.quadraticCurveTo(-16, -10, -16, -7);
          g.lineTo(-10, -2.6);
          g.closePath();
          fillLine(g, "#1c1a24", "#0e0c14", rim(1));
          g.strokeStyle = "#1c1a24";
          g.lineWidth = rim(1.3);
          g.beginPath();
          g.arc(-14.6, -12.4, 1.8, Math.PI * 0.35, Math.PI * 1.9);
          g.stroke();
        }
        const rump = () => {
          g.beginPath();
          g.moveTo(-12, -2);
          g.bezierCurveTo(-12, -9, -4, -12.4, 4, -11.4);
          g.bezierCurveTo(10, -10.6, 14, -6, 14, 0);
          g.lineTo(14, 8);
          g.lineTo(-12, 8);
          g.closePath();
        };
        rump();
        fillLine(g, topLit(g, C.body, -12, 6), line, rim(1.3));
        g.save();
        rump();
        g.clip();
        if (drake) {
          g.strokeStyle = "rgba(110,104,96,.45)";
          g.lineWidth = 0.45;
          g.beginPath();
          for (let r = 0; r < 7; r++) {
            const yy = -10 + r * 2.2;
            g.moveTo(-12, yy);
            for (let xx = -12; xx < 14; xx += 2)
              g.quadraticCurveTo(
                xx + 1,
                yy + (xx % 4 ? 0.7 : -0.7),
                xx + 2,
                yy,
              );
          }
          g.stroke();
        } else {
          for (let row = 0; row < 4; row++)
            for (let k = 0; k < 7; k++) {
              const fx = -10 + k * 3.8 + (row % 2) * 1.9,
                fy = -9 + row * 3.4;
              g.fillStyle = "rgba(74,44,20,.55)";
              ell(g, fx, fy + 0.5, 1.3, 1);
              g.fill();
              g.strokeStyle = "rgba(240,212,160,.6)";
              g.lineWidth = 0.5;
              g.beginPath();
              g.arc(fx, fy, 2, 0.2, Math.PI - 0.2);
              g.stroke();
            }
        }
        // The folded wing's tip and its blue speculum.
        g.beginPath();
        g.moveTo(10, -6);
        g.bezierCurveTo(4, -9, -4, -9, -9, -4.6);
        g.bezierCurveTo(-3, -2.4, 4, -2, 10, -3);
        g.closePath();
        fillLine(g, topLit(g, C.back, -9, -2), line, rim(1));
        g.fillStyle = "#3a6ae0";
        ell(g, 4, -4.4, 3.6, 0.9, -0.05);
        g.fill();
        g.strokeStyle = rgba(lt(C.body, 0.7), 0.7);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(-9, -7);
        g.quadraticCurveTo(-3, -11, 4, -10.4);
        g.stroke();
        g.restore();
      }),
    );
  }
  /** Webbed orange feet, paddling. */
  function duckFoot(g: Ctx, x: number, y: number, a: number) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -3.4);
    g.strokeStyle = "#a8501a";
    g.lineWidth = 1 + rim(0.8);
    g.stroke();
    g.strokeStyle = "#ff9a3a";
    g.lineWidth = 1;
    g.stroke();
    g.beginPath();
    g.moveTo(0, -3);
    g.lineTo(-2.6, -7);
    g.quadraticCurveTo(0, -6.2, 2.6, -7);
    g.closePath();
    fillLine(g, "#ff9a3a", "#a8501a", rim(0.8));
    g.restore();
  }
  function duck(
    g: Ctx,
    kind: string,
    st: string,
    t: number,
    x: number,
    y: number,
    s = 1,
    face = 1,
    moving = true,
    /** Its rings and wake: off where the water draws them itself. */
    stirs = true,
  ) {
    const drake = kind === "drake",
      dab = st === "dabble";
    g.save();
    g.translate(x, y);
    g.scale(face * s, s);
    if (stirs) {
      // Ripples.
      const k = (t * 0.8) % 1;
      g.strokeStyle = `rgba(255,255,255,${0.45 * riseThenThin(k)})`;
      g.lineWidth = 1.2;
      ell(g, 0, 1, (dab ? 9 : 14) + k * 16, 4 + k * 4);
      g.stroke();
      if (moving && !dab) {
        g.strokeStyle = "rgba(255,255,255,.35)";
        g.beginPath();
        g.moveTo(-14, 1);
        g.lineTo(-34, -3);
        g.moveTo(-14, 2);
        g.lineTo(-34, 6);
        g.stroke();
      }
    }
    const bob = Math.sin(t * 2.2) * 1;
    g.save();
    g.beginPath();
    g.rect(-60, -60, 120, 61.5);
    g.clip();
    g.translate(0, bob);
    if (dab) {
      // Upended: the rump in the air, feet paddling over it.
      const kick = Math.sin(t * 16) * 0.35;
      duckFoot(g, -3, -9, -0.75 + kick);
      duckFoot(g, 0.6, -9.6, -0.35 - kick);
      blit(g, duckDabble(drake), 0, 2);
    } else blit(g, duckArt(drake), 0, 0);
    g.restore();
    g.fillStyle = "rgba(255,255,255,.3)";
    ell(g, 0, 1.5, dab ? 12 : 17, 2.2);
    g.fill();
    g.restore();
  }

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
  ) {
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
    for (const breed of Object.keys(BREEDS))
      for (const blink of [false, true]) dogHead(breed, blink);
    for (const awake of [false, true]) catHead(awake);
    for (const drake of [false, true]) {
      duckArt(drake);
      duckDabble(drake);
    }
    for (const kind of Object.keys(BIRD_C)) {
      birdBody(kind);
      birdHead(kind);
      birdFlyBody(kind);
      for (const far of [false, true])
        for (let i = 0; i < WING_FRAMES; i++) wingFrameAt(kind, i, far);
    }
  }

  return {
    dog,
    cat,
    duck,
    bird,
    butterfly,
    fish,
    dragonfly,
    warmPoses,
    BREEDS,
  };
}
