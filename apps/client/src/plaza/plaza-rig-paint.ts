/**
 * Paints a Plaza rig's parts (plaza-rig.ts), one picture a step
 * (plaza-paint-queue.ts): each part's drawing is made, loaded and painted in
 * a step of its own, then the head's faces, one a mood. A drawing's SVG is
 * read and laid out on the page's thread the moment it starts loading, so
 * loading all of a look's parts together was one long task.
 */
import type { CharacterId } from "@arena/shared";
import { partLayout, partsFor } from "../animation/assets";
import {
  creatureSvgRenderer,
  type CreaturePart,
  type Mood,
  type SkinLook,
} from "../creature-design";
import { profilePartOrder } from "../creature-profile";
import { EMOTE_MOODS } from "./plaza-emote-moves";
import type { PaintJob } from "./plaza-paint-queue";
import type { PlazaRig, RigPart } from "./plaza-rig";
import { handOver, load, spriteScale, spritesFlatOnly } from "./plaza-sprite";
import type { PlazaView } from "./plaza-view";

/** The parts the head carries (they turn and sink with it, never squash). */
const FACE: readonly CreaturePart[] = [
  "head",
  "earFar",
  "ears",
  "eyes",
  "flame",
  "hat",
];
/** Front-view drawing order: the sprite's own (creature-design.ts). */
const ORDER: readonly CreaturePart[] = [
  "tail",
  "wings",
  "backpiece",
  "legL",
  "legR",
  "body",
  "armL",
  "armR",
  "earFar",
  "head",
  "ears",
  "eyes",
  "flame",
  "hat",
  "scarf",
];

/** A picture trimmed to what it paints, and where that sits in its box
 *  (art units). */
interface Trimmed {
  image: HTMLCanvasElement;
  x: number;
  y: number;
  w: number;
  h: number;
}
/** A part painted, with its own drawing (the head's faces are painted from
 *  the drawings, not from painted pictures). */
interface PaintedPart {
  part: RigPart;
  drawing: HTMLImageElement;
  trimmed: Trimmed;
}

/**
 * One part's picture, `k` pixels per art unit, trimmed to what it paints:
 * a part's crop is mostly empty (an ear's box spans the whole head), and
 * every pixel drawn costs, painted or not (on a phone's GPU and on a CPU
 * renderer alike). Null for a part that paints nothing.
 */
function paintPart(
  im: HTMLImageElement,
  w: number,
  h: number,
  k: number,
): Trimmed | null {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(im, 0, 0, c.width, c.height);
  const a = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width,
    y0 = c.height,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < c.height; y++)
    for (let x = 0, i = y * c.width * 4 + 3; x < c.width; x++, i += 4)
      if (a[i] > 2) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) {
    c.width = c.height = 0;
    return null;
  }
  // A pixel's margin, so the edges' anti-aliasing isn't cut.
  x0 = Math.max(0, x0 - 1);
  y0 = Math.max(0, y0 - 1);
  x1 = Math.min(c.width - 1, x1 + 1);
  y1 = Math.min(c.height - 1, y1 + 1);
  const t = document.createElement("canvas");
  t.width = x1 - x0 + 1;
  t.height = y1 - y0 + 1;
  t.getContext("2d")!.drawImage(c, -x0, -y0);
  c.width = c.height = 0;
  return { image: t, x: x0 / k, y: y0 / k, w: t.width / k, h: t.height / k };
}
const svgUrl = (svg: string) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

/** A part's box and joint, not painted yet. */
function emptyPart(
  id: CharacterId,
  part: CreaturePart,
  view: PlazaView,
  look: SkinLook | null,
): RigPart {
  const l = partLayout(id, part, view, look),
    [bx, by, bw, bh] = l.box;
  return {
    part,
    image: null,
    ix: 0,
    iy: 0,
    iw: 0,
    ih: 0,
    bx,
    by,
    bw,
    bh,
    jx: bx + l.originX * bw,
    jy: by + l.originY * bh,
  };
}

/**
 * Paint `rig`'s parts for `look`, and hand them over once all are painted.
 * Yields after each picture; stops where it is once the rig is dropped.
 */
