import { t } from "../i18n";
import { makeAnimals } from "./gfx-animals";
import { rim } from "./tree-line";
import { canvasBody, canvasDisplay } from "../canvas-fonts";
import { canvas2d } from "../app/canvas2d";
import { BATTLE_GROUND_FLAT, PLAZA_SHADOW_ALPHA } from "../ground";
/*
 * Procedural art for the hub (the Plaza and its countryside): buildings, trees
 * and props drawn on 2x canvases; the animals are in gfx-animals.ts.
 * Ported from the approved hub prototype
 * (docs/hub-redesign/prototype/app/art.js), keeping only what the Plaza
 * draws; the exports at the end are new.
 */
/** A baked picture: its 2x canvas, its size and anchor in 1x units, and
 * whatever its drawing returned (a house's windows and lamp, a sign's glow). */
type Sprite = {
  c: HTMLCanvasElement;
  w: number;
  h: number;
  ax: number;
  ay: number;
} & SpriteMeta;
/** What a sprite's drawing may hand back with it. */
type SpriteMeta = {
  win?: [number, number, number, number][];
  lamp?: [number, number];
  chimney?: [number, number] | null;
  glow?: [number, number];
};
/** How a house stands: its side wall runs `depth` to the right and back by
 * `slant` of that. Its shadow follows the same lines (plaza-still-shadows.ts). */
export const HOUSE_PLAN = { depth: 30, slant: 0.45 } as const;
/** A house's look (house()): everything has a default. */
type HouseOptions = {
  w?: number;
  wall?: string;
  roof?: string;
  hgt?: number;
  roofH?: number;
  door?: string;
  sd?: number;
  chimney?: boolean;
  sign?: { t: string; bg?: string; fg?: string } | null;
  windows?: number;
  shutters?: string;
  depth?: number;
  flowers?: boolean;
  doorH?: number;
};
/** A tree as tree() builds it: a pine, or a canopy on a trunk. */
type Tree =
  | { pine: Sprite; h: number; canopy?: undefined; trunk?: undefined }
  | { pine?: undefined; canopy: Sprite; trunk: Sprite; h: number };
/* ======================================================================
   ART: new procedural art for the Plaza (no legacy atlases).
   Soft toy-like shapes, light from the top left, gentle dark outlines.
   Static things are baked into 2x canvases; animals are drawn per frame.
   ====================================================================== */
