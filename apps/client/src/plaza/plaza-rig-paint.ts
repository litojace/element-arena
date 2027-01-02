/**
 * Paints a Plaza rig's parts (plaza-rig.ts), one picture a step
 * (plaza-paint-queue.ts): each part's drawing is made, loaded and painted in
 * a step of its own, then the head's faces, one a mood. A drawing's SVG is
 * read and laid out on the page's thread the moment it starts loading, so
 * loading all of a look's parts together was one long task.
 */
import type { CharacterId } from "@arena/shared";
import {
  partLayout,
  partsFor,
  raisedArmFits,
  risingArms,
} from "../animation/assets";
import { huggedGrip, type HuggedGrip } from "../animation/hugged-pose";
import { isMirrorOf } from "../animation/mirrored-art";
import { frontPartOrder } from "../art/creature-part-order";
import { huggedLayers, liftOfHugged, withoutHugged } from "../art/hugged-piece";
import { isOnlyRaised } from "../champion-redesign/over-clothes";
import type { Redesign } from "../champion-redesign/registry";
import {
  creatureSvgRenderer,
  type CreaturePart,
  type Mood,
  type SkinLook,
} from "../creature-design";
import { profilePartOrder } from "../creature-profile";
import { isHeldUp } from "../skins/free-paw";
import { isArm, wingArms } from "./plaza-arms";
import { EMOTE_MOODS } from "./plaza-emote-moves";
import { crossesOver } from "./plaza-one-way";
import type { PaintJob } from "./plaza-paint-queue";
import type { PlazaRig, RigPart } from "./plaza-rig";
import {
  handOver,
  load,
  mirroredSvg,
  spriteScale,
  spritesFlatOnly,
} from "./plaza-sprite";

/** The parts the head carries (they turn and sink with it, never squash). */
const FACE: readonly CreaturePart[] = [
  "head",
  "earFar",
  "ears",
  "eyes",
  "flame",
  "hat",
];
/** Front-view drawing order: the sprite's own (art/creature-part-order.ts), but
 *  with the scarf last, over the head's pictures, which are painted as one. */
export const frontOrder = (id: CharacterId): readonly CreaturePart[] => [
  ...frontPartOrder(id).filter((part) => part !== "scarf"),
  "scarf",
];

/** A picture trimmed to what it paints, and where that sits in its box
 *  (art units). */
export interface Trimmed {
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
  /** An arm's raised drawing, in the same box. */
  raised?: Trimmed;
  /** What a costume has it hug, by itself, in the same box. */
  hugged?: { trimmed: Trimmed; light?: Trimmed; grip: HuggedGrip };
  /** Its own drawing facing right, in the same box. */
  fromRight?: Trimmed;
}

/**
 * One part's picture, `k` pixels per art unit, trimmed to what it paints:
 * a part's crop is mostly empty (an ear's box spans the whole head), and
 * every pixel drawn costs, painted or not (on a phone's GPU and on a CPU
 * renderer alike). Null for a part that paints nothing. `read` sees its pixels.
 */
