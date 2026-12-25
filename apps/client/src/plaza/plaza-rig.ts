/**
 * A Plaza fighter drawn from its parts, so it can move its arms, legs,
 * head, ears and tail: while it emotes (plaza-emote-moves.ts), and while it
 * walks or stands and breathes (plaza-gait.ts), instead of one picture that
 * only bobs.
 *
 * The parts are the battle rig's own crops (animation/assets.ts,
 * `partLayout`: the same boxes and joints the battle and the Shop's moves
 * turn), in each of the Plaza's three views (front, side, back: the same
 * drawings the Plaza's sprites are painted from, flat where this browser
 * can't draw masks), in the battle's drawing order for that view.
 * At rest the parts put together are the sprite
 * (tests/visual/plaza-emote-moves.spec.ts and plaza-gait.spec.ts compare
 * them in every view).
 *
 * Cheap on purpose: the parts are painted once per look and view, a part
 * per idle moment, only for you and the few nearest (and your own looks
 * ahead of time); everyone else is still one picture.
 * Phaser isn't used: the Plaza is a plain 2D canvas.
 */
import type { CharacterId } from "@arena/shared";
import { CHARACTERS } from "@arena/shared";
import {
  partLayout,
  partsFor,
  raisedArmFits,
  risingArms,
} from "../animation/assets";
import type { Redesign } from "../champion-redesign/registry";
import {
  creatureSvgRenderer,
  type CreaturePart,
  type Mood,
  type SkinLook,
} from "../creature-design";
import { frontPartOrder } from "../art/creature-part-order";
import { profilePartOrder, REAR_ARMS_MIRRORED } from "../creature-profile";
import {
  EMOTE_MOODS,
  emotePose,
  type EmoteJoint,
  type EmoteMove,
  type EmotePose,
} from "./plaza-emote-moves";
import {
  gestureWithOtherPaw,
  isArm,
  plazaArms,
  plazaDesign,
  plazaProp,
  wingArms,
  type Arm,
} from "./plaza-arms";
import { isHeldUp } from "../skins/free-paw";
import {
  PLAZA_SPRITE_PX,
  PLAZA_SPRITE_TALL,
  PLAZA_SPRITE_TOP,
} from "./plaza-cosmetics";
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
/** Front-view drawing order: the sprite's own (art/creature-part-order.ts), but
 *  with the scarf last, over the head's pictures, which are painted as one. */
export const frontOrder = (id: CharacterId): readonly CreaturePart[] => [
  ...frontPartOrder(id).filter((part) => part !== "scarf"),
  "scarf",
];

interface RigPart {
  part: CreaturePart;
  /** The arm it moves as: an arm, or a wing that is one (`wingArms`). */
  arm?: Arm;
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
  /** A part the head carries: the head's joint (art units), which it
   *  turns and sinks about. */
  hx?: number;
  hy?: number;
  /** A redesigned champion's arm drawn raised (plaza-arms.ts), in the same
   *  crop. */
  raised?: Pick<RigPart, "image" | "ix" | "iy" | "iw" | "ih">;
  /** The head's pictures painted together, one per mood (the eyes). */
  faces?: Map<Mood, CanvasImageSource>;
}
export interface PlazaRig {
  id: CharacterId;
  /** The view its parts are cut from. */
  view: PlazaView;
  /** Every part painted: the rig can be drawn. */
  ready: boolean;
  parts: RigPart[];
  /** The eyes for each baked mood (EMOTE_MOODS), while painting. */
  eyes: Map<Mood, NonNullable<Painted>>;
  /** The prop paw's range, for a champion that holds one: from the front
   *  or back (`front` ± `swing`) and side on (`side` ± `sideSwing`). */
  prop?: { front: number; swing: number; side: number; sideSwing: number };
  /** The 2.0 design it is painted in, if any. */
  redesign?: Redesign;
  /** Seen from behind with its arms drawn mirrored (REAR_ARMS_MIRRORED):
   *  their turns mirror too, as the battle rig's do. */
  mirrorArms: boolean;
  /** Which arms have a raised drawing, once painted. */
  raisedDrawn: Record<"armL" | "armR", boolean>;
  /** Which paws hold a costume's thing up, once its parts are drawn. */
  low: Record<Arm, boolean>;
  /** Bitmaps to free when dropped. */
  dropped?: boolean;
  /** An emote waits on it: its parts are painted first. */
  urgent?: boolean;
}

