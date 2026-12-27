/**
 * Painted dens (docs/lobby-dens.md, "Painted layers"): a den's still parts
 * painted with the PvP courts' brush (noise texture, the shared sun from the
 * upper left, soft light and cast shadows), baked once into pictures that
 * sit inside the den's SVG under its ink-drawn props and its moving pieces.
 *
 * Painted when the pictures are made, never in the game (owner's Lobby was
 * slow to start, 8 Dec: every start paid seconds of painting): `paint-build.ts`
 * runs this in a browser page for `scripts/den-paint/`, which saves each
 * den's pictures and markup into `lobby-dens/painted/`. The game loads those
 * (index.ts). A den with a painter (`lobby-dens/paint/<id>.ts`) marks where
 * each picture goes with `paintSlot()` (kit.ts).
 */
import { blob, shadowLayer, texture } from "../courts/kit";
import {
  clamp01,
  css,
  fbm,
  hex,
  mix,
  rng,
  valueNoise,
  type RGB,
} from "../world-art/kit";
import type { PaintRect } from "./kit";

export type Ctx = CanvasRenderingContext2D;
export {
  blob,
  clamp01,
  css,
  fbm,
  hex,
  mix,
  rng,
  shadowLayer,
  texture,
  valueNoise,
  type RGB,
};

/** One picture: the drawing's rect it covers, and how it is painted. */
export type DenLayer = PaintRect & {
  /** Soft light and shade only: baked at half the density. */
  soft?: boolean;
  /**
   * Times the den's density, for a small picture seen up close (a view
   * through a window): a few hundred pixels across, so it stays sharp
   * on any screen.
   */
  dense?: number;
  /** Covers its whole rect (a floor): baked without transparency. */
  opaque?: boolean;
  paint(c: Ctx): void | Promise<void>;
};
export type DenPaint = Record<string, DenLayer>;

/**
 * Device pixels per drawing unit the pictures are painted at: 1, what a
 * phone needs (844×390 at 3× asks for 1.6; every edge that has to be sharp
 * stays drawn in the SVG). One size for every device, since the pictures
 * are made once and shipped (docs/lobby-dens.md).
 */
export const paintScale = () => 1;

/** A data URL as a short blob URL (the drawing's markup stays small). */
function blobUrl(data: string) {
  const comma = data.indexOf(",");
  const type = data.slice(5, data.indexOf(";"));
  const bin = atob(data.slice(comma + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type }));
}
let room: Document | undefined;
/**
 * A hidden page of its own where props are laid out to be measured: one
 * frame put in once, at the loading screen. Measuring in the game's own
 * page would add a box to its body, and the page's body :has() rules make
 * every such change restyle the whole Lobby (lobby-covered.spec.ts).
 */
export function measuringRoom(): Document {
  if (room?.body) return room;
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText =
    "position:fixed;left:-99999px;top:0;width:1600px;height:720px;border:0;visibility:hidden;pointer-events:none";
  document.body.appendChild(frame);
  room = frame.contentDocument!;
  room.open();
  room.write('<!doctype html><html><body style="margin:0"></body></html>');
  room.close();
  return room;
}

/** One prop to repaint: its markup and the density to paint it at. */
export type BakeJob = { name: string; markup: string; dense: number };
export type Baked = { url: string; x: number; y: number; w: number; h: number };

/**
 * Repaint ink-drawn props (kit.ts bake()) in the painted look: the same
 * shapes, their ink lines thinned to a warm brown hairline, then lit like
 * the courts (light from the upper left): a soft shade inside the edges
 * that face away, a soft light inside those that face it, and a faint
 * grain. Each prop is measured in a hidden drawing first (one layout for
 * all of them, at load, never in a battle), so its picture covers it.
 */