export async function* paintRig(
  rig: PlazaRig,
  look: SkinLook | null,
  finished: (parts: RigPart[]) => void,
): PaintJob {
  if (rig.dropped) return;
  const { id, view } = rig,
    // Only the front shows a face's moods (emotes play facing you).
    moods: readonly Mood[] = view === "down" ? EMOTE_MOODS : ["normal"],
    flat = spritesFlatOnly(),
    k = spriteScale(
      typeof devicePixelRatio === "number" ? devicePixelRatio : 1,
    ),
    renderers = new Map<Mood, ReturnType<typeof creatureSvgRenderer>>(),
    have = new Set(partsFor(id)),
    painted: PaintedPart[] = [],
    eyes = new Map<Mood, PaintedPart>();
  /** One part drawn, loaded and painted; null if it paints nothing, or if
   *  its drawing fails to load (the rest still go). */
  const paint = async (part: RigPart, mood: Mood) => {
    let render = renderers.get(mood);
    if (!render)
      renderers.set(
        mood,
        (render = creatureSvgRenderer(id, view, mood, look, flat)),
      );
    const { bx, by, bw, bh } = part,
      svg = render(part.part, [bx, by, bw, bh].join(" "));
    let drawing: HTMLImageElement;
    try {
      drawing = await load(svgUrl(svg));
    } catch {
      return null;
    }
    const trimmed = paintPart(drawing, bw, bh, k);
    return trimmed && { part, drawing, trimmed };
  };

  for (const name of view === "down" ? ORDER : profilePartOrder(view, id)) {
    if (!have.has(name)) continue;
    const part = emptyPart(id, name, view, look);
    if (name === "eyes") {
      for (const mood of moods) {
        const face = await paint(part, mood);
        if (rig.dropped) return;
        if (face) eyes.set(mood, face);
        yield;
      }
      const normal = eyes.get("normal");
      if (normal) painted.push(normal);
      continue;
    }
    const one = await paint(part, "normal");
    if (rig.dropped) return;
    // Parts that paint nothing (no tail, no wings) are left out.
    if (one) painted.push(one);
    yield;
  }

  // What the head carries and never moves apart from it (the eyes, a
  // crest, a hat) is painted together with it, one picture for each face
  // (mood): each run of them in the drawing order is one picture, so the
  // order (and so the sprite) stays as it was. (The ears too: they sway
  // with the head, and one picture is one draw.)
  const head = painted.find((p) => p.part.part === "head")?.part;
  let run: PaintedPart[] = [];
  const parts: RigPart[] = [];
  for (const p of [...painted, null]) {
    if (p && head && FACE.includes(p.part.part)) {
      run.push(p);
      continue;
    }
    if (run.length) {
      const face = headPicture(head!, run, eyes);
      for (const mood of face.moods) {
        const c = face.paint(mood, k);
        face.part.faces!.set(mood, await handOver(c));
        yield;
      }
      face.part.image = face.part.faces!.get("normal") ?? null;
      if (face.part.image) parts.push(face.part);
      run = [];
    }
    if (p) {
      const { image, x, y, w, h } = p.trimmed;
      parts.push(
        Object.assign(p.part, {
          image: await handOver(image),
          ix: x,
          iy: y,
          iw: w,
          ih: h,
        }),
      );
      yield;
    }
  }
  finished(parts);
}

/**
 * A run of the head's parts as one picture for each mood its eyes have.
 * Painted from each part's own drawing, not its painted picture: painting a
 * painted picture again at a fraction of a pixel softens its edges (more so
 * on CI's renderer), and the sprite is one painting.
 */
function headPicture(
  head: RigPart,
  run: readonly PaintedPart[],
  eyes: ReadonlyMap<Mood, PaintedPart>,
) {
  const withEyes = run.some((p) => p.part.part === "eyes"),
    // Room for every mood's eyes, whichever is shown.
    all = [...run, ...(withEyes ? eyes.values() : [])],
    x0 = Math.min(...all.map((p) => p.part.bx + p.trimmed.x)),
    y0 = Math.min(...all.map((p) => p.part.by + p.trimmed.y)),
    w = Math.max(...all.map((p) => p.part.bx + p.trimmed.x + p.trimmed.w)) - x0,
    h = Math.max(...all.map((p) => p.part.by + p.trimmed.y + p.trimmed.h)) - y0,
    part: RigPart = {
      ...head,
      image: null,
      faces: new Map<Mood, CanvasImageSource>(),
      bx: 0,
      by: 0,
      ix: x0,
      iy: y0,
      iw: w,
      ih: h,
      hx: head.jx,
      hy: head.jy,
    };
  return {
    part,
    moods: withEyes ? [...eyes.keys()] : (["normal"] as const),
    paint(mood: Mood, k: number) {
      const c = document.createElement("canvas");
      c.width = Math.ceil(w * k);
      c.height = Math.ceil(h * k);
      const g = c.getContext("2d")!;
      for (const p of run) {
        const { drawing, part } =
          p.part.part === "eyes" ? (eyes.get(mood) ?? p) : p;
        g.drawImage(
          drawing,
          (part.bx - x0) * k,
          (part.by - y0) * k,
          part.bw * k,
          part.bh * k,
        );
      }
      return c;
    },
  };
}