export function paintPart(
  im: HTMLImageElement,
  w: number,
  h: number,
  k: number,
  read?: (pixels: ImageData) => void,
): Trimmed | null {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(im, 0, 0, c.width, c.height);
  const pixels = g.getImageData(0, 0, c.width, c.height),
    a = pixels.data;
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
  read?.(pixels);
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
export const svgUrl = (svg: string) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

const jointOf = ({ box, originX, originY }: ReturnType<typeof partLayout>) =>
  [box[0] + originX * box[2], box[1] + originY * box[3]] as const;
/** A part's boxes and joints, not painted yet: one, or a wing that moves as
 *  an arm for each side (`wingArms`). */
export function emptyParts(
  rig: PlazaRig,
  part: CreaturePart,
  look: SkinLook | null,
): RigPart[] {
  const l = partLayout(rig.id, part, rig.view, look),
    pieces = (part === "wings" && wingArms(rig, l.box)) || [
      {
        arm: isArm(part) ? part : undefined,
        box: l.box,
        joint: jointOf(l),
      },
    ];
  return pieces.map(({ arm, box: [bx, by, bw, bh], joint: [jx, jy] }) => ({
    part,
    arm,
    image: null,
    ix: 0,
    iy: 0,
    iw: 0,
    ih: 0,
    bx,
    by,
    bw,
    bh,
    jx,
    jy,
  }));
}
/** Where the paw that hugs a thing rests, from the front. */
const restsAt = ({ castHand, armSeat }: Redesign) =>
  castHand?.down.at ?? armSeat?.down?.rest;
/** A part's box, as an SVG's viewBox. */
export const boxOf = ({ bx, by, bw, bh }: RigPart) =>
  [bx, by, bw, bh].join(" ");
/** A trimmed picture handed to the GPU, and where it sits in its part. */
export const placed = async ({ image, x, y, w, h }: Trimmed) => ({
  image: await handOver(image),
  ix: x,
  iy: y,
  iw: w,
  ih: h,
});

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
    eyes = new Map<Mood, PaintedPart>(),
    rising = risingArms(id, view),
    raisedSvg = rising.length
      ? creatureSvgRenderer(id, view, "normal", look, flat, "raised")
      : null,
    rightSvg =
      view === "left" && crossesOver(look)
        ? creatureSvgRenderer(id, "right", "normal", look, flat)
        : null;
  const svgOf = (part: RigPart, mood: Mood) => {
    let render = renderers.get(mood);
    if (!render)
      renderers.set(
        mood,
        (render = creatureSvgRenderer(id, view, mood, look, flat)),
      );
    return render(part.part, boxOf(part));
  };
  /** One part's drawing loaded and painted; null if it paints nothing, or if
   *  the drawing fails to load (the rest still go). */
  const paint = async (part: RigPart, svg: string) => {
    let drawing: HTMLImageElement;
    try {
      drawing = await load(svgUrl(svg));
    } catch {
      return null;
    }
    const trimmed = paintPart(drawing, part.bw, part.bh, k);
    return trimmed && { part, drawing, trimmed };
  };

  for (const name of view === "down"
    ? frontOrder(id)
    : profilePartOrder(view, id)) {
    if (!have.has(name)) continue;
    const parts = emptyParts(rig, name, look);
    if (name === "eyes") {
      for (const mood of moods) {
        const face = await paint(parts[0], svgOf(parts[0], mood));
        if (rig.dropped) return;
        if (face) eyes.set(mood, face);
        yield;
      }
      const normal = eyes.get("normal");
      if (normal) painted.push(normal);
      continue;
    }
    for (const part of parts) {
      const whole = svgOf(part, "normal"),
        svg = withoutHugged(whole),
        lift = liftOfHugged(whole);
      if (part.arm && isHeldUp(svg)) rig.low[part.arm] = true;
      if (isOnlyRaised(svg)) {
        part.strapAgain = true;
        [part.jx, part.jy] = jointOf(partLayout(id, "body", view, look));
      }
      const one: PaintedPart | null = await paint(part, svg);
      if (rig.dropped) return;
      yield;
      // Parts that paint nothing (no tail, no wings) are left out.
      if (!one) continue;
      painted.push(one);
      // A robe's front seen from its right, turned round to lie in this box.
      // (The head is one picture with all it carries, the same both ways.)
      if (rightSvg && !FACE.includes(name)) {
        const own = withoutHugged(rightSvg(name)),
          here = withoutHugged(renderers.get("normal")!(name));
        if (!isMirrorOf(own, here, "right", view)) {
          one.fromRight = (
            await paint(
              part,
              mirroredSvg(withoutHugged(rightSvg(name, boxOf(part)))),
            )
          )?.trimmed;
          if (rig.dropped) return;
          yield;
        }
      }
      if (lift !== undefined && view !== "up") {
        const { thing, light } = huggedLayers(whole),
          held = await paint(part, thing);
        if (rig.dropped) return;
        const under = light && (await paint(part, light));
        if (rig.dropped) return;
        if (held)
          one.hugged = {
            trimmed: held.trimmed,
            light: under ? under.trimmed : undefined,
            grip: huggedGrip(
              view,
              [part.jx, part.jy],
              lift,
              rig.redesign && restsAt(rig.redesign),
              rig.redesign?.hugsHeld,
            ),
          };
        yield;
      }
      if (!raisedSvg || !isArm(name) || !rising.includes(name)) continue;
      if (rig.low[name]) continue;
      const up = withoutHugged(raisedSvg(name, boxOf(part)));
      if (!raisedArmFits(id, view, name, up)) continue;
      one.raised = (await paint(part, up))?.trimmed;
      if (rig.dropped) return;
      yield;
    }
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
      Object.assign(p.part, await placed(p.trimmed));
      if (p.raised) p.part.raised = await placed(p.raised);
      if (p.hugged)
        p.part.hugged = {
          ...(await placed(p.hugged.trimmed)),
          light: p.hugged.light && (await placed(p.hugged.light)),
          grip: p.hugged.grip,
        };
      if (p.fromRight) p.part.fromRight = await placed(p.fromRight);
      parts.push(p.part);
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
