/**
 * A Plaza fighter drawn from its parts while it emotes, so the emote can
 * move its arms, legs, head and tail (plaza-emote-moves.ts) instead of
 * squashing one picture.
 *
 * The parts are the battle rig's own crops (animation/assets.ts,
 * `partLayout`: the same boxes and joints the Shop's Victory and Entrance
 * moves turn), cut from the same drawing the Plaza's sprite is painted
 * from: front view (flat where this browser can't draw masks), the Skin
 * slot's palette applied the same way.
 * At rest the parts put together are the sprite (tests/unit/plaza-rig.test.ts
 * and tests/visual/plaza-emote-moves.spec.ts compare them).
 *
 * Cheap on purpose: the parts are painted once per look, one part per idle
 * moment, only for a look someone emotes in (and your own, ahead of time),
 * and only drawn while an emote plays; everyone else is still one picture.
 * Phaser isn't used: the Plaza is a plain 2D canvas.
 */
import type { CharacterId } from "@arena/shared";
import { CHARACTERS } from "@arena/shared";
import { partLayout, partsFor } from "../animation/assets";
import {
  creatureSvgRenderer,
  groundEllipse,
  type CreaturePart,
  type Mood,
  type SkinLook,
} from "../creature-design";
import { colourPreview } from "../colour-preview";
import { wornArt } from "../skins/skin-art";
import { UPRIGHT_PROP_ARM } from "../animation/rig";
import {
  EMOTE_MOODS,
  type EmoteJoint,
  type EmotePose,
} from "./plaza-emote-moves";
import { PLAZA_SPRITE_TALL } from "./plaza-cosmetics";
import { handOver, load, spriteScale, spritesFlatOnly } from "./plaza-sprite";

/** The parts the head carries (they turn and sink with it, never squash). */
const FACE: readonly CreaturePart[] = ["head", "ears", "eyes", "flame", "hat"];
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
  "head",
  "ears",
  "eyes",
  "flame",
  "hat",
  "scarf",
];

interface RigPart {
  part: CreaturePart;
  /** Painted, trimmed crop (null until painted, or when the part is empty). */
  image: CanvasImageSource | null;
  /** Painted (even if empty). */
  done: boolean;
  /** Where the trimmed picture sits in the crop (art units). */
  ix: number;
  iy: number;
  iw: number;
  ih: number;
  /** The crop's box in art units, and its joint (art units). */
  bx: number;
  by: number;
  bw: number;
  bh: number;
  jx: number;
  jy: number;
}
export interface PlazaRig {
  id: CharacterId;
  /** Every part painted: the rig can be drawn. */
  ready: boolean;
  parts: RigPart[];
  /** The eyes for each baked mood (EMOTE_MOODS), while painting. */
  eyes: Map<Mood, NonNullable<Painted>>;
  /** The head with all it carries, for each mood (once painted). */
  heads: Map<Mood, CanvasImageSource>;
  /** The art's own ground shadow (the sprite has it). */
  shadow: { cx: number; cy: number; rx: number; ry: number };
  /** The prop paw's range, for a champion that holds one. */
  prop?: { front: number; swing: number };
  /** Bitmaps to free when dropped. */
  dropped?: boolean;
}

const rigs = new Map<string, PlazaRig>();
/** Keep at most this many looks' parts (the least recently asked go). */
const KEEP = 24;
/** Painting work, a step at a time (a step may wait for an image). */
type Step = () => void | Promise<unknown>;
const steps: Step[] = [];
let busy = false;
let stopped = false;

type Deadline = { didTimeout: boolean; timeRemaining(): number };
const whenIdle = (fn: (d?: Deadline) => void) =>
  typeof requestIdleCallback === "function"
    ? requestIdleCallback(fn, { timeout: 250 })
    : setTimeout(fn, 30);
/**
 * Run steps in the page's idle moments, a few milliseconds' worth each
 * time. A busy Plaza (a slow phone at 30 fps) may leave no idle time at
 * all: then a quarter second's wait buys one short slice, so a look's parts
 * are ready in about a second either way.
 */