export async function bakeMarkups(
  jobs: readonly BakeJob[],
  defs: string,
  scale = paintScale(),
): Promise<Record<string, Baked>> {
  const NS = "http://www.w3.org/2000/svg";
  const doc = measuringRoom();
  const probe = doc.createElementNS(NS, "svg");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:fixed;left:-9999px;top:0;width:10px;height:10px;visibility:hidden;pointer-events:none";
  probe.innerHTML = defs + jobs.map((j) => `<g>${j.markup}</g>`).join("");
  doc.body.appendChild(probe);
  const boxes = Array.from(probe.children)
    .filter((e) => e.tagName.toLowerCase() === "g")
    .map((g) => (g as SVGGElement).getBBox());
  probe.remove();
  const out: Record<string, Baked> = {};
  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i],
      box = boxes[i];
    if (!box || box.width < 1 || box.height < 1) continue;
    const pad = 3;
    const r = {
      x: Math.floor(box.x - pad),
      y: Math.floor(box.y - pad),
      w: Math.ceil(box.width + pad * 2),
      h: Math.ceil(box.height + pad * 2),
    };
    const d = scale * job.dense;
    const W = Math.ceil(r.w * d),
      H = Math.ceil(r.h * d);
    const markup = job.markup
      .replace(/stroke="#0d0d0f"/g, 'stroke="#4a2e1c"')
      .replace(/fill="#0d0d0f"/g, 'fill="#2e1e14"')
      .replace(
        /stroke-width="([\d.]+)"/g,
        (_, v: string) => `stroke-width="${Math.round(Number(v) * 55) / 100}"`,
      );
    const src = URL.createObjectURL(
      new Blob(
        [
          `<svg xmlns="${NS}" viewBox="${r.x} ${r.y} ${r.w} ${r.h}" width="${W}" height="${H}" preserveAspectRatio="none">${defs}${markup}</svg>`,
        ],
        { type: "image/svg+xml" },
      ),
    );
    try {
      const img = new Image();
      img.src = src;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const c = cv.getContext("2d");
      if (!c) continue;
      c.drawImage(img, 0, 0, W, H);
      volume(c, W, H, d);
      out[job.name] = { url: blobUrl(cv.toDataURL("image/png")), ...r };
      cv.width = cv.height = 0;
    } catch {
      // This prop stays drawn in ink.
    } finally {
      URL.revokeObjectURL(src);
    }
    await tick();
  }
  return out;
}

let grain: HTMLCanvasElement | undefined;
/** A small tile of soft speckle, for the painted props' grain. */
function grainTile() {
  if (grain) return grain;
  grain = document.createElement("canvas");
  grain.width = grain.height = 96;
  const g = grain.getContext("2d")!;
  const img = g.createImageData(96, 96);
  for (let i = 0; i < 96 * 96; i++) {
    const v = valueNoise((i % 96) / 1.6, Math.floor(i / 96) / 1.6, 5);
    const k = i * 4;
    img.data[k] = img.data[k + 1] = img.data[k + 2] = v > 0.5 ? 255 : 30;
    img.data[k + 3] = Math.abs(v - 0.5) * 2 * 255;
  }
  g.putImageData(img, 0, 0);
  return grain;
}
/**
 * Light and shade inside a painted prop's edges, and its grain (the
 * Plaza's props take it too: plaza/paint/props.ts).
 */
export function volume(c: Ctx, W: number, H: number, d: number) {
  const inv = document.createElement("canvas");
  inv.width = W;
  inv.height = H;
  const g = inv.getContext("2d")!;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "destination-out";
  g.drawImage(c.canvas, 0, 0);
  c.save();
  c.globalCompositeOperation = "source-atop";
  // Shade inside the edges facing away from the light (lower right)...
  c.shadowColor = "rgba(46,22,8,.5)";
  c.shadowBlur = 6 * d;
  c.shadowOffsetX = -2.5 * d;
  c.shadowOffsetY = -3.5 * d;
  c.drawImage(inv, 0, 0);
  // ...and light inside those facing it (upper left).
  c.shadowColor = "rgba(255,248,230,.5)";
  c.shadowBlur = 5 * d;
  c.shadowOffsetX = 2 * d;
  c.shadowOffsetY = 2.5 * d;
  c.drawImage(inv, 0, 0);
  c.shadowColor = "transparent";
  // A gentle fall of light across the whole prop.
  const fall = c.createLinearGradient(0, 0, W, H);
  fall.addColorStop(0, "rgba(255,246,226,.1)");
  fall.addColorStop(1, "rgba(40,20,8,.12)");
  c.fillStyle = fall;
  c.fillRect(0, 0, W, H);
  c.globalAlpha = 0.035;
  c.fillStyle = c.createPattern(grainTile(), "repeat")!;
  c.fillRect(0, 0, W, H);
  c.restore();
  inv.width = inv.height = 0;
}

