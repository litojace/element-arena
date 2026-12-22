/**
 * A painted den's moving pieces lifted out of its SVG (docs/lobby-dens.md,
 * "Moving pieces, composited"). Chrome repaints an SVG whole whenever a
 * piece inside it moves: a den's sways, flames and twinkles repainted the
 * Lobby's whole backdrop at every refresh (15 Dec 2026: about 80 paints a
 * second at 3440×1440). So each moving piece (`.den-m`, kit.ts `moves()`)
 * becomes an HTML box of its own, which the compositor turns and fades by
 * `transform` and `opacity` without painting again, and the drawing round
 * it stays still.
 *
 * Run by `scripts/den-paint` in a browser page (it measures each piece),
 * never by the game: the painted markup ships already split.
 *
 * What it makes, in the order the drawing paints, so what stood in front of
 * a piece still does:
 *
 * - the den's own `<svg>`: everything still that comes before its first
 *   moving piece, and every definition (the camera and the tests find it
 *   as before);
 * - `.den-plane > .den-k`, in drawing units (lobby-dens.css and index.ts
 *   scale it as the `<svg>`'s `xMidYMax slice` does), holding in turn each
 *   moving piece and the still run drawn after it (`.den-run`, a `<svg>`).
 *
 * A moving piece is a box with its classes (`den-m` and its loop's) the
 * size of its fill box, so its transform-origin means what it meant in the
 * SVG; around it one `.den-g` box per group it sat in (that group's
 * transform, clip, opacity, class and the paint it passes on); in it, its
 * drawing as `.den-run`s and any moving piece inside it lifted the same
 * way. A piece the wind moves (`den-sway`, `den-sway-slow`, `den-flicker`)
 * holds two more boxes, `.den-gust` and `.den-stir`, so its loop, a gust and
 * a stir each run as one animation of their own (lobby-dens.css).
 */
import { n } from "./kit";

/** A moving piece (kit.ts `moves()`, `falling()`). */
const PIECE = "den-m";
/** Pieces the wind moves: a gust and a stir play over their own loop. */
const WINDBLOWN = /\bden-(sway|sway-slow|flicker)\b/;
/**
 * Loops that only fade a piece: they may sit on a transform of its own,
 * which its box then carries (one that moves would override it).
 */
const FADES = /\bden-(glow|hum|twinkle|blink|window|neon)\b/;
/** Classes lobby-dens.css places by a transform of their own. */
const CSS_PLACED = /\bden-petal\b/;
/** What paints nothing itself: kept once, in the den's own <svg>. */
const DEFINITION =
  /^(defs|clipPath|mask|pattern|linearGradient|radialGradient|filter|symbol|style|title|desc)$/;
/**
 * Paint a group passes on to what it holds (SVG presentation attributes
 * that inherit), carried by a lifted piece's boxes as CSS.
 */
const INHERITED = [
  "fill",
  "fill-opacity",
  "fill-rule",
  "stroke",
  "stroke-width",
  "stroke-opacity",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-dasharray",
  "stroke-dashoffset",
  "stroke-miterlimit",
  "paint-order",
  "visibility",
];
/** Room round a piece's fill box for its pen and anything past it. */
const PAD = 32;
/**
 * Pieces that travel far (a comet, a plane crossing, snow, petals, a
 * stream): they may reach anywhere in the viewport or clip they sit in, or
 * the whole drawing. Any other piece reaches at most REACH past its box.
 */
const TRAVELS =
  /\bden-(shoot|comet|cross|stream|wave|fall|sakura|drift|scuttle|crawl)\b/;
/**
 * How far past its box a piece that stays put may move: its sways and turns
 * (a share of its size: a curtain's hem swings ~0.3 of its length in a
 * stir), and its drifts, rises and sparks (lobby-dens.css: up to 150).
 */
const REACH = (w: number, h: number) => 0.45 * Math.max(w, h) + 160;
/** A still shape's pen past its measured box. */
const PEN = 8;
/** The drawing as far as the camera can show it (kit.ts X0–X1, Y0–Y1). */
const DRAWING = { x: -400, y: -300, w: 2400, h: 1300 };

type Box = { x: number; y: number; w: number; h: number };
const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const grow = (r: Box, by: number): Box => ({
  x: r.x - by,
  y: r.y - by,
  w: r.w + 2 * by,
  h: r.h + 2 * by,
});
const union = (a: Box | undefined, b: Box): Box =>
  a
    ? {
        x: Math.min(a.x, b.x),
        y: Math.min(a.y, b.y),
        w: Math.max(a.x + a.w, b.x + b.w) - Math.min(a.x, b.x),
        h: Math.max(a.y + a.h, b.y + b.h) - Math.min(a.y, b.y),
      }
    : b;