function next() {
  if (busy || stopped || !steps.length) return;
  busy = true;
  whenIdle((d) => {
    const start = performance.now(),
      budget = d && !d.didTimeout ? Math.max(3, d.timeRemaining() - 1) : 5;
    (async () => {
      while (steps.length && !stopped) {
        const r = steps.shift()!();
        if (r) await r;
        if (performance.now() - start > budget) break;
      }
    })()
      .catch(() => {})
      .finally(() => {
        busy = false;
        next();
      });
  });
}

/**
 * One part's picture, `k` pixels per art unit, trimmed to what it paints:
 * a part's crop is mostly empty (an ear's box spans the whole head), and
 * every pixel drawn costs, painted or not (on a phone's GPU and on a CPU
 * renderer alike). Resolves the picture and where it sits in the crop (art
 * units), or null for a part that paints nothing.
 */
function paintPart(im: HTMLImageElement, w: number, h: number, k: number) {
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
  return {
    image: t as CanvasImageSource,
    x: x0 / k,
    y: y0 / k,
    w: t.width / k,
    h: t.height / k,
  };
}
const svgUrl = (svg: string) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
type Painted = ReturnType<typeof paintPart>;
/** The Skin slot's palette on one part, as colourPreview does the whole. */
function recolour(svg: string, part: CreaturePart, colour: string) {
  const name = part === "body" ? "torso" : part;
  return colourPreview(
    svg.replace("<g stroke=", `<g class="fighter-${name}" stroke=`),
    colour,
  );
}

/**
 * The rig for a look, painting it (in idle moments) if it isn't yet.
 * Until `ready`, draw the sprite.
 */