const rigs = new Map<string, PlazaRig>();
/** Keep at most this many looks' and views' parts (the least recently
 *  asked go): you and the five nearest in three views, and emoters. */
const KEEP = 40;
/** Every bitmap a rig holds, to free. */
function free(r: PlazaRig) {
  r.dropped = true;
  for (const p of r.parts) {
    (p.image as ImageBitmap | null)?.close?.();
    (p.raised?.image as ImageBitmap | null | undefined)?.close?.();
    for (const f of p.faces?.values() ?? []) (f as ImageBitmap).close?.();
  }
}
/** Painting work, a step at a time (a step may wait for an image). */
type Step = () => void | Promise<unknown>;
const steps: Step[] = [];
/** Steps for a rig an emote waits on, painted before the rest. */
const urgent: Step[] = [];
const owner = new WeakMap<Step, PlazaRig>();
/** Queue a rig's painting step: ahead of the rest when an emote needs it. */
function queue(rig: PlazaRig, step: Step) {
  owner.set(step, rig);
  (rig.urgent ? urgent : steps).push(step);
}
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
/**
 * What the Plaza paints first (plazaRigsWait). Until the scene is whole
 * (its ground and your sprite: `scene`), no rig paints. After that, yours
 * and those an emote waits on go ahead, while the nearest few's walking
 * rigs also wait for the side and back views still to paint (`views`). A
 * rig only adds motion to a picture already there; those pictures are the
 * scene, and on a slow phone (or CI) the two fought for the same quiet
 * moments: the views and the townsfolk's sprites landed seconds late.
 */
let waitScene: () => boolean = () => false,
  waitViews: () => boolean = () => false;