/** Which still run each node paints in, and each run's box (root only). */
type Plan = { run: Map<Node, number>; view: (k: number) => Box };

/** What lifting a den's drawing refused, and where (bake time only). */
class LiftError extends Error {
  constructor(what: string, el: Element) {
    super(
      `Lobby den motion layers: ${what} (<${el.localName} class="${el.getAttribute("class") ?? ""}">)`,
    );
  }
}

const isPiece = (e: Element) => e.classList.contains(PIECE);
/** The moving pieces under `root`, not inside another piece. */
const piecesUnder = (root: Element) => {
  const top = isPiece(root) ? root : null;
  return Array.from(root.querySelectorAll(`.${PIECE}`)).filter(
    (e) => e.parentElement?.closest(`.${PIECE}`) === top,
  );
};

/** An element's own transform attribute as a CSS matrix, or "". */
function matrixOf(el: Element) {
  const list = (el as SVGGraphicsElement).transform?.baseVal;
  const m = list?.numberOfItems ? list.consolidate()?.matrix : null;
  if (!m) return "";
  const r = (v: number) => Math.round(v * 1e4) / 1e4;
  return `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(r).join(",")})`;
}

/** The paint an element passes on to what it holds, as CSS. */
const paintOf = (el: Element) =>
  INHERITED.flatMap((name) => {
    const value = el.getAttribute(name);
    return value === null ? [] : [`${name}:${value}`];
  });

/**
 * A group a lifted piece sat in, as a box: its transform, clip, opacity,
 * class, paint and custom properties; null when it carries none.
 */
function groupBox(el: Element) {
  if (el.localName === "svg") return viewportBox(el);
  if (el.hasAttribute("mask") || el.hasAttribute("filter"))
    throw new LiftError(
      "a group with a mask or filter holds a moving piece",
      el,
    );
  const matrix = matrixOf(el);
  const cls = el.getAttribute("class");
  // A class that places a group by CSS (the dojo's petals) would lose to
  // the transform written on its box.
  if (matrix && CSS_PLACED.test(cls ?? ""))
    throw new LiftError("a group with a transform and a CSS one", el);
  const clip = el.getAttribute("clip-path");
  const opacity = el.getAttribute("opacity");
  const own = el.getAttribute("style")?.replace(/;$/, "");
  const css = [
    matrix && `transform:${matrix}`,
    clip && `clip-path:${clip}`,
    opacity && `opacity:${opacity}`,
    ...paintOf(el),
    own,
  ].filter(Boolean);
  if (!css.length && !cls) return null;
  return `<div class="den-g${cls ? ` ${cls}` : ""}"${css.length ? ` style="${css.join(";")}"` : ""}>`;
}

/**
 * A viewport inside the drawing (`<svg x y width height>`: a window's view,
 * a screen's trace) as a box: its place, its size, and its edge cutting
 * off what passes it, as it did (an inner <svg> hides its overflow unless
 * told otherwise).
 */
function viewportBox(el: Element) {
  const at = (name: string, missing: number | null) => {
    const raw = el.getAttribute(name);
    if (raw === null && missing !== null) return missing;
    const value = Number(raw);
    if (!Number.isFinite(value))
      throw new LiftError(`a viewport whose ${name} is not a number`, el);
    return value;
  };
  if (el.hasAttribute("viewBox"))
    throw new LiftError("a viewport with a viewBox holds a moving piece", el);
  const css = [
    `left:${n(at("x", 0))}px;top:${n(at("y", 0))}px`,
    `width:${n(at("width", null))}px;height:${n(at("height", null))}px`,
    el.getAttribute("overflow") === "visible" ? "" : "overflow:hidden",
    ...paintOf(el),
  ].filter(Boolean);
  return `<div class="den-g" style="${css.join(";")}">`;
}

/**
 * The den's still pieces sunk as low as they may go (the root frame only):
 * a still shape paints just above the last moving piece before it that can
 * reach it, and above every still shape before it that it overlaps, so
 * whatever overlaps keeps its order and the rest goes back into the den's
 * own <svg>. Each run left over in the plane is cropped to what it holds:
 * a run is a layer of its own, and every pixel of a layer is drawn again
 * each frame the pieces move (older phones pay that per pixel).
 * `at` measures an element in drawing units.
 */