export function plazaRig(
  character: string,
  look: SkinLook | null,
  colour: string | null,
): PlazaRig {
  const id = (
    Object.hasOwn(CHARACTERS, character) ? character : "voltkit"
  ) as CharacterId;
  const key = `${id}:${look?.skin ?? ""}:${look?.stage ?? 1}:${colour ?? ""}`;
  const known = rigs.get(key);
  if (known) {
    // Most recently asked last.
    rigs.delete(key);
    rigs.set(key, known);
    return known;
  }
  const prop = UPRIGHT_PROP_ARM[id];
  const rig: PlazaRig = {
    id,
    ready: false,
    parts: [],
    eyes: new Map(),
    heads: new Map(),
    shadow: groundEllipse(id),
    prop: prop && { front: prop.front, swing: prop.swing },
  };
  rigs.set(key, rig);
  while (rigs.size > KEEP) {
    const [oldKey, old] = rigs.entries().next().value!;
    rigs.delete(oldKey);
    old.dropped = true;
    for (const p of old.parts) (p.image as ImageBitmap | null)?.close?.();
    for (const h of old.heads.values()) (h as ImageBitmap).close?.();
  }
  const flat = spritesFlatOnly();
  const tinted = !!colour && !wornArt(id, look);
  const k = spriteScale(
    typeof devicePixelRatio === "number" ? devicePixelRatio : 1,
  );
  // Painting: (1) the parts' drawings, and their images start loading;
  // (2) each part rasterized and trimmed, as its image is ready; (3) the
  // pictures handed to the GPU, and the rig is ready.
  const jobs: {
    svg: string;
    im?: Promise<HTMLImageElement>;
    put: (d: Painted) => void;
    w: number;
    h: number;
  }[] = [];
  steps.push(() => {
    if (rig.dropped) return;
    const have = new Set(partsFor(id));
    const render = new Map<Mood, ReturnType<typeof creatureSvgRenderer>>();
    const svgOf = (part: CreaturePart, mood: Mood, box: number[]) => {
      let r = render.get(mood);
      if (!r)
        render.set(
          mood,
          (r = creatureSvgRenderer(id, "down", mood, look, flat)),
        );
      const svg = r(part, box.join(" "));
      return tinted && part !== "eyes" ? recolour(svg, part, colour!) : svg;
    };
    for (const part of ORDER) {
      if (!have.has(part)) continue;
      const l = partLayout(id, part, "down", look);
      const [bx, by, bw, bh] = l.box;
      const p: RigPart = {
        part,
        image: null,
        done: false,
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
      rig.parts.push(p);
      const put = (d: Painted) => {
        p.done = true;
        if (d)
          Object.assign(p, {
            image: d.image,
            ix: d.x,
            iy: d.y,
            iw: d.w,
            ih: d.h,
          });
      };
      if (part === "eyes")
        for (const mood of EMOTE_MOODS)
          jobs.push({
            svg: svgOf("eyes", mood, l.box),
            w: bw,
            h: bh,
            put: (d) => {
              if (d) rig.eyes.set(mood, d);
              if (mood === "normal") put(d);
            },
          });
      else jobs.push({ svg: svgOf(part, "normal", l.box), w: bw, h: bh, put });
    }
    for (const j of jobs) {
      j.im = load(svgUrl(j.svg));
      // (A part that fails to load paints nothing: the rest still go.)
      j.im.catch(() => {});
      steps.push(async () => {
        if (rig.dropped) return;
        let im: HTMLImageElement | null = null;
        try {
          im = await j.im!;
        } catch {
          /* Left out. */
        }
        j.put(im ? paintPart(im, j.w, j.h, k) : null);
      });
    }
    steps.push(async () => {
      if (rig.dropped) return;
      // Parts that paint nothing (no tail, no wings) are left out.
      const painted = rig.parts.filter((p) => p.image);
      // The head and all it carries (ears, eyes, crest, hat) never move
      // apart in an emote: one picture for each face (mood), so a fighter
      // is nine pictures, not thirteen, to draw.
      const face = painted.filter((p) => FACE.includes(p.part)),
        head = face.find((p) => p.part === "head"),
        eyesPart = face.find((p) => p.part === "eyes");
      const rect = (p: RigPart, d?: NonNullable<Painted>) =>
        d
          ? ([p.bx + d.x, p.by + d.y, d.w, d.h, d.image] as const)
          : ([p.bx + p.ix, p.by + p.iy, p.iw, p.ih, p.image!] as const);
      const parts = painted.filter((p) => !FACE.includes(p.part));
      if (head) {
        const all = [
          ...face.filter((p) => p !== eyesPart).map((p) => rect(p)),
          ...(eyesPart
            ? [...rig.eyes.values()].map((d) => rect(eyesPart, d))
            : []),
        ];
        const ux = Math.min(...all.map((r) => r[0])),
          uy = Math.min(...all.map((r) => r[1])),
          uw = Math.max(...all.map((r) => r[0] + r[2])) - ux,
          uh = Math.max(...all.map((r) => r[1] + r[3])) - uy;
        for (const mood of EMOTE_MOODS) {
          const eyes = rig.eyes.get(mood);
          if (eyesPart && !eyes) continue;
          const c = document.createElement("canvas");
          c.width = Math.ceil(uw * k);
          c.height = Math.ceil(uh * k);
          const g = c.getContext("2d")!;
          for (const p of face) {
            const [x, y, w, h, im] = rect(p, p === eyesPart ? eyes : undefined);
            g.drawImage(im, (x - ux) * k, (y - uy) * k, w * k, h * k);
          }
          rig.heads.set(mood, await handOver(c));
        }
        for (const p of face) (p.image as HTMLCanvasElement).width = 0;
        for (const e of rig.eyes.values())
          (e.image as HTMLCanvasElement).width = 0;
        rig.eyes.clear();
        parts.splice(parts.findIndex((p) => p.part === "scarf") >>> 0, 0, {
          ...head,
          image: rig.heads.get("normal") ?? null,
          bx: 0,
          by: 0,
          ix: ux,
          iy: uy,
          iw: uw,
          ih: uh,
        });
      }
      await Promise.all(
        parts
          .filter((p) => p.part !== "head")
          .map(async (p) => {
            p.image = await handOver(p.image as HTMLCanvasElement);
          }),
      );
      rig.parts = parts.filter((p) => p.image);
      rig.ready = !rig.dropped;
    });
  });
  next();
  return rig;
}
/** The Plaza opened (true) or closed: closing stops painting and frees all. */
export function plazaRigsRunning(on: boolean) {
  stopped = !on;
  if (on) return next();
  steps.length = 0;
  for (const r of rigs.values()) {
    r.dropped = true;
    for (const p of r.parts) (p.image as ImageBitmap | null)?.close?.();
    for (const h of r.heads.values()) (h as ImageBitmap).close?.();
  }
  rigs.clear();
}

/**
 * Draw `rig` in `pose` with its feet at (x, feet): `s` Plaza px for the
 * art's 200-unit width, `top` the sprite frame's top above the feet in
 * sprite widths (PLAZA_SPRITE_TOP; its 202 units are PLAZA_SPRITE_TALL·s
 * high), mirrored to face right when `face` > 0, as the sprite is.
 */
export function drawPlazaRig(
  g: CanvasRenderingContext2D,
  rig: PlazaRig,
  pose: EmotePose,
  x: number,
  feet: number,
  s: number,
  top: number,
  face: number,
) {
  const A = s / 200,
    // Art units → px vertically, and the art y the feet sit on.
    Ay = (s * PLAZA_SPRITE_TALL) / 202,
    ground = -12 + (top * s) / Ay,
    R = 2 * A; // a rig unit is half an art unit
  const tx = (ax: number) => (ax - 100) * A,
    ty = (ay: number) => (ay - ground) * Ay;
  g.save();
  g.translate(x, feet);
  if (face > 0) g.scale(-1, 1);
  // The art's own ground shadow stays on the ground through a hop.
  const sh = rig.shadow;
  g.fillStyle = "rgba(6,13,36,.25)";
  g.beginPath();
  g.ellipse(tx(sh.cx), ty(sh.cy), sh.rx * A, sh.ry * Ay, 0, 0, 7);
  g.fill();
  // The whole fighter: shift, then lean about its middle (between head and
  // hips, as champion-moves' `tilt`), then squash about the feet.
  g.translate(pose.x * R, pose.y * R);
  if (pose.tilt) {
    const mid = ty(130) - 22 * R;
    g.translate(0, mid);
    g.rotate(pose.tilt);
    g.translate(0, -mid);
  }
  for (const p of rig.parts) {
    const im =
      p.part === "head" ? (rig.heads.get(pose.mood) ?? p.image) : p.image;
    if (!im) continue;
    g.save();
    if (p.part === "head") {
      // The head and all it carries: where the squashed body puts the neck
      // (sunk a little, never lifted), turned, never squashed
      // (keepHeadRigid).
      g.translate(tx(p.jx) * pose.sx, (ty(p.jy) + pose.sink * R) * pose.sy);
      if (pose.head) g.rotate(pose.head);
    } else {
      g.scale(pose.sx, pose.sy);
      const lift =
        p.part === "legL" ? pose.liftL : p.part === "legR" ? pose.liftR : 0;
      g.translate(tx(p.jx), ty(p.jy) - lift * R);
      // A back piece (creature-design SPINNING_WINGS) turns with the body,
      // on the body's joint.
      const turn =
        p.part === "scarf"
          ? 0
          : pose[(p.part === "backpiece" ? "body" : p.part) as EmoteJoint];
      if (turn) g.rotate(turn);
      if (p.part === "wings" && pose.flap) g.scale(1 + pose.flap, 1);
    }
    g.drawImage(
      im,
      -(p.jx - p.bx - p.ix) * A,
      -(p.jy - p.by - p.iy) * Ay,
      p.iw * A,
      p.ih * Ay,
    );
    g.restore();
  }
  g.restore();
}