let waitTimer: ReturnType<typeof setTimeout> | undefined;
export function plazaRigsWait(scene: () => boolean, views: () => boolean) {
  waitScene = scene;
  waitViews = views;
}
const waiting = () => waitScene() || (!urgent.length && waitViews());
function next() {
  if (busy || stopped || !(steps.length || urgent.length)) return;
  if (waiting()) {
    waitTimer ??= setTimeout(() => {
      waitTimer = undefined;
      next();
    }, 120);
    return;
  }
  busy = true;
  whenIdle((d) => {
    const start = performance.now(),
      budget = d && !d.didTimeout ? Math.max(3, d.timeRemaining() - 1) : 5;
    (async () => {
      while ((urgent.length || steps.length) && !stopped) {
        const r = (urgent.shift() ?? steps.shift())!();
        if (r) await r;
        if (performance.now() - start > budget || waiting()) break;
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
/**
 * The rig for a look in a view, painting it (in idle moments) if it isn't
 * yet. Until `ready`, draw the sprite.
 */
export function plazaRig(
  character: string,
  look: SkinLook | null,
  view: PlazaView = "down",
  /** An emote waits on it (or you'll emote soon): paint it first. */
  soon = false,
): PlazaRig {
  const id = (
    Object.hasOwn(CHARACTERS, character) ? character : "voltkit"
  ) as CharacterId;
  const key = `${id}:${look?.skin ?? ""}:${look?.stage ?? 1}:${view}`;
  const known = rigs.get(key);
  if (known) {
    // Most recently asked last.
    rigs.delete(key);
    rigs.set(key, known);
    if (soon && !known.urgent && !known.ready) {
      known.urgent = true;
      // Its steps still waiting move ahead, in their order.
      for (let i = 0; i < steps.length;)
        if (owner.get(steps[i]) === known) urgent.push(...steps.splice(i, 1));
        else i++;
    }
    return known;
  }
  const redesign = plazaDesign(id);
  const rig: PlazaRig = {
    id,
    view,
    ready: false,
    parts: [],
    eyes: new Map(),
    prop: plazaProp(id, redesign),
    redesign,
    raisedDrawn: { armL: false, armR: false },
    low: { armL: false, armR: false },
    mirrorArms: view === "up" && REAR_ARMS_MIRRORED.has(id),
    urgent: soon,
  };
  rigs.set(key, rig);
  while (rigs.size > KEEP) {
    const [oldKey, old] = rigs.entries().next().value!;
    rigs.delete(oldKey);
    free(old);
  }
  // Only the front shows a face's moods (emotes play facing you).
  const moods: readonly Mood[] = view === "down" ? EMOTE_MOODS : ["normal"];
  const flat = spritesFlatOnly();
  const k = spriteScale(
    typeof devicePixelRatio === "number" ? devicePixelRatio : 1,
  );
  // Painting: (1) the parts' drawings, and their images start loading;
  // (2) each part rasterized and trimmed, as its image is ready; (3) the
  // pictures handed to the GPU, and the rig is ready.
  // Each part's loaded drawing (and the eyes' for each mood), until the
  // head's pictures are painted from them.
  const drawings = new Map<RigPart, HTMLImageElement>(),
    eyeDrawings = new Map<Mood, HTMLImageElement>();
  const jobs: {
    svg: string;
    im?: Promise<HTMLImageElement>;
    put: (d: Painted, im: HTMLImageElement | null) => void;
    w: number;
    h: number;
  }[] = [];
  queue(rig, () => {
    if (rig.dropped) return;
    const have = new Set(partsFor(id));
    const render = new Map<Mood, ReturnType<typeof creatureSvgRenderer>>();
    const svgOf = (part: CreaturePart, mood: Mood, box: readonly number[]) => {
      let r = render.get(mood);
      if (!r)
        render.set(mood, (r = creatureSvgRenderer(id, view, mood, look, flat)));
      return r(part, box.join(" "));
    };
    const rising = risingArms(id, view),
      raisedSvg = rising.length
        ? creatureSvgRenderer(id, view, "normal", look, flat, "raised")
        : null;
    for (const part of view === "down"
      ? frontOrder(id)
      : profilePartOrder(view, id)) {
      if (!have.has(part)) continue;
      const l = partLayout(id, part, view, look);
      const pieces = (part === "wings" && wingArms(rig, l.box)) || [
        {
          arm: isArm(part) ? part : undefined,
          box: l.box,
          joint: [
            l.box[0] + l.originX * l.box[2],
            l.box[1] + l.originY * l.box[3],
          ] as const,
        },
      ];
      for (const { arm, box, joint } of pieces) {
        const [bx, by, bw, bh] = box;
        const p: RigPart = {
          part,
          arm,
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
          jx: joint[0],
          jy: joint[1],
        };
        rig.parts.push(p);
        const put = (d: Painted, im: HTMLImageElement | null) => {
          p.done = true;
          if (im) drawings.set(p, im);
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
          for (const mood of moods)
            jobs.push({
              svg: svgOf("eyes", mood, box),
              w: bw,
              h: bh,
              put: (d, im) => {
                if (d) rig.eyes.set(mood, d);
                if (im) eyeDrawings.set(mood, im);
                if (mood === "normal") put(d, im);
              },
            });
        else {
          const svg = svgOf(part, "normal", box);
          if (arm && isHeldUp(svg)) rig.low[arm] = true;
          jobs.push({ svg, w: bw, h: bh, put });
        }
        if (raisedSvg && isArm(part) && rising.includes(part)) {
          const svg = raisedSvg(part, box.join(" "));
          if (raisedArmFits(id, view, part, svg))
            jobs.push({
              svg,
              w: bw,
              h: bh,
              put: (d) => {
                if (d)
                  p.raised = {
                    image: d.image,
                    ix: d.x,
                    iy: d.y,
                    iw: d.w,
                    ih: d.h,
                  };
              },
            });
        }
      }
    }
    for (const j of jobs) {
      j.im = load(svgUrl(j.svg));
      // (A part that fails to load paints nothing: the rest still go.)
      j.im.catch(() => {});
      queue(rig, async () => {
        if (rig.dropped) return;
        let im: HTMLImageElement | null = null;
        try {
          im = await j.im!;
        } catch {
          /* Left out. */
        }
        j.put(im ? paintPart(im, j.w, j.h, k) : null, im);
      });
    }
    queue(rig, async () => {
      if (rig.dropped) return;
      // Parts that paint nothing (no tail, no wings) are left out.
      const painted = rig.parts.filter((p) => p.image);
      const head = painted.find((p) => p.part === "head"),
        eyesPart = painted.find((p) => p.part === "eyes");
      const rect = (p: RigPart, d?: NonNullable<Painted>) =>
        d
          ? ([p.bx + d.x, p.by + d.y, d.w, d.h, d.image] as const)
          : ([p.bx + p.ix, p.by + p.iy, p.iw, p.ih, p.image!] as const);
      // What the head carries and never moves apart from it (the eyes, a
      // crest, a hat) is painted together with it, one picture for each
      // face (mood): each run of them in the drawing order is one picture,
      // so the order (and so the sprite) stays as it was. (The ears too:
      // they sway with the head, and one picture is one draw.)
      const merge = async (run: RigPart[]): Promise<RigPart> => {
        const withEyes = run.includes(eyesPart!);
        const all = [
          ...run.filter((p) => p !== eyesPart).map((p) => rect(p)),
          ...(withEyes
            ? [...rig.eyes.values()].map((d) => rect(eyesPart!, d))
            : []),
        ];
        const ux = Math.min(...all.map((r) => r[0])),
          uy = Math.min(...all.map((r) => r[1])),
          uw = Math.max(...all.map((r) => r[0] + r[2])) - ux,
          uh = Math.max(...all.map((r) => r[1] + r[3])) - uy;
        const faces = new Map<Mood, CanvasImageSource>();
        for (const mood of withEyes ? moods : (["normal"] as const)) {
          const eyes = rig.eyes.get(mood);
          if (withEyes && !eyes) continue;
          const c = document.createElement("canvas");
          c.width = Math.ceil(uw * k);
          c.height = Math.ceil(uh * k);
          const g = c.getContext("2d")!;
          // Drawn from each part's own drawing, not its painted picture:
          // painting a painted picture again at a fraction of a pixel
          // softens its edges (more so on CI's renderer), and the sprite
          // is one painting.
          for (const p of run) {
            const im = p === eyesPart ? eyeDrawings.get(mood) : drawings.get(p);
            if (im)
              g.drawImage(
                im,
                (p.bx - ux) * k,
                (p.by - uy) * k,
                p.bw * k,
                p.bh * k,
              );
          }
          faces.set(mood, await handOver(c));
        }
        for (const p of run) (p.image as HTMLCanvasElement).width = 0;
        return {
          ...head!,
          image: faces.get("normal") ?? null,
          faces,
          bx: 0,
          by: 0,
          ix: ux,
          iy: uy,
          iw: uw,
          ih: uh,
          hx: head!.jx,
          hy: head!.jy,
        };
      };
      const out: RigPart[] = [];
      let run: RigPart[] = [];
      const flush = async () => {
        if (run.length) out.push(await merge(run));
        run = [];
      };
      for (const p of painted) {
        if (head && FACE.includes(p.part)) {
          run.push(p);
          continue;
        }
        await flush();
        p.image = await handOver(p.image as HTMLCanvasElement);
        if (p.raised)
          p.raised.image = await handOver(p.raised.image as HTMLCanvasElement);
        out.push(p);
      }
      await flush();
      for (const e of rig.eyes.values())
        (e.image as HTMLCanvasElement).width = 0;
      rig.eyes.clear();
      drawings.clear();
      eyeDrawings.clear();
      rig.parts = out.filter((p) => p.image);
      for (const p of rig.parts)
        if (isArm(p.part)) rig.raisedDrawn[p.part] = !!p.raised;
      rig.ready = !rig.dropped;
      if (rig.dropped) free(rig);
    });
  });
  next();
  return rig;
}
/** The Plaza opened (true) or closed: closing stops painting (see below). */
export function plazaRigsRunning(on: boolean) {
  stopped = !on;
  if (on) return next();
  // Painting stops; what was half painted is let go. Rigs already painted
  // are kept (at most KEEP, the least recently asked going first), as the
  // looks' sprites are: coming back to the Plaza paints none of them
  // again. Repainting yours (three views) and the nearest few's on every
  // visit took the quiet moments the townsfolk's sprites and the animals
  // bake in, so on a slow phone (and CI) those landed seconds later.
  steps.length = urgent.length = 0;
  for (const [key, r] of rigs)
    if (!r.ready) {
      free(r);
      rigs.delete(key);
    }
}

/** `emotePose` as this rig's paws can play it. */
export const rigEmote = (
  rig: PlazaRig,
  move: EmoteMove,
  age: number,
  left: number,
  calm?: boolean,
  out?: EmotePose,
) =>
  gestureWithOtherPaw(
    move,
    emotePose(move, age, left, calm, rig.prop, out),
    rig,
  );

/** Both arms of `pose` as this rig draws them. */
export const rigArms = (rig: PlazaRig, pose: EmotePose) =>
  plazaArms(
    {
      view: rig.view,
      redesign: rig.redesign,
      drawn: rig.raisedDrawn,
      holds: !!rig.prop,
      low: rig.low,
      mirrored: rig.mirrorArms,
    },
    pose,
  );

/** Art units → px from the feet, unmirrored (`s` and `top` as in
 *  `drawPlazaRig`). */
export function rigScale(s: number, top: number) {
  const A = s / 200,
    // Vertically, and the art y the feet sit on.
    Ay = (s * PLAZA_SPRITE_TALL) / 202,
    ground = -12 + (top * s) / Ay;
  return {
    A,
    Ay,
    tx: (ax: number) => (ax - 100) * A,
    ty: (ay: number) => (ay - ground) * Ay,
  };
}

/** The height (px from the feet) a fighter leans about: between head and hips,
 *  as champion-moves' `tilt` (a rig unit is half an art unit). */
export const leanAbout = ({
  A,
  ty,
}: Pick<ReturnType<typeof rigScale>, "A" | "ty">) => ty(130) - 44 * A;

/** How far `pose` holds a fighter facing `face` from its ground point
 *  (Plaza px): its shadow goes along. */
export function poseOffGround(pose: EmotePose, face: number) {
  const R = 2 * rigScale(PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP).A;
  return {
    aside: pose.x * R * (face > 0 ? -1 : 1),
    hop: Math.max(0, -pose.y * R),
  };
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
  const { A, Ay, tx, ty } = rigScale(s, top),
    R = 2 * A; // a rig unit is half an art unit
  g.save();
  g.translate(x, feet);
  if (face > 0) g.scale(-1, 1);
  // (Its shadow is the Plaza's: plaza-ground-marks.ts.)
  // The whole fighter: shift, then lean about its middle, then squash about
  // the feet.
  g.translate(pose.x * R, pose.y * R);
  if (pose.tilt) {
    const mid = leanAbout({ A, ty });
    g.translate(0, mid);
    g.rotate(pose.tilt);
    g.translate(0, -mid);
  }
  const arms = rigArms(rig, pose);
  for (const p of rig.parts) {
    const arm = p.arm ? arms[p.arm] : null,
      art = (arm?.raised && p.raised) || p;
    const im = p.faces ? (p.faces.get(pose.mood) ?? p.image) : art.image;
    if (!im) continue;
    g.save();
    if (p.hx !== undefined) {
      // The head and all it carries: where the squashed body puts the neck
      // (sunk a little, never lifted), turned, never squashed
      // (keepHeadRigid).
      g.translate(tx(p.hx) * pose.sx, (ty(p.hy!) + pose.sink * R) * pose.sy);
      if (pose.head) g.rotate(pose.head);
    } else {
      g.scale(pose.sx, pose.sy);
      const lift =
        p.part === "legL" ? pose.liftL : p.part === "legR" ? pose.liftR : 0;
      g.translate(tx(p.jx) + (arm?.x ?? 0) * R, ty(p.jy) - lift * R);
      // A back piece (creature-design BACK_PIECE_LAYER) turns with the body,
      // on the body's joint.
      const turn =
        p.part === "scarf"
          ? 0
          : (arm?.rotation ??
            pose[(p.part === "backpiece" ? "body" : p.part) as EmoteJoint] ??
            0);
      if (turn) g.rotate(turn);
      if (arm && arm.scaleY !== 1) g.scale(1, arm.scaleY);
      if (p.part === "wings" && pose.flap) g.scale(1 + pose.flap, 1);
    }
    g.drawImage(
      im,
      -(p.jx - p.bx - art.ix) * A,
      -(p.jy - p.by - art.iy) * Ay,
      art.iw * A,
      art.ih * Ay,
    );
    g.restore();
  }
  g.restore();
}