function sinkRuns(
  root: Element,
  pieces: Element[],
  at: (el: Element) => Box,
): Plan {
  const reach = pieces.map((piece) => {
    const box = at(piece);
    if (!TRAVELS.test(piece.getAttribute("class") ?? ""))
      return grow(box, REACH(box.w, box.h));
    for (let a = piece.parentElement; a && a !== root; a = a.parentElement)
      if (a.localName === "svg" || a.hasAttribute("clip-path")) return at(a);
    return DRAWING;
  });
  const set = new Set(pieces);
  const run = runsOf(root, set);
  const units: { box: Box; run: number }[] = [];
  const boxes = new Map<number, Box>();
  const holds = (el: Element) => pieces.some((p) => el !== p && el.contains(p));
  const sink = (el: Element) => {
    const box = grow(at(el), PEN);
    let low = 0;
    const was = run.get(el)!;
    for (let i = 0; i < was; i++) if (overlaps(reach[i], box)) low = i + 1;
    for (const u of units) if (u.run > low && overlaps(u.box, box)) low = u.run;
    run.set(el, low);
    units.push({ box, run: low });
    if (low) boxes.set(low, union(boxes.get(low), box));
  };
  const walk = (el: Element) => {
    for (const child of Array.from(el.children)) {
      if (set.has(child) || DEFINITION.test(child.localName)) continue;
      if (holds(child)) walk(child);
      else sink(child);
    }
  };
  walk(root);
  return {
    run,
    view: (k) => grow(boxes.get(k) ?? DRAWING, PAD),
  };
}

/** Which still run each node under `root` paints in: pieces before it. */
function runsOf(root: Element, pieces: Set<Element>) {
  const run = new Map<Node, number>();
  let at = 0;
  const walk = (node: Node) => {
    if (pieces.has(node as Element)) {
      at++;
      return;
    }
    run.set(node, at);
    node.childNodes.forEach(walk);
  };
  root.childNodes.forEach(walk);
  return run;
}

/**
 * The markup of `root`'s children that paints in run `k`: whole subtrees
 * lying in it, and copies of the groups holding them. Definitions go only
 * where `defs` says (the den's own <svg>).
 */
function runMarkup(
  root: Element,
  k: number,
  run: Map<Node, number>,
  pieces: Set<Element>,
  defs: boolean,
) {
  const holdsPiece = (el: Element) => {
    for (const p of pieces) if (el.contains(p)) return true;
    return false;
  };
  const part = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE)
      return run.get(node) === k ? (node.textContent ?? "") : "";
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const el = node as Element;
    if (pieces.has(el)) return "";
    if (DEFINITION.test(el.localName)) return defs ? el.outerHTML : "";
    if (!holdsPiece(el)) return run.get(el) === k ? el.outerHTML : "";
    const inner = Array.from(el.childNodes).map(part).join("");
    if (!inner.trim()) return "";
    const shell = el.cloneNode(false) as Element;
    shell.innerHTML = inner;
    return shell.outerHTML;
  };
  return Array.from(root.childNodes).map(part).join("");
}

/** A still run's own <svg>, over `view` in its frame's coordinates. */
const runSvg = (view: Box, inner: string) =>
  `<svg class="den-run" viewBox="${n(view.x)} ${n(view.y)} ${n(view.w)} ${n(view.h)}" style="left:${n(view.x)}px;top:${n(view.y)}px;width:${n(view.w)}px;height:${n(view.h)}px" aria-hidden="true" focusable="false">${inner}</svg>`;

/**
 * A frame's content (the den, or one lifted piece) in its own coordinates,
 * in paint order: its still runs from `from` on, and its lifted pieces.
 * `wrap` puts a run's markup inside what it inherits (the piece's own
 * attributes); `view` is the box its runs are drawn over.
 */
function frame(
  root: Element,
  plan: Plan,
  wrap: (inner: string) => string,
  from: 0 | 1,
) {
  const pieces = piecesUnder(root);
  const set = new Set(pieces);
  const still = (k: number) => {
    const inner = runMarkup(root, k, plan.run, set, false);
    return inner.trim() ? runSvg(plan.view(k), wrap(inner)) : "";
  };
  let out = from === 0 ? still(0) : "";
  pieces.forEach((piece, i) => (out += layer(piece, root) + still(i + 1)));
  return out;
}