let lastBreath = 0;
/**
 * Let the page breathe once about 25 ms of baking has gone by (the loading
 * screen keeps moving), but not between every small piece: on a busy page
 * each breath waits for a frame.
 */
const tick = async () => {
  if (performance.now() - lastBreath < 25) return;
  await new Promise((r) => setTimeout(r));
  lastBreath = performance.now();
};
const baked = new Map<string, Promise<Record<string, string>>>();
/**
 * Bake a den's pictures at `scale` (once per den and scale) into blob URLs,
 * one layer at a time, letting the page breathe between them.
 */
export function bakePaint(
  key: string,
  paint: DenPaint,
  scale = paintScale(),
): Promise<Record<string, string>> {
  const id = `${key}@${scale}`;
  let job = baked.get(id);
  if (!job) {
    job = (async () => {
      const urls: Record<string, string> = {};
      for (const [name, layer] of Object.entries(paint)) {
        await tick();
        const s = layer.soft ? scale / 2 : scale * (layer.dense ?? 1);
        const cv = document.createElement("canvas");
        cv.width = Math.ceil(layer.w * s);
        cv.height = Math.ceil(layer.h * s);
        const c = cv.getContext("2d", { alpha: !layer.opaque });
        if (!c) continue;
        c.setTransform(s, 0, 0, s, -layer.x * s, -layer.y * s);
        await layer.paint(c);
        await tick();
        // Encoded here and now (a few ms a picture): toBlob's callback
        // waits behind the page's frames, a second or more on a busy page.
        // An opaque floor is JPEG: several times faster, far smaller.
        urls[name] = blobUrl(
          cv.toDataURL(layer.opaque ? "image/jpeg" : "image/png", 0.92),
        );
        cv.width = cv.height = 0;
      }
      return urls;
    })();
    job.catch(() => baked.delete(id));
    baked.set(id, job);
  }
  return job;
}

/**
 * The courts' texture(), painted in strips of about `per` texels with a
 * breath between them, so a big floor never holds the page for long (the
 * loading screen keeps animating while a den bakes).
 */
export async function textureStrips(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  cell: number,
  color: Parameters<typeof texture>[6],
  per = 30000,
) {
  const rows = Math.max(1, Math.floor(per / Math.ceil(w / cell))) * cell;
  for (let y = y0; y < y0 + h; y += rows) {
    texture(c, x0, y, w, Math.min(rows, y0 + h - y), cell, color);
    await tick();
  }
}

/** A repeatable 0..1 for whole numbers (a plank's tone, a knot). */
export function hash01(a: number, b = 0) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** A quad's points, for soft shapes (light through a pane, a shadow). */
export function quad(c: Ctx, pts: readonly (readonly [number, number])[]) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}

/** Soft light: shapes filled solid, blurred, laid on in a warm colour. */
export const softLight = (
  c: Ctx,
  draw: (s: Ctx) => void,
  alpha: number,
  blur: number,
  tint = "255,236,190",
) => shadowLayer(c, draw, alpha, blur, tint);
/** Soft shade: the courts' cast shadows, blurred once, never stacking. */
export const softShade = (
  c: Ctx,
  draw: (s: Ctx) => void,
  alpha: number,
  blur: number,
  tint = "40,22,10",
) => shadowLayer(c, draw, alpha, blur, tint);

/** A linear shade over a rect, `from` to `to` (rgba strings). */
export function band(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: readonly (readonly [number, string])[],
) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([at, col]) => g.addColorStop(at, col));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

/** A colour nudged lighter (k > 0) or darker (k < 0). */
export const shade = (col: RGB, k: number): RGB =>
  k >= 0
    ? mix(col, [255, 246, 226], clamp01(k))
    : mix(col, [30, 16, 8], clamp01(-k));