const GFX = (() => {
  const R = 2;
  const h2r = (h: string) => {
    h = h.replace("#", "");
    if (h.length === 3) h = [...h].map((c) => c + c).join("");
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const mix = (a: string, b: string, t: number) => {
    const A = h2r(a),
      B = h2r(b);
    return (
      "#" +
      A.map((v, i) =>
        Math.max(0, Math.min(255, Math.round(v + (B[i] - v) * t)))
          .toString(16)
          .padStart(2, "0"),
      ).join("")
    );
  };
  const lt = (c: string, t: number) => mix(c, "#ffffff", t),
    dk = (c: string, t: number) => mix(c, "#1c1630", t);
  const rgba = (c: string, a: number) => {
    const [r, g, b] = h2r(c);
    return `rgba(${r},${g},${b},${a})`;
  };
  let seed = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const srand = (s: number) => {
    seed = Math.max(1, Math.floor(s) % 2147483646);
  };
  const cache = new Map<string, unknown>();
  /**
   * Sprites painted when the game is built (plaza/plaza-painted.ts,
   * docs/plaza-paint.md): key → how to make the painted one from its
   * picture. A key here is made from its picture, not drawn.
   */
  const painted = new Map<string, () => Sprite>();
  /** Build once per key. Each key is made by one builder, so what comes back is what it built. */
  const memo = <T>(k: string, fn: () => T): T => {
    if (!cache.has(k)) cache.set(k, (painted.get(k) ?? fn)());
    return cache.get(k) as T;
  };
  /**
   * Make these keys from their painted pictures from now on. A key already
   * built keeps what it has until the cache is released.
   */
  function usePainted(makers: ReadonlyMap<string, () => Sprite>) {
    for (const [k, make] of makers) painted.set(k, make);
  }
  /** What the cache holds now (the painter lists the Plaza's sprites). */
  const cached = () => [...cache.entries()];
  function sprite(
    w: number,
    h: number,
    ax: number,
    ay: number,
    fn: (g: CanvasRenderingContext2D) => SpriteMeta | void,
  ): Sprite {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * R);
    c.height = Math.ceil(h * R);
    const g = canvas2d(c, "sprite");
    g.scale(R, R);
    g.translate(ax, ay);
    g.lineJoin = "round";
    g.lineCap = "round";
    const meta = fn(g) || {};
    return { c, w, h, ax, ay, ...meta };
  }
  function blit(
    g: CanvasRenderingContext2D,
    s: Sprite,
    x: number,
    y: number,
    k = 1,
    flip = false,
    alpha = 1,
    rot = 0,
  ) {
    // A plain blit (most of a frame's, hundreds of them) needs no save and
    // restore: drawn straight at its place.
    if (!rot && !flip && alpha === 1) {
      g.drawImage(s.c, x - s.ax * k, y - s.ay * k, s.w * k, s.h * k);
      return;
    }
    g.save();
    g.translate(x, y);
    if (rot) g.rotate(rot);
    if (flip) g.scale(-1, 1);
    if (alpha !== 1) g.globalAlpha *= alpha;
    g.drawImage(s.c, -s.ax * k, -s.ay * k, s.w * k, s.h * k);
    g.restore();
  }
  // Ground shadows are drawn many times a frame (every prop and animal):
  // each size is painted once and then stamped (phase 6, phones).
  const shadows = new Map<string, Sprite>();
  /**
   * The shadow of a thing standing at (x, y): the sun is straight overhead,
   * as for the champions (owner, 21 Dec), so it is an ellipse centred under
   * the thing, as wide as what is above it, and as dark as a champion's
   * (`PLAZA_SHADOW_ALPHA`, plaza-ground-marks.ts): flat, with only its rim
   * softened so it lies on painted ground.
   */
  function shadow(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    rx: number,
    ry: number,
    a = PLAZA_SHADOW_ALPHA,
  ) {
    const RX = Math.max(1, Math.round(rx)),
      RY = Math.max(1, Math.round(ry)),
      A = Math.round(a * 100) / 100,
      key = `${RX}|${RY}|${A}`;
    let s = shadows.get(key);
    if (!s) {
      if (shadows.size > 800) shadows.clear();
      s = sprite(RX * 2, RY * 2, RX, RY, (c: CanvasRenderingContext2D) => {
        c.scale(1, RY / RX);
        const gr = c.createRadialGradient(0, 0, 0, 0, 0, RX);
        // Flat to near its rim, then a short fall to nothing: the
        // champion's crisp ellipse, eased by a couple of pixels.
        const flat = Math.max(0, 1 - 2.5 / RX);
        gr.addColorStop(0, `rgba(0,0,0,${A})`);
        gr.addColorStop(flat, `rgba(0,0,0,${A})`);
        gr.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = gr;
        c.beginPath();
        c.arc(0, 0, RX, 0, 7);
        c.fill();
      });
      shadows.set(key, s);
    }
    g.drawImage(s.c, x - RX, y - RY, RX * 2, RY * 2);
  }
  function ball(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    c: string,
    hl = 0.42,
  ) {
    const gr = g.createRadialGradient(
      x - r * 0.38,
      y - r * 0.42,
      r * 0.06,
      x,
      y,
      r * 1.08,
    );
    gr.addColorStop(0, lt(c, hl));
    gr.addColorStop(0.5, c);
    gr.addColorStop(1, dk(c, 0.3));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  const vg = (
    g: CanvasRenderingContext2D,
    y0: number,
    y1: number,
    c0: string,
    c1: string,
    c2?: string,
  ) => {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, c0);
    if (c2) {
      gr.addColorStop(0.5, c1);
      gr.addColorStop(1, c2);
    } else gr.addColorStop(1, c1);
    return gr;
  };
  const hg = (
    g: CanvasRenderingContext2D,
    x0: number,
    x1: number,
    c0: string,
    c1: string,
  ) => {
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, c0);
    gr.addColorStop(1, c1);
    return gr;
  };
  const rr = (
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) => {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
  };
  const ell = (
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    rx: number,
    ry: number,
    rot = 0,
  ) => {
    g.beginPath();
    g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  };
  /* ---------------- vegetation ---------------- */
  const PALS: Record<string, { c: string; d: string; h: string }> = {
    green: { c: "#5fbf4f", d: "#2e7d3a", h: "#c9f27a" },
    mint: { c: "#45c49a", d: "#1f7a63", h: "#b8f5d8" },
    deep: { c: "#3f9d4a", d: "#205a2e", h: "#9fe07a" },
    autumn: { c: "#f2a33a", d: "#b4561c", h: "#ffe08a" },
    cherry: { c: "#ffb3cf", d: "#d86a99", h: "#fff0f6" },
    lime: { c: "#9fd84a", d: "#4f8f24", h: "#eaffa0" },
  };
  function canopy(pal: string, w: number, sd: number, fruit?: string) {
    const P = PALS[pal],
      H = w * 0.88;
    return memo(`can:${pal}:${w}:${sd}:${fruit}`, () =>
      sprite(
        w + 24,
        H + 24,
        (w + 24) / 2,
        H + 12,
        (g: CanvasRenderingContext2D) => {
          srand(sd);
          const L = [
            [0, -0.5, 0.34],
            [-0.29, -0.36, 0.25],
            [0.29, -0.38, 0.25],
            [-0.09, -0.72, 0.27],
            [0.16, -0.67, 0.23],
            [-0.2, -0.17, 0.22],
            [0.21, -0.19, 0.22],
            [0, -0.15, 0.25],
            [-0.33, -0.58, 0.17],
            [0.34, -0.6, 0.16],
          ].map(([x, y, r]) => [
            x * w + (rnd() - 0.5) * w * 0.05,
            y * H + (rnd() - 0.5) * H * 0.05,
            r * w * (0.92 + rnd() * 0.16),
          ]);
          L.forEach(([x, y, r]) => {
            g.fillStyle = dk(P.d, 0.35);
            g.beginPath();
            g.arc(x, y, r + rim(2.6), 0, 7);
            g.fill();
          });
          L.forEach(([x, y, r]) => {
            g.fillStyle = P.d;
            g.beginPath();
            g.arc(x, y, r, 0, 7);
            g.fill();
          });
          L.forEach(([x, y, r]) => {
            const gr = g.createRadialGradient(
              x - r * 0.4,
              y - r * 0.5,
              r * 0.1,
              x - r * 0.1,
              y - r * 0.12,
              r * 0.95,
            );
            gr.addColorStop(0, lt(P.c, 0.28));
            gr.addColorStop(0.7, P.c);
            gr.addColorStop(1, rgba(P.c, 0));
            g.fillStyle = gr;
            g.beginPath();
            g.arc(x - r * 0.08, y - r * 0.12, r * 0.9, 0, 7);
            g.fill();
          });
          // leaf scallops
          g.globalCompositeOperation = "source-atop";
          for (let i = 0; i < 70; i++) {
            const [x, y, r] = L[Math.floor(rnd() * L.length)],
              a = rnd() * Math.PI * 2,
              d = rnd() * r * 0.85,
              px = x + Math.cos(a) * d,
              py = y + Math.sin(a) * d;
            g.strokeStyle = rgba(P.d, 0.35);
            g.lineWidth = 1.4;
            g.beginPath();
            g.arc(px, py, 4 + rnd() * 3, Math.PI * 0.1, Math.PI * 0.9);
            g.stroke();
          }
          for (let i = 0; i < 26; i++) {
            const [x, y, r] = L[Math.floor(rnd() * 5)],
              px = x - r * 0.3 + (rnd() - 0.5) * r * 0.7,
              py = y - r * 0.35 + (rnd() - 0.5) * r * 0.5;
            g.fillStyle = rgba(P.h, 0.55);
            g.beginPath();
            g.ellipse(px, py, 3.5 + rnd() * 3, 2.2 + rnd() * 1.8, -0.5, 0, 7);
            g.fill();
          }
          const ao = g.createLinearGradient(0, -H * 0.1, 0, 6);
          ao.addColorStop(0, "rgba(10,30,20,0)");
          ao.addColorStop(1, "rgba(10,30,20,.35)");
          g.fillStyle = ao;
          g.fillRect(-w, -H * 0.1, w * 2, H * 0.3);
          g.globalCompositeOperation = "source-over";
          if (fruit)
            for (let i = 0; i < 11; i++) {
              const [x, y, r] = L[Math.floor(rnd() * L.length)],
                a = rnd() * Math.PI * 2,
                d = rnd() * r * 0.7;
              ball(
                g,
                x + Math.cos(a) * d,
                y + Math.sin(a) * d,
                5.2,
                fruit,
                0.55,
              );
            }
          if (pal === "cherry")
            for (let i = 0; i < 40; i++) {
              const [x, y, r] = L[Math.floor(rnd() * L.length)],
                a = rnd() * 7,
                d = rnd() * r;
              g.fillStyle = rnd() < 0.5 ? "#ffffff" : "#ff8fbd";
              g.beginPath();
              g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.8, 0, 7);
              g.fill();
            }
        },
      ),
    );
  }
  function trunk(h: number, birch: number) {
    return memo(`trunk:${h}:${birch}`, () =>
      sprite(60, h + 16, 30, h + 6, (g: CanvasRenderingContext2D) => {
        const c = birch ? "#efe9dc" : "#9a6436",
          d = birch ? "#b9b0a0" : "#5e3a1f";
        g.beginPath();
        g.moveTo(-11, 2);
        g.quadraticCurveTo(-6, -h * 0.3, -6, -h);
        g.lineTo(6, -h);
        g.quadraticCurveTo(6, -h * 0.3, 12, 2);
        g.quadraticCurveTo(0, 5, -11, 2);
        g.closePath();
        g.fillStyle = hg(g, -10, 10, lt(c, 0.15), d);
        g.fill();
        g.strokeStyle = dk(d, 0.35);
        g.lineWidth = rim(1.6);
        g.stroke();
        if (birch) {
          g.fillStyle = "#4a4038";
          for (let y = -h + 6; y < -4; y += 9) {
            g.fillRect(-4 + (y % 3), y, 5, 1.8);
          }
        } else {
          g.strokeStyle = rgba(d, 0.55);
          g.lineWidth = 1;
          for (let k = 0; k < 4; k++) {
            g.beginPath();
            g.moveTo(-2 + k * 2, -h * 0.2 - k * 6);
            g.quadraticCurveTo(-1 + k * 2, -h * 0.5, -2 + k * 2, -h * 0.8);
            g.stroke();
          }
        }
        g.beginPath();
        g.moveTo(-5, -h * 0.55);
        g.quadraticCurveTo(-14, -h * 0.7, -18, -h * 0.82);
        g.strokeStyle = c;
        g.lineWidth = 4;
        g.stroke();
      }),
    );
  }
  function pine(w: number, sd: number) {
    const H = w * 1.55;
    return memo(`pine:${w}:${sd}`, () =>
      sprite(
        w + 20,
        H + 26,
        (w + 20) / 2,
        H + 12,
        (g: CanvasRenderingContext2D) => {
          srand(sd);
          g.fillStyle = "#6b4527";
          rr(g, -5, -18, 10, 22, 3);
          g.fill();
          const tiers = 4;
          for (let i = 0; i < tiers; i++) {
            const k = i / tiers,
              tw = (w * (1 - k * 0.62)) / 2,
              by = -12 - H * k * 0.78,
              ty = by - H * 0.38;
            const path = () => {
              g.beginPath();
              g.moveTo(0, ty);
              g.quadraticCurveTo(tw * 0.4, ty + (by - ty) * 0.4, tw, by - 4);
              g.quadraticCurveTo(tw * 0.5, by + 6, 0, by + 3);
              g.quadraticCurveTo(-tw * 0.5, by + 6, -tw, by - 4);
              g.quadraticCurveTo(-tw * 0.4, ty + (by - ty) * 0.4, 0, ty);
              g.closePath();
            };
            path();
            g.lineWidth = rim(5);
            g.strokeStyle = "#173f2a";
            g.stroke();
            path();
            const gr = g.createLinearGradient(-tw, ty, tw, by);
            gr.addColorStop(0, "#5fcf7c");
            gr.addColorStop(0.5, "#2f9a5a");
            gr.addColorStop(1, "#1d6a43");
            g.fillStyle = gr;
            g.fill();
            g.strokeStyle = "rgba(200,255,200,.35)";
            g.lineWidth = 1.5;
            g.beginPath();
            g.moveTo(-tw * 0.55, by - 6);
            g.quadraticCurveTo(-tw * 0.2, by - 2, 0, by - 4);
            g.stroke();
          }
        },
      ),
    );
  }
  function tree(kind: string, sd: number, size = 1): Tree {
    if (kind === "pine") return { pine: pine(Math.round(96 * size), sd), h: 0 };
    // Each kind's palette, whether its trunk is a birch's, and its fruit.
    const looks: Record<string, [string, number, string?]> = {
      round: ["green", 0],
      mint: ["mint", 0],
      autumn: ["autumn", 0],
      cherry: ["cherry", 1],
      apple: ["green", 0, "#e8413a"],
      orange: ["deep", 0, "#ffa31a"],
      lime: ["lime", 1],
    };
    const m = looks[kind];
    // An unknown kind used to fail at m[0] with a TypeError; say which kind.
    if (!m) throw new Error(`tree: no tree kind "${kind}"`);
    const w = Math.round(150 * size),
      h = Math.round(58 * size);
    return { canopy: canopy(m[0], w, sd, m[2]), trunk: trunk(h, m[1]), h };
  }
  /** A tree's shadow under its crown (overhead sun): as wide as the crown. */
  function treeShadow(pine: boolean) {
    const rx = pine ? 45 : 64;
    return { rx, ry: rx * BATTLE_GROUND_FLAT };
  }
  function drawTree(
    g: CanvasRenderingContext2D,
    t: Tree,
    x: number,
    y: number,
    time: number,
    ph = 0,
    shadowK = 1,
  ) {
    // (0: its shade is baked into the ground, as on the painted Plaza.)
    if (shadowK) {
      const { rx, ry } = treeShadow(!!t.pine);
      shadow(g, x, y + 2, rx * shadowK, ry * shadowK);
    }
    if (t.pine) {
      blit(g, t.pine, x, y + 4);
      return;
    }
    blit(g, t.trunk, x, y + 4);
    blit(
      g,
      t.canopy,
      x,
      y - t.h + 14,
      1,
      false,
      1,
      Math.sin(time * 1.2 + ph) * 0.018,
    );
  }
  function bush(kind: string, sd: number, w = 70) {
    return memo(`bush:${kind}:${sd}:${w}`, () =>
      sprite(
        w + 16,
        w * 0.75 + 14,
        (w + 16) / 2,
        w * 0.75 + 6,
        (g: CanvasRenderingContext2D) => {
          srand(sd);
          const P =
              PALS[kind === "flower" || kind === "rose" ? "deep" : kind] ||
              PALS.green,
            H = w * 0.66;
          const L = [
            [0, -0.45, 0.34],
            [-0.3, -0.3, 0.26],
            [0.3, -0.32, 0.26],
            [-0.12, -0.62, 0.24],
            [0.16, -0.6, 0.22],
          ].map(([x, y, r]) => [x * w, y * H + 3, r * w]);
          L.forEach(([x, y, r]) => {
            g.fillStyle = dk(P.d, 0.35);
            g.beginPath();
            g.arc(x, y, r + rim(2.2), 0, 7);
            g.fill();
          });
          L.forEach(([x, y, r]) => ball(g, x, y, r, P.c, 0.3));
          g.globalCompositeOperation = "source-atop";
          const ao = g.createLinearGradient(0, -H * 0.2, 0, 4);
          ao.addColorStop(0, "rgba(0,30,10,0)");
          ao.addColorStop(1, "rgba(0,30,10,.35)");
          g.fillStyle = ao;
          g.fillRect(-w, -H * 0.2, w * 2, H);
          g.globalCompositeOperation = "source-over";
          if (kind === "flower" || kind === "rose") {
            const cols =
              kind === "rose"
                ? ["#ff5d7d", "#ff8fa8"]
                : ["#ffffff", "#ffd65b", "#ff9bd2", "#c9a3ff"];
            for (let i = 0; i < 14; i++) {
              const [x, y, r] = L[Math.floor(rnd() * L.length)],
                a = rnd() * 7,
                d = rnd() * r * 0.75,
                px = x + Math.cos(a) * d,
                py = y + Math.sin(a) * d * 0.8,
                c = cols[i % cols.length];
              for (let k = 0; k < 5; k++) {
                g.fillStyle = c;
                g.beginPath();
                g.arc(
                  px + Math.cos(k * 1.256) * 2.6,
                  py + Math.sin(k * 1.256) * 2.6,
                  2.3,
                  0,
                  7,
                );
                g.fill();
              }
              g.fillStyle = "#ffcf3a";
              g.beginPath();
              g.arc(px, py, 1.5, 0, 7);
              g.fill();
            }
          }
        },
      ),
    );
  }
  function rock(sd: number, w = 46) {
    return memo(`rock:${sd}:${w}`, () =>
      sprite(
        w + 10,
        w * 0.8,
        (w + 10) / 2,
        w * 0.7,
        (g: CanvasRenderingContext2D) => {
          srand(sd);
          const pts: [number, number][] = [];
          for (let i = 0; i < 9; i++) {
            const a = Math.PI + (i / 8) * Math.PI,
              r = (w / 2) * (0.8 + rnd() * 0.25);
            pts.push([
              Math.cos(a) * r,
              Math.sin(a) * r * (0.95 + rnd() * 0.2) - 2,
            ]);
          }
          const path = () => {
            g.beginPath();
            g.moveTo(-w / 2, 0);
            pts.forEach(([x, y]) => g.lineTo(x, y));
            g.lineTo(w / 2, 0);
            g.quadraticCurveTo(0, 6, -w / 2, 0);
            g.closePath();
          };
          path();
          g.fillStyle = vg(g, -w * 0.5, 4, "#d9dde6", "#9aa1b2", "#6e7487");
          g.fill();
          g.strokeStyle = "#4a4f62";
          g.lineWidth = rim(2);
          g.stroke();
          g.save();
          path();
          g.clip();
          // A facet: the right of the stone turned away from the light.
          g.fillStyle = "rgba(40,46,70,.18)";
          g.beginPath();
          g.moveTo(w * 0.08, -w * 0.5);
          g.lineTo(w * 0.2, -w * 0.12);
          g.lineTo(w * 0.05, 4);
          g.lineTo(w, 4);
          g.lineTo(w, -w);
          g.closePath();
          g.fill();
          g.strokeStyle = "rgba(60,64,84,.45)";
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(w * 0.08, -w * 0.5);
          g.lineTo(w * 0.2, -w * 0.12);
          g.lineTo(w * 0.05, 2);
          g.stroke();
          // A crack, and speckles of lichen and grit.
          g.beginPath();
          g.moveTo(-w * 0.3, -w * 0.18);
          g.lineTo(-w * 0.18, -w * 0.08);
          g.lineTo(-w * 0.22, 0);
          g.stroke();
          for (let i = 0; i < 10; i++) {
            g.fillStyle = i % 3 ? "rgba(70,74,92,.3)" : "rgba(230,224,170,.55)";
            g.beginPath();
            g.arc(
              (rnd() - 0.5) * w * 0.8,
              -rnd() * w * 0.4,
              0.6 + rnd() * 0.8,
              0,
              7,
            );
            g.fill();
          }
          g.fillStyle = "rgba(255,255,255,.35)";
          ell(g, -w * 0.14, -w * 0.34, w * 0.22, w * 0.1, -0.3);
          g.fill();
          g.fillStyle = "#6fbf54";
          ell(g, w * 0.12, -w * 0.36, w * 0.16, w * 0.07);
          g.fill();
          g.fillStyle = "rgba(200,240,150,.6)";
          ell(g, w * 0.09, -w * 0.39, w * 0.08, w * 0.03);
          g.fill();
          g.restore();
          // Grass grown up round its foot.
          g.lineCap = "round";
          for (let i = 0; i < 7; i++) {
            const x = -w * 0.55 + (i / 6) * w * 1.1 + (rnd() - 0.5) * 4;
            g.strokeStyle = i % 2 ? "#4c9a3c" : "#7cc65a";
            g.lineWidth = 1.4;
            g.beginPath();
            g.moveTo(x, 3);
            g.lineTo(x - 2, -4 - rnd() * 3);
            g.moveTo(x + 2, 3);
            g.lineTo(x + 3, -3 - rnd() * 3);
            g.stroke();
          }
        },
      ),
    );
  }
  /* ---------------- props ---------------- */
  /**
   * A park street lamp: a stepped cast-iron base, a fluted post with
   * collars, a lantern of four glass panes (two face you) under a domed cap
   * with a finial, and a little scroll bracket. Iron is lit on its left
   * (the Plaza's light comes from the top left). glow: the lantern's middle.
   */
  const lamp = () =>
    memo("lamp", () =>
      sprite(40, 126, 20, 119, (g: CanvasRenderingContext2D) => {
        const IRON = "#2a3150",
          IRON_D = "#171c30",
          IRON_L = "#56628c";
        // The base: a plinth and a tapering foot, in two steps.
        g.fillStyle = hg(g, -11, 11, IRON_L, IRON_D);
        rr(g, -11, -7, 22, 8, 2.5);
        g.fill();
        g.fillStyle = hg(g, -8, 8, IRON_L, IRON_D);
        g.beginPath();
        g.moveTo(-8, -7);
        g.quadraticCurveTo(-5, -12, -4, -20);
        g.lineTo(4, -20);
        g.quadraticCurveTo(5, -12, 8, -7);
        g.closePath();
        g.fill();
        // The post, fluted: a darker groove right of its lit edge.
        g.fillStyle = hg(g, -3, 3, IRON_L, IRON_D);
        rr(g, -3, -80, 6, 62, 2.5);
        g.fill();
        g.strokeStyle = "rgba(10,14,28,.45)";
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(0.6, -78);
        g.lineTo(0.6, -21);
        g.stroke();
        g.strokeStyle = "rgba(160,176,220,.35)";
        g.beginPath();
        g.moveTo(-1.6, -78);
        g.lineTo(-1.6, -21);
        g.stroke();
        // Collars on the post.
        for (const y of [-22, -52, -79]) {
          g.fillStyle = hg(g, -5, 5, IRON_L, IRON_D);
          rr(g, -5, y - 1.5, 10, 3.5, 1.5);
          g.fill();
        }
        // A scroll bracket each side under the lantern.
        g.strokeStyle = IRON;
        g.lineWidth = 1.6;
        for (const d of [-1, 1]) {
          g.beginPath();
          g.moveTo(d * 2, -70);
          g.quadraticCurveTo(d * 10, -74, d * 9, -82);
          g.arc(
            d * 7,
            -81,
            2,
            d > 0 ? 0 : Math.PI,
            d > 0 ? Math.PI * 1.6 : -Math.PI * 0.6,
            d < 0,
          );
          g.stroke();
        }
        // The lantern's floor.
        g.fillStyle = hg(g, -11, 11, IRON_L, IRON_D);
        rr(g, -11, -86, 22, 5, 2);
        g.fill();
        // Glass: warm light, brighter low down where the flame is.
        g.beginPath();
        g.moveTo(-9, -86);
        g.lineTo(-7.5, -101);
        g.lineTo(7.5, -101);
        g.lineTo(9, -86);
        g.closePath();
        g.fillStyle = vg(g, -101, -86, "#fff2c4", "#ffe9a0", "#ffc85a");
        g.fill();
        // The flame's bright heart and the panes' sheen.
        g.fillStyle = "rgba(255,255,255,.75)";
        ell(g, 0, -91, 2.6, 4);
        g.fill();
        g.fillStyle = "rgba(255,255,255,.35)";
        g.beginPath();
        g.moveTo(-6.5, -88);
        g.lineTo(-5.4, -99);
        g.lineTo(-3.6, -99);
        g.lineTo(-4.4, -88);
        g.closePath();
        g.fill();
        // The frame: its edges and the middle muntin.
        g.strokeStyle = IRON;
        g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(-9, -86);
        g.lineTo(-7.5, -101);
        g.lineTo(7.5, -101);
        g.lineTo(9, -86);
        g.moveTo(0, -101);
        g.lineTo(0, -86);
        g.stroke();
        // The cap: a dome over a brim, a finial on top.
        g.fillStyle = hg(g, -12, 12, IRON_L, IRON_D);
        rr(g, -12, -104, 24, 4, 2);
        g.fill();
        g.beginPath();
        g.moveTo(-9.5, -104);
        g.quadraticCurveTo(-8, -112, 0, -113);
        g.quadraticCurveTo(8, -112, 9.5, -104);
        g.closePath();
        g.fill();
        g.fillStyle = "rgba(170,186,230,.45)";
        ell(g, -4, -108, 3, 1.4, -0.4);
        g.fill();
        g.fillStyle = IRON;
        g.beginPath();
        g.arc(0, -115, 2.2, 0, 7);
        g.fill();
        return { glow: [0, -93] };
      }),
    );
  /**
   * A park bench: cast-iron ends with curled arms, wooden slats with their
   * grain and a lit top edge each, the seat seen a little from above.
   */
  const bench = () =>
    memo("bench", () =>
      sprite(92, 56, 46, 50, (g: CanvasRenderingContext2D) => {
        const IRON = "#2c3348",
          IRON_L = "#56628c";
        // The far legs and the back's uprights, behind the slats.
        g.fillStyle = IRON;
        [-35, 30].forEach((x) => {
          rr(g, x, -44, 5, 26, 2);
          g.fill();
        });
        // The back: three slats, each with a lit edge and grain.
        for (let i = 0; i < 3; i++) {
          const y = -45 + i * 7;
          rr(g, -41, y, 82, 5, 2);
          g.fillStyle = vg(g, y, y + 5, "#e6ad6c", "#b47038");
          g.fill();
          g.fillStyle = "rgba(255,236,200,.55)";
          g.fillRect(-39, y + 0.6, 78, 1);
          g.strokeStyle = "rgba(110,60,25,.35)";
          g.lineWidth = 0.6;
          g.beginPath();
          for (let k = 0; k < 4; k++) {
            const gx = -34 + ((i * 23 + k * 19) % 70);
            g.moveTo(gx, y + 2.5);
            g.lineTo(gx + 8, y + 2.8);
          }
          g.stroke();
        }
        // The seat: two slats seen from above.
        for (let i = 0; i < 2; i++) {
          const y = -25 + i * 5;
          rr(g, -42, y, 84, 5, 2);
          g.fillStyle = vg(g, y, y + 5, i ? "#d89a5a" : "#f2bb7c", "#a8642f");
          g.fill();
          g.fillStyle = "rgba(255,240,210,.5)";
          g.fillRect(-40, y + 0.6, 80, 1);
        }
        g.strokeStyle = "#6e3e1c";
        g.lineWidth = 1;
        rr(g, -42, -25, 84, 10, 3);
        g.stroke();
        // The iron ends: a curled arm and a curved front leg each side.
        for (const x of [-38, 38]) {
          const d = x < 0 ? -1 : 1;
          g.strokeStyle = IRON;
          g.lineWidth = 3.2;
          g.beginPath();
          g.moveTo(x, -2);
          g.quadraticCurveTo(x + d * 2, -10, x, -16);
          g.lineTo(x, -28);
          g.quadraticCurveTo(x - d * 1, -33, x - d * 6, -32);
          g.stroke();
          g.lineWidth = 2.2;
          g.beginPath();
          g.arc(x - d * 6, -30, 2.2, 0, 7);
          g.stroke();
          // Its foot and the lit edge on the iron.
          g.fillStyle = IRON;
          rr(g, x - 4, -3, 8, 3, 1.2);
          g.fill();
          g.strokeStyle = IRON_L;
          g.lineWidth = 0.9;
          g.beginPath();
          g.moveTo(x - 1, -4);
          g.quadraticCurveTo(x + d * 1, -10, x - 1, -16);
          g.stroke();
        }
      }),
    );

  /* ---------------- by the fishing dock (PLAZA_DECOR) ---------------- */
  /** A rack of fishing rods: an A-frame with three rods leaning on it. */
  const rodRack = () =>
    memo("rodrack", () =>
      sprite(80, 96, 40, 90, (g: CanvasRenderingContext2D) => {
        g.strokeStyle = "#7a5230";
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(-26, 0);
        g.lineTo(-18, -48);
        g.moveTo(26, 0);
        g.lineTo(18, -48);
        g.stroke();
        rr(g, -28, -52, 56, 8, 3);
        g.fillStyle = vg(g, -52, -44, "#c48a4a", "#8a5a30");
        g.fill();
        // The rods: thin, bending out at the tips, a reel on each.
        (
          [
            [-16, "#3a6fd0"],
            [0, "#d0503a"],
            [16, "#3a9a5a"],
          ] as const
        ).forEach(([x, c]) => {
          g.strokeStyle = "#5a3a1e";
          g.lineWidth = 2.5;
          g.beginPath();
          g.moveTo(x, -2);
          g.quadraticCurveTo(x - 2, -60, x + 8, -86);
          g.stroke();
          g.strokeStyle = "rgba(255,255,255,.7)";
          g.lineWidth = 0.8;
          g.beginPath();
          g.moveTo(x + 8, -86);
          g.lineTo(x + 7, -30);
          g.stroke();
          g.fillStyle = c;
          g.beginPath();
          g.arc(x + 2, -18, 4, 0, 7);
          g.fill();
        });
      }),
    );
  /** A wooden bucket, a fish's tail sticking out. */
  const bucket = () =>
    memo("bucket", () =>
      sprite(44, 50, 22, 44, (g: CanvasRenderingContext2D) => {
        g.beginPath();
        g.moveTo(-14, -26);
        g.lineTo(14, -26);
        g.lineTo(11, 0);
        g.lineTo(-11, 0);
        g.closePath();
        g.fillStyle = vg(g, -26, 0, "#c48a4a", "#7a5230");
        g.fill();
        g.strokeStyle = "#4a2e16";
        g.lineWidth = 1.5;
        g.stroke();
        g.strokeStyle = "#8a96a8";
        g.lineWidth = 2.5;
        [-18, -7].forEach((y) => {
          g.beginPath();
          g.moveTo(-13 + (y + 26) * 0.11, y);
          g.lineTo(13 - (y + 26) * 0.11, y);
          g.stroke();
        });
        g.fillStyle = "#3a6f9a";
        g.beginPath();
        g.ellipse(0, -26, 14, 4, 0, 0, 7);
        g.fill();
        // The tail.
        g.fillStyle = "#ff9a4a";
        g.beginPath();
        g.moveTo(2, -27);
        g.lineTo(-6, -40);
        g.lineTo(2, -36);
        g.lineTo(9, -41);
        g.closePath();
        g.fill();
      }),
    );
  /** A tackle box, lid open, lures in its trays. */
  const tackleBox = () =>
    memo("tacklebox", () =>
      sprite(56, 44, 28, 38, (g: CanvasRenderingContext2D) => {
        rr(g, -22, -18, 44, 18, 3);
        g.fillStyle = vg(g, -18, 0, "#3fae5c", "#227a3c");
        g.fill();
        g.strokeStyle = "#14502a";
        g.lineWidth = 1.5;
        g.stroke();
        g.beginPath();
        g.moveTo(-22, -18);
        g.lineTo(-18, -32);
        g.lineTo(22, -32);
        g.lineTo(22, -18);
        g.closePath();
        g.fillStyle = "#2f8f4a";
        g.fill();
        g.stroke();
        g.fillStyle = "#e9f3ea";
        rr(g, -18, -22, 36, 5, 2);
        g.fill();
        ["#ff5d4a", "#ffd84a", "#5fb3ff", "#ff8fb8"].forEach((c, i) =>
          ball(g, -13 + i * 9, -20, 2.4, c),
        );
        g.fillStyle = "#cfd6e0";
        rr(g, -4, -10, 8, 4, 1);
        g.fill();
      }),
    );
  /** A rowboat pulled up on the grass, upside down, an oar against it. */
  /* ---------------- Volt Boba and the houses (PLAZA_DECOR) ---------------- */
  /**
   * Volt Boba's A-frame chalkboard: what it gives, in chalk. Big enough
   * for its words and its cup to sit inside the frame (they ran over the
   * edge, owner 22 Nov). Painted again once the fonts have loaded.
   */
  const chalkboard = () =>
    memo(
      `chalkboard:${typeof document !== "undefined" ? document.fonts?.status : ""}`,
      () =>
        sprite(92, 112, 46, 104, (g: CanvasRenderingContext2D) => {
          // Back legs, then the front frame's legs.
          g.strokeStyle = "#4e321c";
          g.lineWidth = 3.4;
          g.beginPath();
          g.moveTo(-22, 0);
          g.lineTo(-14, -86);
          g.moveTo(22, 0);
          g.lineTo(14, -86);
          g.stroke();
          g.strokeStyle = "#7a4e2c";
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(-30, 0);
          g.lineTo(-26, -24);
          g.moveTo(30, 0);
          g.lineTo(26, -24);
          g.stroke();
          // The frame: wood with a lit top and left, grain, nail heads.
          rr(g, -34, -98, 68, 78, 5);
          g.fillStyle = vg(g, -98, -20, "#d39a58", "#8a5a30");
          g.fill();
          g.strokeStyle = "#5e3a1c";
          g.lineWidth = 1.4;
          g.stroke();
          g.fillStyle = "rgba(255,230,190,.45)";
          g.fillRect(-32, -96, 64, 2);
          g.fillRect(-32, -96, 2, 74);
          g.fillStyle = "#3a2410";
          for (const [nx, ny] of [
            [-30, -94],
            [30, -94],
            [-30, -24],
            [30, -24],
          ]) {
            g.beginPath();
            g.arc(nx, ny, 1.2, 0, 7);
            g.fill();
          }
          // The slate: dark green with chalk dust and a smudge.
          rr(g, -29, -93, 58, 68, 3);
          g.fillStyle = "#26352f";
          g.fill();
          g.fillStyle = "rgba(255,255,255,.05)";
          g.fillRect(-27, -91, 20, 64);
          g.fillStyle = "rgba(255,255,255,.07)";
          g.beginPath();
          g.ellipse(8, -36, 16, 5, -0.2, 0, 7);
          g.fill();
          // A chalk border, dashed.
          g.strokeStyle = "rgba(255,251,230,.35)";
          g.lineWidth = 1;
          g.setLineDash([3, 2.5]);
          rr(g, -26, -90, 52, 62, 2);
          g.stroke();
          g.setLineDash([]);
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillStyle = "#ff9bd2";
          g.font = `400 12px ${canvasDisplay()}`;
          g.fillText("VOLT BOBA", 0, -82);
          // The board's words in the player's language (i18n/areas/plaza/),
          // held to the chalk border (it is baked once).
          g.fillStyle = "#fffbe6";
          g.font = `400 19px ${canvasDisplay()}`;
          g.fillText(t("plaza.boba.free"), 0, -67, 48);
          g.fillStyle = "#8fe0ff";
          g.font = `700 10px ${canvasBody()}`;
          g.fillText(t("plaza.boba.speed"), 0, -54, 48);
          // A boba cup in chalk: lid, straw, cup, pearls.
          g.strokeStyle = "#fffbe6";
          g.lineWidth = 1.3;
          g.beginPath();
          g.moveTo(-8, -45);
          g.lineTo(8, -45);
          g.moveTo(-7, -45);
          g.lineTo(-5, -31);
          g.lineTo(5, -31);
          g.lineTo(7, -45);
          g.moveTo(2, -45);
          g.lineTo(5, -51);
          g.stroke();
          g.fillStyle = "rgba(255,251,230,.85)";
          for (const [px, py] of [
            [-3, -34],
            [0, -34.5],
            [3, -34],
            [-1.5, -37],
            [1.5, -37],
          ]) {
            g.beginPath();
            g.arc(px, py, 1.1, 0, 7);
            g.fill();
          }
          // A lightning bolt beside it.
          g.fillStyle = "#ffd84a";
          g.beginPath();
          g.moveTo(15, -47);
          g.lineTo(11, -39);
          g.lineTo(14, -39);
          g.lineTo(12, -32);
          g.lineTo(17, -41);
          g.lineTo(14, -41);
          g.closePath();
          g.fill();
          // The chalk tray along the bottom, with a stick of chalk.
          rr(g, -30, -25, 60, 4, 1.5);
          g.fillStyle = "#6e4424";
          g.fill();
          g.fillStyle = "#fffbe6";
          g.fillRect(-14, -26, 8, 1.6);
        }),
    );
  /** A café table under a striped parasol, with two stools and a cup. */
  const parasol = () =>
    memo("parasol", () =>
      sprite(120, 130, 60, 118, (g: CanvasRenderingContext2D) => {
        // Stools.
        for (const x of [-30, 30]) {
          g.fillStyle = "#2c3348";
          g.fillRect(x - 1.5, -16, 3, 16);
          ell(g, x, -17, 10, 4);
          g.fillStyle = "#ff9bd2";
          g.fill();
        }
        // Table.
        g.fillStyle = "#2c3348";
        g.fillRect(-2, -30, 4, 30);
        ell(g, 0, -1, 12, 3);
        g.fill();
        ell(g, 0, -31, 22, 7);
        g.fillStyle = "#f4f1ea";
        g.fill();
        g.strokeStyle = "#c9c2b6";
        g.lineWidth = 1.5;
        g.stroke();
        // A cup of boba on it.
        rr(g, 6, -42, 7, 10, 2);
        g.fillStyle = "#e8c8ff";
        g.fill();
        g.fillStyle = "#3a2214";
        g.fillRect(7, -35, 5, 2);
        g.strokeStyle = "#ff7fb0";
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(10, -42);
        g.lineTo(12, -47);
        g.stroke();
        // Pole and parasol: panels, pink and cream, a scalloped edge.
        g.fillStyle = "#e6e0d4";
        g.fillRect(-1.5, -100, 3, 70);
        const top = -112,
          eave = -88;
        for (let i = 0; i < 8; i++) {
          const a0 = (i / 8) * Math.PI,
            a1 = ((i + 1) / 8) * Math.PI;
          g.fillStyle = i % 2 ? "#ff6f9a" : "#fff4f0";
          g.beginPath();
          g.moveTo(0, top);
          g.lineTo(Math.cos(a0) * 54, eave + Math.sin(a0) * 12);
          g.lineTo(Math.cos(a1) * 54, eave + Math.sin(a1) * 12);
          g.closePath();
          g.fill();
        }
        for (let i = 0; i <= 8; i++) {
          const a = (i / 8) * Math.PI;
          g.fillStyle = i % 2 ? "#ff6f9a" : "#fff4f0";
          g.beginPath();
          g.arc(Math.cos(a) * 52, eave + Math.sin(a) * 12 + 1, 5, 0, Math.PI);
          g.fill();
        }
        g.fillStyle = "rgba(255,255,255,.25)";
        g.beginPath();
        g.moveTo(0, top);
        g.lineTo(-54, eave);
        g.lineTo(-20, eave + 10);
        g.closePath();
        g.fill();
        g.fillStyle = "#e0a020";
        g.beginPath();
        g.arc(0, top - 2, 3, 0, 7);
        g.fill();
      }),
    );
  /** A terracotta pot of flowers (by a house's door). */
  const flowerPot = (seed = 0) =>
    memo(`pot:${seed % 4}`, () =>
      sprite(44, 50, 22, 44, (g: CanvasRenderingContext2D) => {
        const C = ["#ff6f9a", "#ffd65b", "#c47dff", "#ffffff"][seed % 4];
        g.fillStyle = "#4f9a3c";
        for (const [x, y, r] of [
          [-8, -26, 7],
          [8, -27, 7],
          [0, -33, 8],
        ]) {
          g.beginPath();
          g.arc(x, y, r, 0, 7);
          g.fill();
        }
        g.fillStyle = "#6fc04f";
        g.beginPath();
        g.arc(-3, -31, 4, 0, 7);
        g.fill();
        for (const [x, y] of [
          [-9, -30],
          [7, -32],
          [0, -38],
          [10, -24],
          [-4, -24],
        ]) {
          g.fillStyle = C;
          for (let k = 0; k < 5; k++) {
            g.beginPath();
            g.arc(
              x + Math.cos(k * 1.256) * 2.2,
              y + Math.sin(k * 1.256) * 2.2,
              1.9,
              0,
              7,
            );
            g.fill();
          }
          g.fillStyle = "#ffcf3a";
          g.beginPath();
          g.arc(x, y, 1.2, 0, 7);
          g.fill();
        }
        g.beginPath();
        g.moveTo(-12, -20);
        g.lineTo(12, -20);
        g.lineTo(9, 0);
        g.lineTo(-9, 0);
        g.closePath();
        g.fillStyle = vg(g, -20, 0, "#e0805a", "#a8492e");
        g.fill();
        rr(g, -13, -22, 26, 5, 2);
        g.fillStyle = "#c8643e";
        g.fill();
      }),
    );
  const rowboat = () =>
    memo("rowboat", () =>
      sprite(130, 70, 65, 60, (g: CanvasRenderingContext2D) => {
        // The hull, keel up: an almond of planks.
        const hull = () => {
          g.beginPath();
          g.moveTo(-56, -14);
          g.quadraticCurveTo(-30, -44, 10, -42);
          g.quadraticCurveTo(48, -40, 58, -16);
          g.quadraticCurveTo(40, 2, 0, 2);
          g.quadraticCurveTo(-40, 2, -56, -14);
          g.closePath();
        };
        hull();
        g.fillStyle = vg(g, -44, 2, "#4f8fd0", "#2a5f9a");
        g.fill();
        g.save();
        hull();
        g.clip();
        g.strokeStyle = "rgba(10,30,60,.35)";
        g.lineWidth = 1.5;
        for (let i = 1; i < 4; i++) {
          g.beginPath();
          g.moveTo(-60, -14 + i * 1.5 - i * 8);
          g.quadraticCurveTo(0, -44 + i * 12, 60, -16 - i * 2 + i * 6);
          g.stroke();
        }
        // The gunwale: a white band along its lower edge.
        g.strokeStyle = "#f4ead6";
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(-56, -12);
        g.quadraticCurveTo(-40, 2, 0, 2);
        g.quadraticCurveTo(40, 2, 58, -14);
        g.stroke();
        g.restore();
        hull();
        g.strokeStyle = "#1c3f66";
        g.lineWidth = 2;
        g.stroke();
        // The keel.
        g.strokeStyle = "#7a5230";
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(-48, -22);
        g.quadraticCurveTo(0, -48, 52, -24);
        g.stroke();
        // An oar leaning on it.
        g.strokeStyle = "#c48a4a";
        g.lineWidth = 3.5;
        g.beginPath();
        g.moveTo(30, 4);
        g.lineTo(52, -50);
        g.stroke();
        g.fillStyle = "#c48a4a";
        g.beginPath();
        g.ellipse(27, 8, 5, 10, 0.4, 0, 7);
        g.fill();
      }),
    );
  /**
   * One reed blade rooted at (x, y), `h` tall: widest above its foot, tapering
   * to a point, its tip carried `lean` px to the side. Lit from the top left:
   * a pale edge up its left, its foot in the clump's own shade.
   */
  function reedBlade(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    h: number,
    lean: number,
    half: number,
    col: string,
  ) {
    const tx = x + lean,
      ty = y - h + Math.abs(lean) * 0.3,
      mx = x + lean * 0.25,
      my = y - h * 0.62;
    const path = () => {
      g.beginPath();
      g.moveTo(x - half * 0.45, y);
      g.quadraticCurveTo(mx - half * 1.5, my, tx, ty);
      g.quadraticCurveTo(mx + half * 1.5, my, x + half * 0.45, y);
      g.closePath();
    };
    path();
    g.strokeStyle = dk(col, 0.55);
    g.lineWidth = 1.5;
    g.stroke();
    const fill = g.createLinearGradient(0, y - h, 0, y);
    fill.addColorStop(0, lt(col, 0.22));
    fill.addColorStop(0.5, col);
    fill.addColorStop(1, dk(col, 0.42));
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = rgba(lt(col, 0.6), 0.6);
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(x - half * 0.2, y - h * 0.22);
    g.quadraticCurveTo(mx - half * 0.55, my, tx, ty);
    g.stroke();
  }
  /** A cattail: a round stalk, its brown velvet head and the dry spike over it. */
  function cattail(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    h: number,
    lean: number,
    head: number,
  ) {
    const tx = x + lean,
      ty = y - h,
      stalk = "#7fa64c";
    for (const [w, c] of [
      [2.8, dk(stalk, 0.55)],
      [1.5, stalk],
    ] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + lean * 0.2, y - h * 0.6, tx, ty);
      g.stroke();
    }
    g.save();
    g.translate(tx, ty);
    g.rotate((lean / h) * 1.5);
    // The spike first, so the head sits over its foot.
    g.strokeStyle = "#8a6a3a";
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(0, 1);
    g.lineTo(0, -7);
    g.stroke();
    rr(g, -2.4, -1, 4.8, head, 2.4);
    g.strokeStyle = "#3d2414";
    g.lineWidth = 1.4;
    g.stroke();
    const velvet = g.createLinearGradient(-2.4, 0, 2.4, 0);
    velvet.addColorStop(0, "#a9693a");
    velvet.addColorStop(0.35, "#925630");
    velvet.addColorStop(1, "#573018");
    g.fillStyle = velvet;
    g.fill();
    g.strokeStyle = "rgba(255,222,170,.55)";
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(-1.1, 1.6);
    g.lineTo(-1.1, head * 0.55);
    g.stroke();
    g.restore();
  }
  /** What a clump stands in: the shallows, its shade and mirror on them. */
  function reedWater(g: CanvasRenderingContext2D) {
    for (const [rx, ry] of [
      [27, 9],
      [24, 7.4],
      [21, 5.8],
    ]) {
      g.fillStyle = "rgba(12,62,72,.24)";
      g.beginPath();
      g.ellipse(0, 1.5, rx, ry, 0, 0, 7);
      g.fill();
    }
    // The blades' mirror, broken into short dabs that thin out toward us.
    for (let i = 0; i < 16; i++) {
      const d = rnd(),
        x = (rnd() * 2 - 1) * 17 * (1 - d * 0.4);
      g.fillStyle = `rgba(38,96,58,${0.5 * (1 - d) + 0.1})`;
      g.beginPath();
      g.ellipse(x, 4.4 + d * 3.6, 2.6 - d, 0.8, 0, 0, 7);
      g.fill();
    }
  }
  /** The water's bright lip round the clump's feet, in front of them. */
  function reedRipples(g: CanvasRenderingContext2D) {
    g.strokeStyle = "rgba(240,252,252,.9)";
    g.lineWidth = 1.2;
    for (const [rx, ry, from, to] of [
      [21, 5.4, 0.35, 1.5],
      [21, 5.4, 1.9, 2.8],
      [23.5, 7, 0.8, 1.3],
    ]) {
      g.beginPath();
      g.ellipse(0, 1.8, rx, ry, 0, from, to);
      g.stroke();
    }
  }
  /** What a clump stands in: wet earth between the bank's stones. */
  function reedMud(g: CanvasRenderingContext2D) {
    // Lumps of it, never one oval.
    const lumps = [
      [-13, 0, 11, 4.6],
      [-3, 2.4, 14, 5.6],
      [11, 1, 13, 5],
      [3, -2, 16, 5],
    ];
    for (const [dy, grow, c] of [
      [1.2, 1.4, "rgba(34,42,20,.5)"],
      [0, 0, "#5f4529"],
      [-0.9, -1.8, "#75583a"],
    ] as const) {
      g.fillStyle = c;
      g.beginPath();
      for (const [x, y, rx, ry] of lumps) {
        g.moveTo(x + rx + grow, y + dy);
        g.ellipse(x, y + dy, rx + grow, ry + grow * 0.6, 0, 0, Math.PI * 2);
      }
      g.fill();
    }
    g.fillStyle = "rgba(36,24,12,.5)";
    g.beginPath();
    g.ellipse(0, 0.6, 18, 4.4, 0, 0, 7);
    g.fill();
  }
  /** Pebbles and young grass at the foot of a clump on the bank. */
  function reedBankFoot(g: CanvasRenderingContext2D) {
    for (const [x, y, r] of [
      [-19, 4.4, 3.4],
      [17, 5.2, 2.6],
      [21.5, 3, 3.6],
    ]) {
      g.fillStyle = "#55513f";
      g.beginPath();
      g.ellipse(x, y + 0.6, r + 0.7, r * 0.72 + 0.5, 0, 0, 7);
      g.fill();
      const st = g.createLinearGradient(x - r, y - r, x + r, y + r);
      st.addColorStop(0, "#d6d1c2");
      st.addColorStop(1, "#8f8a7b");
      g.fillStyle = st;
      g.beginPath();
      g.ellipse(x, y, r, r * 0.7, 0, 0, 7);
      g.fill();
    }
    for (const x of [-11, -2, 8])
      for (let k = -2; k <= 2; k++)
        reedBlade(
          g,
          x + k * 1.3,
          6.4 + rnd(),
          6 + rnd() * 6 - Math.abs(k),
          k * 2.1,
          0.9,
          k % 2 ? "#6da044" : "#83b451",
        );
  }
  /** Reeds and cattails in a clump at the water's edge: rooted close
   * together, fanning out as they climb, the back ones first. */
  const reeds = (seed = 1) =>
    memo(`reeds:${seed}`, () =>
      sprite(84, 96, 42, 78, (g: CanvasRenderingContext2D) => {
        const wet = (globalThis as any).__REEDS !== "B";
        srand(seed * 97);
        if (wet) reedWater(g);
        else reedMud(g);
        const greens = ["#4c8a3a", "#5c9c40", "#73ad4a", "#88b552"];
        const flip = seed % 2 ? 1 : -1;
        /** Back to front: the blades of each row, then its cattails
         * (where across the clump, how tall). */
        const rows = [
          {
            n: 8,
            y: -3,
            tall: 64,
            wide: 15,
            half: 1.7,
            tails: [
              [-0.62, 47],
              [0.1, 58],
              [0.7, 52],
            ],
          },
          {
            n: 7,
            y: 0,
            tall: 47,
            wide: 17,
            half: 1.8,
            tails: seed === 2 ? [[0.3, 39]] : [[-0.22, 43]],
          },
          { n: 9, y: 2.6, tall: 25, wide: 18, half: 1.5, tails: [] },
        ];
        rows.forEach((row, k) => {
          for (let i = 0; i < row.n; i++) {
            // -1..1 across the clump, never an even row.
            const u = Math.max(
                -1,
                Math.min(1, ((i + 0.5) / row.n) * 2 - 1 + (rnd() - 0.5) * 0.35),
              ),
              y = row.y * (1 - u * u * 0.7) + (rnd() - 0.5) * 1.6,
              h = row.tall * (1 - Math.abs(u) * 0.35) * (0.6 + rnd() * 0.4);
            reedBlade(
              g,
              u * row.wide,
              y,
              h,
              u * h * 0.36 + (rnd() - 0.5) * h * 0.24,
              row.half,
              greens[k + (rnd() < 0.45 ? 1 : 0)],
            );
          }
          for (const [at, h] of row.tails) {
            const u = at * flip;
            cattail(
              g,
              u * 14,
              row.y + 1,
              h - rnd() * 7,
              u * 11 + (rnd() - 0.5) * 6,
              11 + rnd() * 4,
            );
          }
        });
        if (wet) reedRipples(g);
        else reedBankFoot(g);
      }),
    );

  /* ---------------- buildings ---------------- */
  function house(o: HouseOptions) {
    const {
      w = 150,
      wall = "#ffe9c8",
      roof = "#e8564a",
      hgt = 92,
      roofH = 70,
      door = "#7a4a2a",
      sd = 1,
      chimney = true,
      sign = null,
      windows = 2,
      shutters = "#5fb3ff",
      depth = HOUSE_PLAN.depth,
      flowers = true,
      // The door's height cap (the Plaza sizes its doors to its fighters).
      doorH = 52,
    } = o;
    return memo(`house:${JSON.stringify(o)}`, () =>
      sprite(
        w + depth + 40,
        hgt + roofH + 70,
        (w + 40) / 2,
        hgt + roofH + 46,
        (g: CanvasRenderingContext2D) => {
          srand(sd);
          const x0 = -w / 2,
            x1 = w / 2,
            top = -hgt,
            ridge = top - roofH;
          // side wall (depth)
          g.beginPath();
          g.moveTo(x1, 0);
          g.lineTo(x1 + depth, -depth * 0.45);
          g.lineTo(x1 + depth, top - depth * 0.45);
          g.lineTo(x1, top);
          g.closePath();
          g.fillStyle = dk(wall, 0.22);
          g.fill();
          g.save();
          g.clip();
          g.strokeStyle = rgba(dk(wall, 0.5), 0.3);
          g.lineWidth = 1;
          for (let y = top + 14; y < 0; y += 14) {
            g.beginPath();
            g.moveTo(x1, y);
            g.lineTo(x1 + depth, y - depth * 0.45);
            g.stroke();
          }
          // Shade where the roof overhangs it.
          g.fillStyle = rgba(dk(wall, 0.7), 0.25);
          g.fillRect(x1, top - depth, depth, 14 + depth * 0.45);
          g.restore();
          g.strokeStyle = dk(wall, 0.55);
          g.lineWidth = 2;
          g.stroke();
          // foundation
          rr(g, x0 - 4, -12, w + 8, 14, 3);
          g.fillStyle = vg(g, -12, 2, "#c9c3b6", "#8e8778");
          g.fill();
          g.strokeStyle = "#5e584c";
          g.lineWidth = 1.5;
          g.stroke();
          // Fieldstones of mixed sizes in the foundation, lit on top.
          g.save();
          rr(g, x0 - 4, -12, w + 8, 14, 3);
          g.clip();
          g.lineWidth = 1;
          for (let row = 0; row < 2; row++)
            for (let x = x0 - 4 - row * 7; x < x1 + 4;) {
              const sw = 10 + rnd() * 12,
                y = -12 + row * 7;
              rr(g, x + 0.8, y + 0.8, sw - 1.6, 5.4, 2);
              g.fillStyle = mix("#d4cec2", "#a29a8a", rnd());
              g.fill();
              g.strokeStyle = "rgba(70,64,54,.5)";
              g.stroke();
              g.fillStyle = "rgba(255,255,255,.35)";
              g.fillRect(x + 2, y + 1.4, sw * 0.5, 1);
              x += sw;
            }
          g.restore();
          // front wall
          g.fillStyle = vg(g, top, 0, lt(wall, 0.25), wall, dk(wall, 0.1));
          g.fillRect(x0, top, w, hgt - 12);
          g.strokeStyle = dk(wall, 0.5);
          g.lineWidth = 2;
          g.strokeRect(x0, top, w, hgt - 12);
          g.strokeStyle = rgba(dk(wall, 0.45), 0.42);
          g.lineWidth = 1.3;
          for (let y = top + 14; y < -14; y += 14) {
            g.beginPath();
            g.moveTo(x0 + 2, y);
            g.lineTo(x1 - 2, y);
            g.stroke();
          }
          // Each board's lit lower edge, just under its line.
          g.strokeStyle = rgba(lt(wall, 0.6), 0.5);
          for (let y = top + 15.2; y < -14; y += 14) {
            g.beginPath();
            g.moveTo(x0 + 2, y);
            g.lineTo(x1 - 2, y);
            g.stroke();
          }
          // The wall falls into shade toward its right (light from the
          // left), and under the eaves.
          const sh = g.createLinearGradient(x0, 0, x1, 0);
          sh.addColorStop(0, "rgba(255,255,255,.1)");
          sh.addColorStop(0.5, "rgba(255,255,255,0)");
          sh.addColorStop(1, rgba(dk(wall, 0.6), 0.16));
          g.fillStyle = sh;
          g.fillRect(x0, top, w, hgt - 12);
          const ev = g.createLinearGradient(0, top, 0, top + 24);
          ev.addColorStop(0, rgba(dk(wall, 0.8), 0.55));
          ev.addColorStop(1, rgba(dk(wall, 0.75), 0));
          g.fillStyle = ev;
          g.fillRect(x0, top, w, 24);
          // Corner boards at both ends.
          for (const cx of [x0, x1 - 6]) {
            g.fillStyle = cx === x0 ? lt(wall, 0.55) : lt(wall, 0.2);
            g.fillRect(cx, top + 2, 6, hgt - 14);
            g.strokeStyle = rgba(dk(wall, 0.5), 0.5);
            g.lineWidth = 1;
            g.strokeRect(cx, top + 2, 6, hgt - 14);
          }
          // door
          const dw = Math.min(34, w * 0.24),
            dh = Math.min(doorH, hgt * 0.58),
            dx = windows === 2 ? -dw / 2 : x0 + w * 0.62 - dw / 2;
          g.beginPath();
          g.moveTo(dx, -12);
          g.lineTo(dx, -12 - dh + dw / 2);
          g.arc(dx + dw / 2, -12 - dh + dw / 2, dw / 2, Math.PI, 0);
          g.lineTo(dx + dw, -12);
          g.closePath();
          g.fillStyle = vg(g, -12 - dh, -12, lt(door, 0.2), dk(door, 0.2));
          g.fill();
          g.strokeStyle = dk(door, 0.5);
          g.lineWidth = 2.2;
          g.stroke();
          // A fanlight of glass in the arch, then four sunk panels.
          g.beginPath();
          g.arc(dx + dw / 2, -12 - dh + dw / 2, dw / 2 - 3.5, Math.PI, 0);
          g.closePath();
          g.fillStyle = vg(
            g,
            -12 - dh,
            -12 - dh + dw / 2,
            "#d6f0ff",
            "#7fb4dc",
          );
          g.fill();
          g.strokeStyle = dk(door, 0.45);
          g.lineWidth = 1.2;
          g.stroke();
          for (let k = 1; k < 4; k++) {
            const a = Math.PI + (k * Math.PI) / 4;
            g.beginPath();
            g.moveTo(dx + dw / 2, -12 - dh + dw / 2);
            g.lineTo(
              dx + dw / 2 + Math.cos(a) * (dw / 2 - 3.5),
              -12 - dh + dw / 2 + Math.sin(a) * (dw / 2 - 3.5),
            );
            g.stroke();
          }
          const py0 = -12 - dh + dw / 2 + 4,
            ph = (-16 - py0) / 2 - 2;
          for (let r = 0; r < 2; r++)
            for (let c = 0; c < 2; c++) {
              const px = dx + 4 + c * (dw / 2 - 2),
                py = py0 + r * (ph + 3);
              rr(g, px, py, dw / 2 - 6, ph, 1.5);
              g.fillStyle = rgba(dk(door, 0.4), 0.35);
              g.fill();
              g.fillStyle = rgba(lt(door, 0.5), 0.35);
              g.fillRect(px + 1, py + ph - 1.6, dw / 2 - 8, 1);
            }
          g.fillStyle = "#ffd65b";
          g.beginPath();
          g.arc(dx + dw * 0.8, -12 - dh * 0.42, 2.2, 0, 7);
          g.fill();
          g.fillStyle = "#b8862a";
          g.beginPath();
          g.arc(dx + dw * 0.8 + 0.5, -12 - dh * 0.42 + 0.6, 1, 0, 7);
          g.fill();
          // The step, with a doormat on it.
          rr(g, dx - 6, -12, dw + 12, 6, 2);
          g.fillStyle = "#b8b0a0";
          g.fill();
          g.fillStyle = "rgba(255,255,255,.4)";
          g.fillRect(dx - 4, -11.5, dw + 8, 1.2);
          rr(g, dx + 3, -10, dw - 6, 3.5, 1.5);
          g.fillStyle = mix(door, "#c9583a", 0.5);
          g.fill();
          // A little lantern on the wall beside the door (lit at night).
          // (Over the door's arch when windows flank the door closely.)
          const lx = windows === 2 ? 0 : dx + dw + 8,
            ly = windows === 2 ? -12 - dh - 6 : -12 - dh * 0.72;
          g.fillStyle = "#2c3348";
          rr(g, lx - 3.5, ly - 7, 7, 1.8, 1);
          g.fill();
          rr(g, lx - 2.5, ly - 5.5, 5, 8, 1.2);
          g.fillStyle = "#ffe9a8";
          g.fill();
          g.strokeStyle = "#2c3348";
          g.lineWidth = 1.2;
          g.stroke();
          g.fillStyle = "#2c3348";
          rr(g, lx - 3, ly + 2.5, 6, 1.6, 0.8);
          g.fill();
          // windows
          const win: [number, number, number, number][] = [],
            wy = top + hgt * 0.22,
            ww = Math.min(30, w * 0.2),
            wh = ww * 1.05;
          const wxs =
            windows === 2
              ? [x0 + w * 0.2 - ww / 2, x1 - w * 0.2 - ww / 2]
              : [x0 + w * 0.27 - ww / 2];
          wxs.forEach((wx) => {
            if (shutters) {
              g.fillStyle = shutters;
              rr(g, wx - 9, wy - 1, 8, wh + 2, 2);
              g.fill();
              rr(g, wx + ww + 1, wy - 1, 8, wh + 2, 2);
              g.fill();
              g.strokeStyle = dk(shutters, 0.4);
              g.lineWidth = 1;
              for (const sx of [wx - 9, wx + ww + 1])
                for (let k = 1; k < 5; k++) {
                  g.beginPath();
                  g.moveTo(sx + 1, wy + (k * wh) / 5);
                  g.lineTo(sx + 7, wy + (k * wh) / 5);
                  g.stroke();
                }
            }
            rr(g, wx - 2, wy - 2, ww + 4, wh + 4, 4);
            g.fillStyle = "#fff8ec";
            g.fill();
            g.strokeStyle = dk(wall, 0.55);
            g.lineWidth = 1.5;
            g.stroke();
            rr(g, wx, wy, ww, wh, 3);
            g.fillStyle = vg(g, wy, wy + wh, "#a8d6f2", "#5d93c2");
            g.fill();
            // The room's dark top and a pair of tied-back curtains.
            g.fillStyle = "rgba(30,40,70,.22)";
            g.fillRect(wx, wy, ww, wh * 0.35);
            const cur = mix(shutters || "#ff9bd2", "#ffffff", 0.55);
            for (const d of [0, 1]) {
              g.beginPath();
              const ex = d ? wx + ww : wx;
              g.moveTo(ex, wy + 1);
              g.lineTo(ex + (d ? -ww * 0.3 : ww * 0.3), wy + 1);
              g.quadraticCurveTo(
                ex + (d ? -ww * 0.12 : ww * 0.12),
                wy + wh * 0.55,
                ex + (d ? -ww * 0.2 : ww * 0.2),
                wy + wh - 1,
              );
              g.lineTo(ex, wy + wh - 1);
              g.closePath();
              g.fillStyle = cur;
              g.fill();
              g.strokeStyle = rgba(dk(cur, 0.35), 0.6);
              g.lineWidth = 0.8;
              g.stroke();
            }
            g.fillStyle = "rgba(255,255,255,.55)";
            g.beginPath();
            g.moveTo(wx + 3, wy + wh - 4);
            g.lineTo(wx + ww * 0.55, wy + 3);
            g.lineTo(wx + ww * 0.75, wy + 3);
            g.lineTo(wx + 8, wy + wh - 4);
            g.fill();
            g.strokeStyle = "#fff8ec";
            g.lineWidth = 2.4;
            g.beginPath();
            g.moveTo(wx + ww / 2, wy);
            g.lineTo(wx + ww / 2, wy + wh);
            g.moveTo(wx, wy + wh / 2);
            g.lineTo(wx + ww, wy + wh / 2);
            g.stroke();
            if (flowers) {
              rr(g, wx - 4, wy + wh + 2, ww + 8, 8, 2);
              g.fillStyle = "#a86a3a";
              g.fill();
              for (let k = 0; k < 6; k++) {
                g.fillStyle = k % 2 ? "#ff6f9a" : "#ffd65b";
                g.beginPath();
                g.arc(wx - 1 + (k * (ww + 2)) / 5, wy + wh + 1, 2.8, 0, 7);
                g.fill();
                g.fillStyle = "#4fae46";
                g.beginPath();
                g.arc(wx + 1 + (k * (ww + 2)) / 5, wy + wh + 3, 2, 0, 7);
                g.fill();
              }
            }
            // The sill: a lit ledge with its shadow on the wall.
            g.fillStyle = rgba(dk(wall, 0.6), 0.3);
            g.fillRect(wx - 4, wy + wh + (flowers ? 11 : 4), ww + 8, 2.5);
            if (!flowers) {
              rr(g, wx - 5, wy + wh + 1, ww + 10, 3.5, 1.2);
              g.fillStyle = "#fff8ec";
              g.fill();
            }
            win.push([wx, wy, ww, wh]);
          });
          // Ivy climbing one corner of every other house.
          if (sd % 2) {
            const vx = sd % 4 === 1 ? x0 + 4 : x1 - 6;
            g.strokeStyle = "#5a7a34";
            g.lineWidth = 1.2;
            g.beginPath();
            g.moveTo(vx, -12);
            for (let y = -12; y > top + 12; y -= 6)
              g.lineTo(vx + Math.sin(y * 0.3) * 4, y);
            g.stroke();
            for (let y = -14; y > top + 10; y -= 3.2) {
              const lx = vx + Math.sin(y * 0.3) * 4 + (rnd() - 0.5) * 12;
              g.fillStyle = rnd() < 0.5 ? "#4f9a3c" : "#6fbf4a";
              g.beginPath();
              g.ellipse(lx, y, 3, 2.2, rnd() * 3, 0, 7);
              g.fill();
            }
          }
          // chimney (behind the roof, as it always was)
          if (chimney) {
            const cx = x0 + w * 0.72;
            g.fillStyle = vg(g, ridge, top, "#d77a5a", "#9a4a32");
            g.fillRect(cx, ridge + roofH * 0.1, 18, roofH * 0.6);
            g.strokeStyle = "#5e2a1a";
            g.lineWidth = 1.8;
            g.strokeRect(cx, ridge + roofH * 0.1, 18, roofH * 0.6);
            g.strokeStyle = "rgba(94,42,26,.45)";
            g.lineWidth = 0.8;
            for (
              let r = 0, y = ridge + roofH * 0.1 + 5;
              y < ridge + roofH * 0.7;
              y += 5, r++
            ) {
              g.beginPath();
              g.moveTo(cx, y);
              g.lineTo(cx + 18, y);
              for (let bx = cx + (r % 2 ? 3 : 7.5); bx < cx + 18; bx += 9) {
                g.moveTo(bx, y - 5);
                g.lineTo(bx, y);
              }
              g.stroke();
            }
            g.fillStyle = "rgba(255,220,200,.3)";
            g.fillRect(cx + 1, ridge + roofH * 0.1, 3, roofH * 0.6);
            g.fillStyle = "#6a3424";
            g.fillRect(cx - 3, ridge + roofH * 0.1 - 6, 24, 7);
            g.fillStyle = "#3a1c12";
            g.fillRect(cx + 2, ridge + roofH * 0.1 - 7, 14, 2);
          }
          // roof (hip, with tile rows)
          const ov = 14,
            inset = w * 0.22;
          const roofPath = () => {
            g.beginPath();
            g.moveTo(x0 - ov, top + 4);
            g.lineTo(x1 + ov, top + 4);
            g.lineTo(x1 + ov + depth, top + 4 - depth * 0.45);
            g.lineTo(x1 - inset + depth * 0.6, ridge);
            g.lineTo(x0 + inset, ridge);
            g.closePath();
          };
          roofPath();
          g.fillStyle = dk(roof, 0.5);
          g.lineWidth = 6;
          g.strokeStyle = dk(roof, 0.55);
          g.stroke();
          roofPath();
          g.fillStyle = vg(g, ridge, top, lt(roof, 0.2), roof, dk(roof, 0.15));
          g.fill();
          g.save();
          roofPath();
          g.clip();
          // side plane darker
          g.beginPath();
          g.moveTo(x1 + ov, top + 4);
          g.lineTo(x1 + ov + depth, top + 4 - depth * 0.45);
          g.lineTo(x1 - inset + depth * 0.6, ridge);
          g.lineTo(x1 - inset, ridge + 2);
          g.closePath();
          g.fillStyle = rgba(dk(roof, 0.5), 0.45);
          g.fill();
          // Tiles row by row: each a shade lighter or darker than the
          // next, staggered, with its lit lower lip and a shadow line.
          for (let y = ridge + 8, row = 0; y < top + 4; y += 11, row++) {
            for (
              let x = x0 - ov - 10 + (row % 2) * 6;
              x < x1 + ov + depth;
              x += 12
            ) {
              const v = rnd();
              if (v < 0.3 || v > 0.82) {
                g.fillStyle =
                  v < 0.3
                    ? rgba(dk(roof, 0.3), 0.2)
                    : rgba(lt(roof, 0.4), 0.18);
                g.beginPath();
                g.moveTo(x + 0.8, y - 4);
                g.lineTo(x + 0.8, y);
                g.arc(x + 6, y, 5.2, Math.PI, 0, true);
                g.lineTo(x + 11.2, y - 4);
                g.closePath();
                g.fill();
              }
            }
            g.strokeStyle = rgba(dk(roof, 0.6), 0.8);
            g.lineWidth = 2.2;
            g.beginPath();
            for (
              let x = x0 - ov - 10 + (row % 2) * 6;
              x < x1 + ov + depth;
              x += 12
            ) {
              g.moveTo(x, y);
              g.arc(x + 6, y, 6, Math.PI, 0, true);
            }
            g.stroke();
            g.strokeStyle = rgba(lt(roof, 0.5), 0.35);
            g.lineWidth = 1;
            g.beginPath();
            for (
              let x = x0 - ov - 10 + (row % 2) * 6;
              x < x1 + ov + depth;
              x += 12
            ) {
              g.moveTo(x + 1.5, y + 3.5);
              g.arc(x + 6, y + 1.5, 4.5, Math.PI * 0.8, Math.PI * 0.2, true);
            }
            g.stroke();
          }
          // A few patches of moss on the tiles.
          for (let k = 0; k < 4; k++) {
            g.fillStyle = "rgba(110,150,70,.35)";
            g.beginPath();
            g.ellipse(
              x0 + rnd() * w,
              ridge + roofH * (0.4 + rnd() * 0.5),
              4 + rnd() * 5,
              2 + rnd() * 2,
              0,
              0,
              7,
            );
            g.fill();
          }
          g.fillStyle = "rgba(255,255,255,.18)";
          g.fillRect(x0, ridge, w, 6);
          g.restore();
          g.fillStyle = dk(roof, 0.25);
          rr(
            g,
            x0 + inset - 4,
            ridge - 5,
            w - inset * 2 + depth * 0.6 + 8,
            8,
            4,
          );
          g.fill();
          rr(g, x0 - ov - 2, top + 1, w + ov * 2 + 4, 8, 4);
          g.fillStyle = dk(roof, 0.2);
          g.fill();
          if (sign) {
            rr(g, -w * 0.34, top + 5, w * 0.68, 23, 7);
            g.fillStyle = sign.bg || "#2a1f4c";
            g.fill();
            g.fillStyle = sign.fg || "#fff4d6";
            g.font = `400 17px ${canvasDisplay()}`;
            g.textAlign = "center";
            g.fillText(sign.t, 0, top + 22.5);
          }
          return {
            win,
            lamp: [lx, ly - 1.5],
            chimney: chimney
              ? [x0 + w * 0.72 + 9, ridge + roofH * 0.1 - 8]
              : null,
          };
        },
      ),
    );
  }
  const foodTruck = () =>
    memo("truck", () =>
      sprite(320, 200, 165, 180, (g: CanvasRenderingContext2D) => {
        shadow(g, 0, -2, 120, 16, 0.3);
        // body
        rr(g, -116, -138, 232, 118, 22);
        g.fillStyle = vg(g, -138, -20, "#b8f0dc", "#6fd0b4", "#3fa38a");
        g.fill();
        g.strokeStyle = "#1f6b5a";
        g.lineWidth = 2.5;
        g.stroke();
        // Gloss on the paint: a long soft reflection along the upper body,
        // and the body darkening toward its sill.
        g.save();
        rr(g, -116, -138, 232, 118, 22);
        g.clip();
        g.fillStyle = "rgba(255,255,255,.28)";
        rr(g, -108, -136, 200, 8, 4);
        g.fill();
        g.fillStyle = "rgba(20,70,60,.18)";
        g.fillRect(-116, -40, 232, 20);
        // Panel seams and rivets.
        g.strokeStyle = "rgba(20,80,66,.45)";
        g.lineWidth = 1;
        for (const x of [-60, 4, 66]) {
          g.beginPath();
          g.moveTo(x, -46);
          g.lineTo(x, -22);
          g.stroke();
        }
        g.fillStyle = "rgba(255,255,255,.55)";
        for (let x = -108; x < 110; x += 12) {
          g.beginPath();
          g.arc(x, -42, 0.9, 0, 7);
          g.fill();
        }
        g.restore();
        rr(g, -116, -60, 232, 14, 0);
        g.fillStyle = "#ff9bd2";
        g.fill();
        g.fillStyle = "rgba(255,255,255,.35)";
        g.fillRect(-114, -59, 228, 2);
        // A lightning-bolt badge on the lower panel.
        g.save();
        g.translate(-28, -33);
        g.fillStyle = "#2a1f4c";
        g.beginPath();
        g.arc(0, 0, 9, 0, 7);
        g.fill();
        g.fillStyle = "#ffd84a";
        g.beginPath();
        g.moveTo(1.5, -6.5);
        g.lineTo(-4, 1);
        g.lineTo(-0.5, 1);
        g.lineTo(-2, 6.5);
        g.lineTo(4, -1.5);
        g.lineTo(0.5, -1.5);
        g.closePath();
        g.fill();
        g.restore();
        // cab
        rr(g, 70, -122, 40, 46, 10);
        g.fillStyle = vg(g, -122, -76, "#dff6ff", "#7cb8e0");
        g.fill();
        g.strokeStyle = "#1f6b5a";
        g.lineWidth = 2;
        g.stroke();
        // Glare across the windscreen, a mirror and a headlight.
        g.fillStyle = "rgba(255,255,255,.55)";
        g.beginPath();
        g.moveTo(76, -82);
        g.lineTo(92, -118);
        g.lineTo(100, -118);
        g.lineTo(84, -82);
        g.closePath();
        g.fill();
        g.fillStyle = "#1f6b5a";
        g.fillRect(110, -112, 6, 2);
        rr(g, 114, -118, 5, 12, 2);
        g.fill();
        g.fillStyle = "#fff6c8";
        g.beginPath();
        g.ellipse(112, -40, 4, 6, 0, 0, 7);
        g.fill();
        g.strokeStyle = "#1f6b5a";
        g.lineWidth = 1.2;
        g.stroke();
        // Chrome bumper.
        rr(g, 88, -29, 24, 6, 3);
        g.fillStyle = vg(g, -29, -23, "#f2f6fb", "#8f98aa");
        g.fill();
        // serving window + counter
        rr(g, -96, -124, 150, 56, 8);
        g.fillStyle = "#2a1f4c";
        g.fill();
        g.strokeStyle = "#1f6b5a";
        g.stroke();
        // Inside the window: a warm-lit back wall, shelves of jars, and the
        // barista in an apron behind the cups.
        g.fillStyle = vg(g, -118, -74, "#5a4890", "#3c2f6a");
        g.fillRect(-90, -118, 138, 44);
        g.fillStyle = "rgba(255,220,150,.22)";
        g.fillRect(-90, -118, 138, 10);
        g.fillStyle = "#2a1f4c";
        g.fillRect(-90, -101, 138, 2);
        for (let k = 0; k < 9; k++) {
          g.fillStyle = ["#ff9bd2", "#8fd0ff", "#ffd65b", "#c9a36a"][k % 4];
          rr(g, -86 + k * 15, -110, 6, 8, 1.5);
          g.fill();
        }
        g.save();
        g.translate(34, -78);
        g.fillStyle = "#f2a556";
        ell(g, 0, -20, 6.5, 6.5);
        g.fill();
        g.fillStyle = "#2a1f4c";
        ell(g, 0, -26, 7, 3);
        g.fill();
        g.fillStyle = "#ff6f9a";
        rr(g, -7, -14, 14, 14, 3);
        g.fill();
        g.fillStyle = "#fff6e8";
        rr(g, -4.5, -11, 9, 11, 2);
        g.fill();
        g.fillStyle = "#1c1820";
        g.beginPath();
        g.arc(-2, -21, 0.9, 0, 7);
        g.arc(2.2, -21, 0.9, 0, 7);
        g.fill();
        g.strokeStyle = "#7a3e26";
        g.lineWidth = 0.8;
        g.beginPath();
        g.arc(0.2, -18.6, 1.6, 0.2, Math.PI - 0.2);
        g.stroke();
        g.restore();
        (
          [
            ["#c9a36a", -70],
            ["#ff9bd2", -40],
            ["#8fd0ff", -10],
            ["#c47dff", 20],
          ] as const
        ).forEach(([c, x]) => {
          g.fillStyle = "rgba(255,255,255,.85)";
          rr(g, x - 7, -104, 14, 26, 3);
          g.fill();
          g.fillStyle = c;
          rr(g, x - 6, -96, 12, 17, 2);
          g.fill();
          g.fillStyle = "#3a2214";
          for (let k = 0; k < 3; k++) {
            g.beginPath();
            g.arc(x - 3 + k * 3, -82, 1.6, 0, 7);
            g.fill();
          }
          g.fillStyle = "#ffd65b";
          g.fillRect(x + 1, -112, 2, 10);
        });
        rr(g, -104, -70, 166, 10, 4);
        g.fillStyle = "#f6e7cf";
        g.fill();
        g.strokeStyle = "#8a6a3a";
        g.stroke();
        // awning
        g.save();
        g.beginPath();
        g.moveTo(-108, -128);
        g.lineTo(62, -128);
        g.lineTo(74, -150);
        g.lineTo(-120, -150);
        g.closePath();
        g.clip();
        for (let i = 0; i < 9; i++) {
          g.fillStyle = i % 2 ? "#fff6e8" : "#ff6f9a";
          g.fillRect(-120 + i * 22, -152, 22, 26);
        }
        g.restore();
        for (let i = 0; i < 9; i++) {
          g.fillStyle = i % 2 ? "#fff6e8" : "#ff6f9a";
          g.beginPath();
          g.arc(-97 + i * 19, -128, 9.5, 0, Math.PI);
          g.fill();
          g.strokeStyle = "rgba(150,40,70,.35)";
          g.lineWidth = 0.8;
          g.stroke();
        }
        // The awning's top lit, a shade line along its fold, and its
        // support rods down to the body.
        g.fillStyle = "rgba(255,255,255,.35)";
        g.beginPath();
        g.moveTo(-120, -150);
        g.lineTo(74, -150);
        g.lineTo(72, -146);
        g.lineTo(-118, -146);
        g.closePath();
        g.fill();
        g.strokeStyle = "rgba(120,30,60,.3)";
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(-108, -129);
        g.lineTo(62, -129);
        g.stroke();
        g.strokeStyle = "#8f98aa";
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(-104, -128);
        g.lineTo(-100, -122);
        g.moveTo(56, -128);
        g.lineTo(52, -122);
        g.stroke();
        // roof sign: giant boba cup
        rr(g, -40, -178, 80, 26, 10);
        g.fillStyle = "#2a1f4c";
        g.fill();
        g.fillStyle = "#ffd84a";
        g.font = `400 16px ${canvasDisplay()}`;
        g.textAlign = "center";
        g.fillText("VOLT BOBA", 0, -160);
        g.save();
        g.translate(78, -150);
        g.rotate(0.15);
        rr(g, -13, -30, 26, 34, 5);
        g.fillStyle = "rgba(255,255,255,.9)";
        g.fill();
        g.strokeStyle = "#1f6b5a";
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = "#e7b98a";
        rr(g, -11, -20, 22, 22, 3);
        g.fill();
        g.fillStyle = "#3a2214";
        for (let k = 0; k < 5; k++) {
          g.beginPath();
          g.arc(-7 + k * 3.5, -2, 2.4, 0, 7);
          g.fill();
        }
        g.fillStyle = "#ff6f9a";
        g.fillRect(2, -44, 4, 18);
        g.restore();
        // Shade under the awning on the body.
        g.fillStyle = "rgba(20,60,50,.18)";
        g.fillRect(-106, -128, 170, 6);
        // A string of bulbs under the awning's scallops.
        g.strokeStyle = "rgba(40,30,60,.6)";
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(-104, -116);
        g.quadraticCurveTo(-20, -108, 60, -116);
        g.stroke();
        for (let i = 0; i < 9; i++) {
          const t = i / 8,
            bx = -104 + t * 164,
            by = -116 + Math.sin(t * Math.PI) * 4;
          g.fillStyle = ["#ffe9a8", "#ffb3d1", "#bfe3ff"][i % 3];
          g.beginPath();
          g.arc(bx, by + 2, 1.8, 0, 7);
          g.fill();
        }
        // Wheels: dark arches, treaded tyres, hubcaps with a glint.
        [-70, 60].forEach((x) => {
          g.fillStyle = "#123f36";
          g.beginPath();
          g.arc(x, -18, 22, Math.PI, 0);
          g.fill();
          g.fillStyle = "#1c1f2c";
          g.beginPath();
          g.arc(x, -18, 18, 0, 7);
          g.fill();
          g.strokeStyle = "#2c3142";
          g.lineWidth = 1.4;
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * Math.PI * 2;
            g.beginPath();
            g.moveTo(x + Math.cos(a) * 15, -18 + Math.sin(a) * 15);
            g.lineTo(x + Math.cos(a) * 18, -18 + Math.sin(a) * 18);
            g.stroke();
          }
          ball(g, x, -18, 8.5, "#c9cfdc", 0.6);
          g.fillStyle = "#6f7890";
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * Math.PI * 2;
            g.beginPath();
            g.arc(x + Math.cos(a) * 4.5, -18 + Math.sin(a) * 4.5, 1, 0, 7);
            g.fill();
          }
          g.fillStyle = "rgba(255,255,255,.8)";
          g.beginPath();
          g.arc(x - 3, -21, 1.6, 0, 7);
          g.fill();
        });
        // The menu board: a wooden A-frame with a slate, three drinks
        // each with its colour dot, and a chalk border.
        g.save();
        g.translate(-138, -4);
        g.strokeStyle = "#4e321c";
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(-16, 0);
        g.lineTo(-12, -14);
        g.moveTo(16, 0);
        g.lineTo(12, -14);
        g.stroke();
        rr(g, -20, -58, 40, 48, 4);
        g.fillStyle = vg(g, -58, -10, "#d39a58", "#8a5a30");
        g.fill();
        g.strokeStyle = "#5e3a1c";
        g.lineWidth = 1.2;
        g.stroke();
        g.fillStyle = "rgba(255,230,190,.45)";
        g.fillRect(-18, -56, 36, 1.6);
        rr(g, -16, -54, 32, 40, 2);
        g.fillStyle = "#26352f";
        g.fill();
        g.strokeStyle = "rgba(255,251,230,.35)";
        g.lineWidth = 0.7;
        g.setLineDash([2, 2]);
        rr(g, -14, -52, 28, 36, 1.5);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = "#ffd65b";
        g.font = `400 8px ${canvasDisplay()}`;
        g.textAlign = "center";
        g.fillText(t("plaza.boba.menu"), 0, -44, 26);
        g.font = `700 7px ${canvasBody()}`;
        g.textAlign = "left";
        [
          ["Volt", "#ffd84a"],
          [t("plaza.boba.berry"), "#ff9bd2"],
          [t("plaza.boba.taro"), "#c47dff"],
        ].forEach(([flavour, c], i) => {
          const yy = -34 + i * 8;
          g.fillStyle = c;
          g.beginPath();
          g.arc(-9, yy - 2.4, 2, 0, 7);
          g.fill();
          g.fillStyle = "#fffbe6";
          g.fillText(flavour, -5, yy, 18);
        });
        g.restore();
        return { glow: [-20, -95] };
      }),
    );
  /* ---------------- animals (gfx-animals.ts, drawn facing +x) ---------------- */
  const ANIMALS = makeAnimals({ memo, blit, shadow, lt, dk, mix, rgba });
  /**
   * Forget every baked sprite (2× canvases, ~45 MB once the Plaza has been
   * visited; the animals' 3× parts are in the same cache). A scene that is
   * open keeps the sprites it holds (nothing is blanked); the next visit
   * paints them again. Used where memory is short (an iPhone opening a
   * battle), see releaseHubArt in main.ts.
   */
  function release() {
    cache.clear();
    shadows.clear();
  }
  return {
    R,
    memo,
    mix,
    lt,
    dk,
    rgba,
    rnd,
    srand,
    sprite,
    blit,
    shadow,
    treeShadow,
    release,
    usePainted,
    cached,
    ball,
    tree,
    drawTree,
    bush,
    rock,
    lamp,
    bench,
    rodRack,
    bucket,
    tackleBox,
    reeds,
    rowboat,
    chalkboard,
    parasol,
    flowerPot,
    house,
    foodTruck,
    dog: ANIMALS.dog,
    duck: ANIMALS.duck,
    bird: ANIMALS.bird,
    cat: ANIMALS.cat,
    butterfly: ANIMALS.butterfly,
    fish: ANIMALS.fish,
    dragonfly: ANIMALS.dragonfly,
    warmAnimalPoses: ANIMALS.warmPoses,
    BREEDS: ANIMALS.BREEDS,
  };
})();

export { GFX };
export type { Sprite };