/** One moving piece, lifted: its groups' boxes, its own box, its drawing. */
function layer(piece: Element, root: Element): string {
  if (piece.querySelector(".den-hand"))
    throw new LiftError("a clock's hands inside a moving piece", piece);
  const cls = piece.getAttribute("class") ?? PIECE;
  const own = matrixOf(piece);
  if (own && !FADES.test(cls))
    throw new LiftError(
      "a piece that moves with a transform of its own",
      piece,
    );
  const groups: string[] = [];
  for (let a = piece.parentElement; a && a !== root; a = a.parentElement) {
    const box = groupBox(a);
    if (box) groups.unshift(box);
  }
  const b = (piece as SVGGraphicsElement).getBBox();
  const opacity = piece.getAttribute("opacity");
  // Its own opacity rides on its box as --o: a loop that fades it (den-glow
  // …) multiplies it, one that sets it outright (den-beacon…) replaces it,
  // as each did in the SVG.
  // A transform of its own turns about its fill box's origin
  // (lobby-dens.css .den-m), as it did in the SVG: so on its box.
  const style = [
    `left:${n(b.x)}px;top:${n(b.y)}px;width:${n(b.width)}px;height:${n(b.height)}px`,
    own && `transform:${own}`,
    opacity !== null && `--o:${opacity};opacity:${opacity}`,
    ...paintOf(piece),
    piece.getAttribute("style")?.replace(/;$/, ""),
  ]
    .filter(Boolean)
    .join(";");
  const view = {
    x: b.x - PAD,
    y: b.y - PAD,
    w: b.width + 2 * PAD,
    h: b.height + 2 * PAD,
  };
  const shell = piece.cloneNode(false) as Element;
  for (const name of ["class", "style", "transform", "opacity", "id"])
    shell.removeAttribute(name);
  const wrap = (inner: string) => {
    const g = shell.cloneNode(false) as Element;
    g.innerHTML = inner;
    return g.outerHTML;
  };
  // A shape on its own (a mote, a star) is its own drawing; a group's
  // children are drawn inside a copy of it, its moving ones lifted.
  const drawing =
    piece.localName === "g"
      ? frame(
          piece,
          { run: runsOf(piece, new Set(piecesUnder(piece))), view: () => view },
          wrap,
          0,
        )
      : runSvg(view, wrap(piece.innerHTML));
  const content = `<div class="den-o" style="left:${n(-b.x)}px;top:${n(-b.y)}px">${drawing}</div>`;
  const body = `<div class="${cls}" style="${style}">${
    WINDBLOWN.test(cls)
      ? `<div class="den-gust"><div class="den-stir">${content}</div></div>`
      : content
  }</div>`;
  return groups.join("") + body + "</div>".repeat(groups.length);
}

/**
 * A den's drawing (one `<svg>`, as kit.ts `svg()` makes it) with its moving
 * pieces lifted out: the `<svg>` with what is still before the first piece
 * and every definition, then `.den-plane` with the rest in paint order. A
 * drawing with no moving piece comes back as it was. Measures in `doc`.
 */
export function liftMotion(art: string, doc: Document = document): string {
  const host = doc.createElement("div");
  host.style.cssText =
    "position:fixed;left:0;top:0;width:1600px;height:720px;visibility:hidden;pointer-events:none;contain:strict";
  host.innerHTML = art;
  doc.body.append(host);
  try {
    const svg = host.querySelector("svg");
    if (!svg)
      throw new Error("Lobby den motion layers: no <svg> in the drawing");
    const pieces = piecesUnder(svg);
    if (!pieces.length) return art;
    // Measured at one drawing unit to a pixel, the drawing's (0, 0) at the
    // svg's corner; its own style (the palette) put back after.
    const palette = svg.getAttribute("style");
    svg.setAttribute(
      "style",
      "position:absolute;left:0;top:0;width:1600px;height:720px",
    );
    const corner = svg.getBoundingClientRect();
    const at = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return {
        x: r.left - corner.left,
        y: r.top - corner.top,
        w: r.width,
        h: r.height,
      };
    };
    const plan = sinkRuns(svg, pieces, at);
    if (palette === null) svg.removeAttribute("style");
    else svg.setAttribute("style", palette);
    const base = svg.cloneNode(false) as SVGSVGElement;
    base.innerHTML = runMarkup(svg, 0, plan.run, new Set(pieces), true);
    const plane = frame(svg, plan, (inner) => inner, 1);
    return `${base.outerHTML}<div class="den-plane"${palette ? ` style="${palette}"` : ""}><div class="den-k">${plane}</div></div>`;
  } finally {
    host.remove();
  }
}