// ───────────────────────── every den, painted ─────────────────────────

/** Classes a still piece may carry (its palette, or what the Lobby reads). */
const STILL_CLASS = /^(w|wd|wh|wo|wo2|den-prop|den-ground)$/;
const SKIP =
  /^(defs|style|image|pattern|clippath|mask|filter|lineargradient|radialgradient|title|desc|metadata)$/;
/** Whether the Lobby moves, turns or reads this element by its class. */
const isLive = (e: Element) =>
  e.hasAttribute("data-bake") ||
  (e.getAttribute("class") ?? "")
    .split(/\s+/)
    .some((k) => k && !STILL_CLASS.test(k));
/**
 * Light: a glow, a fire's warmth, a lamp's beam, a hologram (a gradient that
 * fades to nothing). It stays drawn, as it is in ink: painting it gave it a
 * prop's shade inside its soft edge and a shadow on the wall, so a lamp's
 * warm glow turned into a dark blot (owner, 8 Dec, the Treehouse's string
 * lights and firefly jars).
 */
const LIGHT = /^url\(#den-(glow|fire|beam|holo)\)$/;
const isLight = (e: Element): boolean => {
  if (LIGHT.test(e.getAttribute("fill") ?? "")) return true;
  if (e.tagName.toLowerCase() !== "g" || !e.children.length) return false;
  return Array.from(e.children).every(isLight);
};
const holdsLive = (e: Element) =>
  isLive(e) ||
  Array.from(e.querySelectorAll("[class], [data-bake]")).some(isLive);
/** The biggest piece repainted as one picture (a wall or floor stays drawn). */
const MAX_W = 760,
  MAX_H = 440;
/**
 * A prop taller or wider than that (the Snow Cabin's chimney, floor to roof)
 * marks its group `data-whole`: one picture of its own, whatever its size.
 */
const isWhole = (e: Element) => e.hasAttribute("data-whole");

type Run = { parent: Element; nodes: Element[]; box: DOMRect; top: Element };

/**
 * Any den, painted (owner, 8 Dec: "triển khai liền cho những DEN còn lại"):
 * its still pieces found in the drawing and repainted (bakeMarkups), runs
 * of neighbours as one picture each, a swaying piece's contents inside its
 * moving group; then a soft light-and-shade picture on the wall and on the
 * floor (mottle, the room's falloff, each piece's soft shadow). Whatever
 * the Lobby moves or reads by its class stays drawn. Dens with their own
 * painter (Clubhouse) don't come here.
 */
export async function autoPaint(art: string, key: string, outdoor = false) {
  const NS = "http://www.w3.org/2000/svg";
  const doc = measuringRoom();
  const host = doc.createElement("div");
  host.style.cssText =
    "position:fixed;left:-99999px;top:0;width:1600px;height:720px;visibility:hidden;pointer-events:none;contain:strict";
  host.innerHTML = art;
  const svg = host.querySelector("svg")!;
  svg.setAttribute("width", "1600");
  svg.setAttribute("height", "720");
  svg.setAttribute("preserveAspectRatio", "none");
  doc.body.appendChild(host);
  try {
    const rootInv = svg.getScreenCTM()!.inverse();
    const ctm = (e: Element) => (e as SVGGraphicsElement).getScreenCTM()!;
    /** A box in `from`'s space, seen in `to`'s (the root when no `to`). */
    const mapBox = (b: DOMRect, from: Element, to?: Element) => {
      const m = (to ? ctm(to).inverse() : rootInv).multiply(ctm(from));
      const pts = [
        new DOMPoint(b.x, b.y),
        new DOMPoint(b.x + b.width, b.y),
        new DOMPoint(b.x, b.y + b.height),
        new DOMPoint(b.x + b.width, b.y + b.height),
      ].map((p) => p.matrixTransform(m));
      const xs = pts.map((p) => p.x),
        ys = pts.map((p) => p.y);
      return new DOMRect(
        Math.min(...xs),
        Math.min(...ys),
        Math.max(...xs) - Math.min(...xs),
        Math.max(...ys) - Math.min(...ys),
      );
    };
    const runs: Run[] = [];
    const union = (a: DOMRect, b: DOMRect) => {
      const x = Math.min(a.x, b.x),
        y = Math.min(a.y, b.y);
      return new DOMRect(
        x,
        y,
        Math.max(a.right, b.right) - x,
        Math.max(a.bottom, b.bottom) - y,
      );
    };
    const walk = (parent: Element, top: Element | null) => {
      let run: Run | null = null;
      const close = () => {
        if (run) runs.push(run);
        run = null;
      };
      for (const e of Array.from(parent.children)) {
        const tag = e.tagName.toLowerCase();
        const t = top ?? e;
        if (SKIP.test(tag) || isLight(e)) {
          close();
          continue;
        }
        // A piece the Lobby finds by its class (what stands on the floor,
        // the floor itself) keeps its group: its insides are painted.
        if (
          tag === "g" &&
          (e.classList.contains("den-prop") ||
            e.classList.contains("den-ground"))
        ) {
          close();
          walk(e, t);
          continue;
        }
        if (holdsLive(e)) {
          close();
          // A moving group of still pieces (a flag, a leaf): its insides
          // painted, the group still moving. Others: look inside.
          if (tag === "g") walk(e, t);
          continue;
        }
        let b: DOMRect;
        try {
          // In the parent's space: a run's picture sits in its parent.
          b = mapBox((e as SVGGraphicsElement).getBBox(), e, parent);
        } catch {
          close();
          continue;
        }
        if ((b.width > MAX_W || b.height > MAX_H) && !isWhole(e)) {
          close();
          if (tag === "g") walk(e, t);
          continue;
        }
        // Dots, stars, a lit window: too small for their ink to weigh.
        if (b.width * b.height < 400 && !run) {
          close();
          continue;
        }
        const grown: DOMRect | null = run ? union((run as Run).box, b) : b;
        if (run && (grown!.width > MAX_W || grown!.height > MAX_H)) close();
        if (!run) run = { parent, nodes: [], box: b, top: t };
        (run as Run).nodes.push(e);
        (run as Run).box = run === null ? b : union((run as Run).box, b);
      }
      close();
    };
    walk(svg, null);

    // Each run's shape on the page (for its shadow), then its picture.
    const shapes = runs.map((r) => mapBox(r.box, r.parent));
    // The drawing's defs, and every clip or mask drawn beside what it
    // clips (the owl's knot hole): a piece painted without its clip spills
    // past it (owner, 8 Dec: the owl stood out of its hole).
    const defs =
      Array.from(svg.querySelectorAll(":scope > defs"))
        .map((d) => d.outerHTML)
        .join("") +
      Array.from(svg.querySelectorAll("clipPath, mask"))
        .filter((e) => !e.closest("defs"))
        .map((e) => e.outerHTML)
        .join("");
    const vars = svg.getAttribute("style") ?? "";
    const colour = (k: string) =>
      vars.match(new RegExp(`--den-${k}:([^;]+)`))?.[1] ?? "#888";
    const style = `<style>${["w", "wd", "wh", "wo", "wo2"].map((k) => `.${k}{fill:${colour(k)}}`).join("")}</style>`;
    const ser = new XMLSerializer();
    const jobs = runs.map((r, i) => ({
      name: `${key}-${i}`,
      dense: 1.25,
      markup: r.nodes
        .map((n) => ser.serializeToString(n).replace(/ xmlns="[^"]*"/g, ""))
        .join(""),
    }));
    const baked = await bakeMarkups(jobs, style + defs);
    runs.forEach((r, i) => {
      const b = baked[`${key}-${i}`];
      if (!b) return;
      const img = doc.createElementNS(NS, "image");
      img.setAttribute("href", b.url);
      img.setAttribute("x", String(b.x));
      img.setAttribute("y", String(b.y));
      img.setAttribute("width", String(b.w));
      img.setAttribute("height", String(b.h));
      img.setAttribute("preserveAspectRatio", "none");
      r.parent.insertBefore(img, r.nodes[0]);
      r.nodes.forEach((n) => n.remove());
    });

    // What stays drawn (a whole wall, a floor's seams, a rug's edge) gets
    // the same thin warm line as the painted pieces; what moves keeps its.
    svg.querySelectorAll('[stroke="#0d0d0f"]').forEach((e) => {
      let live = false;
      for (let a: Element | null = e; a && a !== svg; a = a.parentElement)
        if (isLive(a)) live = true;
      if (live) return;
      e.setAttribute("stroke", "#4a2e1c");
      const w = Number(e.getAttribute("stroke-width") ?? 1);
      e.setAttribute("stroke-width", String(Math.round(w * 55) / 100));
    });

    // The light and shade on the wall and the floor.
    const onWall = shapes.filter((s) => s.bottom < 470 && s.width < 600);
    const onFloor = shapes.filter(
      (s) => s.bottom >= 470 && s.y < 520 && s.width < 600,
    );
    const urls = await bakePaint(key + "-light", {
      wall: {
        x: -400,
        y: -300,
        w: 2400,
        h: 760,
        soft: true,
        paint: async (c) => {
          await textureStrips(c, -400, -300, 2400, 760, 6, (x, y) => {
            const v = fbm(x / 120, y / 120, 91, 2) - 0.5;
            return v > 0 ? [255, 248, 232, v * 34] : [50, 30, 18, -v * 38];
          });
          band(c, -400, -300, 2400, 760, 300, 0, 2000, 0, [
            [0, "rgba(40,24,12,.1)"],
            [0.3, "rgba(40,24,12,0)"],
            [0.7, "rgba(40,24,12,0)"],
            [1, "rgba(40,24,12,.12)"],
          ]);
          if (!outdoor)
            softShade(
              c,
              (s) =>
                onWall.forEach((r) =>
                  s.fillRect(r.x + 12, r.y + 14, r.width, r.height),
                ),
              0.26,
              20,
            );
        },
      },
      floor: {
        x: -400,
        y: 460,
        w: 2400,
        h: 540,
        soft: true,
        paint: async (c) => {
          await textureStrips(c, -400, 460, 2400, 540, 6, (x, y) => {
            const v = fbm(x / 90, y / 50, 92, 2) - 0.5;
            return v > 0 ? [255, 246, 228, v * 30] : [40, 22, 10, -v * 36];
          });
          band(c, -400, 460, 2400, 60, 0, 460, 0, 520, [
            [0, "rgba(30,16,8,.3)"],
            [1, "rgba(30,16,8,0)"],
          ]);
          softShade(
            c,
            (s) =>
              onFloor.forEach((r) =>
                quad(s, [
                  [r.x, r.bottom - 6],
                  [r.right, r.bottom - 6],
                  [r.right + r.height * 0.3, r.bottom + 10],
                  [r.x + r.height * 0.2, r.bottom + 12],
                ]),
              ),
            0.32,
            16,
          );
        },
      },
    });
    const layer = (name: string, y: number, h: number) => {
      const img = doc.createElementNS(NS, "image");
      if (urls[name]) img.setAttribute("href", urls[name]);
      img.setAttribute("class", "den-paint");
      img.setAttribute("x", "-400");
      img.setAttribute("y", String(y));
      img.setAttribute("width", "2400");
      img.setAttribute("height", String(h));
      img.setAttribute("preserveAspectRatio", "none");
      return img;
    };
    // The wall's picture under the first painted piece; the floor's after
    // the floor itself (what lies flat on it), under what stands on it.
    const kids = Array.from(svg.children);
    const firstTop = runs.length
      ? kids.find((k) => k === runs[0].top || k.contains(runs[0].top))
      : undefined;
    if (firstTop) svg.insertBefore(layer("wall", -300, 760), firstTop);
    const grounds = kids.filter((k) => k.classList.contains("den-ground"));
    const lastGround = grounds[grounds.length - 1];
    if (lastGround)
      svg.insertBefore(layer("floor", 460, 540), lastGround.nextSibling);

    svg.removeAttribute("width");
    svg.removeAttribute("height");
    svg.setAttribute("preserveAspectRatio", "xMidYMax slice");
    return svg.outerHTML;
  } finally {
    host.remove();
  }
}
