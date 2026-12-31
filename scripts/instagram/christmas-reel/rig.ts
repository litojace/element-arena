/**
 * A champion for the film, drawn from the game's own rig parts: the crops
 * and joints the battle and the Plaza turn (animation/assets.ts,
 * `partLayout`), in the drawing order of its view, posed with the Plaza's
 * emote channels (plaza-emote-moves.ts, EmotePose). The Plaza paints its
 * parts at 2 px a unit with the head merged; a film close-up needs more
 * pixels, and a hat that follows the head, so the parts are painted here.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import {
  partLayout,
  partsFor,
} from "../../../apps/client/src/animation/assets";
import {
  creatureSvgRenderer,
  type CreaturePart,
  type Mood,
} from "../../../apps/client/src/creature-design";
import { profilePartOrder } from "../../../apps/client/src/creature-profile";
import {
  restPose,
  type EmoteJoint,
  type EmotePose,
} from "../../../apps/client/src/plaza/plaza-emote-moves";

export type View = "down" | "left" | "up";
/** Pixels painted for each art unit (a champion is about 100 units wide). */
const SHARP = 5;
/** The art's ground line: the feet's height in art units (the shadow's). */
export const FEET = 176;
/** What the head carries: it turns and sinks with it and never squashes. */
const ON_HEAD: readonly CreaturePart[] = [
  "head",
  "earFar",
  "ears",
  "eyes",
  "flame",
  "hat",
];
/** The front's drawing order (creature-design.ts, the Plaza's ORDER). */
const FRONT: readonly CreaturePart[] = [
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

/** Clothes for this film: SVG in art units, by the part each piece is worn on;
 *  `hat` covers the head's crest, which is then not drawn. */
export type Wear = Partial<Record<CreaturePart, string>>;
/** The room a piece of clothing has round the art. */
const WEAR_BOX = [-20, -60, 240, 260];

interface Drawn {
  part: CreaturePart | "santa";
  /** One picture, or one a mood (the eyes). */
  pictures: Map<Mood, HTMLCanvasElement>;
  box: readonly number[];
  jx: number;
  jy: number;
}
export interface FilmRig {
  id: CharacterId;
  view: View;
  parts: Drawn[];
  neck: { x: number; y: number };
}
/** A pose with what the film adds to the Plaza's channels. */
export interface FilmPose extends EmotePose {
  /** The ears' own turn on the head, and the flame crest's. */
  ears: number;
  /** The hat's own lag behind the head (radians). */
  hat: number;
  /** The tail's size about its joint. */
  tailSize: number;
  /** Paws drawn over the head (hands on the ears): a front view only. */
  armsFront: boolean;
  /** Each wing's own beat about its root at the back, the two mirrored: how
   *  far both are up (radians; under 0 they are down), and how much of its
   *  width a wing shows (it turns away from us at each end of a beat). Unset:
   *  the wings are one picture, turned whole. */
  beat?: { up: number; wide: number };
}
export const filmPose = (p: Partial<FilmPose> = {}): FilmPose => ({
  ...restPose(),
  ears: 0,
  hat: 0,
  tailSize: 1,
  armsFront: false,
  ...p,
});

const load = async (svg: string) => {
  const im = new Image();
  im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await im.decode();
  return im;
};
async function paint(svg: string, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(w * SHARP);
  c.height = Math.round(h * SHARP);
  c.getContext("2d")!.drawImage(await load(svg), 0, 0, c.width, c.height);
  return c;
}

/** The soft pink on a front view's cheeks (creature-design.ts, `blush`). */
const BLUSH = /<ellipse[^>]*fill="#ff8fb0" opacity="\.5"[^>]*\/>/g;
/** The dark cheek stripes some front views have (Pyranda's). */
const STRIPES = /<path[^>]*stroke-width="4"[^>]*opacity="0\.5"[^>]*\/>/g;
/** A front view's head with its blush and cheek stripes kept on the face: the
 *  game's run a little past the jaw, which shows at a film's size. The stripes
 *  keep the head's own scale; the blush sits in the box's plain units, a touch
 *  smaller and further in than the game's. */
async function paintHead(svg: string, w: number, h: number) {
  const pink = svg.match(BLUSH) ?? [];
  const stripes = svg.match(STRIPES) ?? [];
  if (!pink.length && !stripes.length) return paint(svg, w, h);
  const c = await paint(svg.replace(BLUSH, "").replace(STRIPES, ""), w, h);
  const open = svg.slice(0, svg.indexOf(">") + 1);
  const scale = svg.match(/<g transform="matrix[^>]*>/)?.[0] ?? "<g>";
  const marks = `${open}${scale}${stripes.join("")}</g>${pink.join("")}</svg>`;
  const g = c.getContext("2d")!;
  g.globalCompositeOperation = "source-atop";
  g.drawImage(await paint(marks, w, h), 0, 0);
  return c;
}

/** Paint a champion's parts in a view; `hat` is a hat's SVG in art units. */
export async function filmRig(
  id: CharacterId,
  view: View,
  moods: readonly Mood[],
  hat?: string,
  /** Changes a part's SVG before it is painted (a tail without its flame). */
  edit: (part: CreaturePart, svg: string) => string = (_, svg) => svg,
  wear: Wear = {},
): Promise<FilmRig> {
  const have = new Set(partsFor(id));
  const order = view === "down" ? FRONT : profilePartOrder(view, id);
  const parts: Drawn[] = [];
  let neck = { x: 100, y: 110 };
  for (const part of order) {
    if (!have.has(part)) continue;
    if (part === "flame" && wear.hat) continue;
    const l = partLayout(id, part, view, null);
    const [bx, by, bw, bh] = l.box;
    const pictures = new Map<Mood, HTMLCanvasElement>();
    for (const mood of part === "eyes" ? moods : (["normal"] as const)) {
      const svg = edit(
        part,
        creatureSvgRenderer(id, view, mood, null)(part, l.box.join(" ")),
      );
      const brush = part === "head" && view === "down" ? paintHead : paint;
      pictures.set(mood, await brush(svg, bw, bh));
    }
    const drawn: Drawn = {
      part,
      pictures,
      box: l.box,
      jx: bx + l.originX * bw,
      jy: by + l.originY * bh,
    };
    if (part === "head") neck = { x: drawn.jx, y: drawn.jy };
    parts.push(drawn);
    // Worn on it, at the part's own scale, moving with it.
    const piece = part === "head" ? undefined : wear[part];
    if (piece) parts.push(await worn(drawn, id, view, piece));
  }
  // What the head wears lies over its ears' roots and under its eyes; a hat
  // over them all.
  const head = parts.find((q) => q.part === "head");
  if (head && wear.head)
    parts.splice(
      parts.findIndex((q) => q.part === "eyes"),
      0,
      await worn(head, id, view, wear.head),
    );
  if (head && wear.hat) parts.push(await worn(head, id, view, wear.hat));
  if (hat) {
    const box = [-20, -60, 240, 220];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${box[2]}" height="${box[3]}" viewBox="${box.join(" ")}">${hat}</svg>`;
    parts.push({
      part: "santa",
      pictures: new Map([["normal", await paint(svg, box[2], box[3])]]),
      box,
      jx: neck.x,
      jy: neck.y,
    });
  }
  return { id, view, parts, neck };
}

async function worn(
  host: Drawn,
  id: CharacterId,
  view: View,
  piece: string,
): Promise<Drawn> {
  const [x, y, w, h] = WEAR_BOX;
  const like = creatureSvgRenderer(
    id,
    view,
    "normal",
    null,
  )(host.part as CreaturePart);
  const scale = like.match(/<g transform="matrix[^>]*>/)?.[0] ?? "<g>";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${WEAR_BOX.join(" ")}">${scale}${piece}</g></svg>`;
  return {
    ...host,
    box: WEAR_BOX,
    pictures: new Map([["normal", await paint(svg, w, h)]]),
  };
}

/** Where a champion stands: its feet at (x, y), `size` px for the art's
 *  200 units, `flip` to face right. */
export interface Stand {
  x: number;
  y: number;
  size: number;
  flip?: boolean;
}
/** From the front a raised arm turns off the shoulder: by how far (art
 *  units) it comes in toward the body to stay on it. */
const TUCK = 15;
function tuck(rig: FilmRig, p: Drawn, pose: FilmPose) {
  if (rig.view !== "down" || (p.part !== "armL" && p.part !== "armR")) return 0;
  const raised = (1 - Math.cos(pose[p.part])) / 2;
  return Math.sign(100 - p.jx) * TUCK * raised;
}
/**
 * A part's own place in the picture: art units to film pixels. The maths is
 * the Plaza's (drawPlazaRig): lean about the middle, squash about the feet,
 * the head carried and never squashed.
 */
function partMatrix(rig: FilmRig, p: Drawn, pose: FilmPose, at: Stand) {
  const A = at.size / 200,
    R = 2 * A;
  const tx = (ax: number) => (ax - 100) * A,
    ty = (ay: number) => (ay - FEET) * A;
  const deg = (r: number) => (r * 180) / Math.PI;
  const m = new DOMMatrix().translate(at.x, at.y);
  if (at.flip) m.scaleSelf(-1, 1);
  m.translateSelf(pose.x * R, pose.y * R);
  m.translateSelf(0, ty(130)).rotateSelf(deg(pose.tilt));
  m.translateSelf(0, -ty(130));
  if (p.part === "santa" || ON_HEAD.includes(p.part)) {
    const n = rig.neck;
    m.translateSelf(tx(n.x) * pose.sx, (ty(n.y) + pose.sink * R) * pose.sy);
    m.rotateSelf(deg(pose.head));
    m.translateSelf((p.jx - n.x) * A, (p.jy - n.y) * A);
    if (p.part === "ears" || p.part === "earFar") m.rotateSelf(deg(pose.ears));
    if (p.part === "santa") m.rotateSelf(deg(pose.hat));
  } else {
    m.scaleSelf(pose.sx, pose.sy);
    const lift =
      p.part === "legL" ? pose.liftL : p.part === "legR" ? pose.liftR : 0;
    m.translateSelf(tx(p.jx) + tuck(rig, p, pose) * A, ty(p.jy) - lift * R);
    // A scarf rests; a back piece turns with the body, on its joint.
    const joint = p.part === "backpiece" ? "body" : p.part;
    if (joint !== "scarf") m.rotateSelf(deg(pose[joint as EmoteJoint] ?? 0));
    if (p.part === "wings") m.scaleSelf(1 + pose.flap, 1);
    if (p.part === "tail") m.scaleSelf(pose.tailSize, pose.tailSize);
  }
  return m.scaleSelf(A, A).translateSelf(-p.jx, -p.jy);
}

/** Where a wing joins the back (art units from the middle, and down). */
const ROOT = { x: 13, y: 118 };
/** A front view's two wings, each turned about its own root. */
function beatWings(
  g: CanvasRenderingContext2D,
  m: DOMMatrix,
  im: HTMLCanvasElement,
  box: readonly number[],
  beat: { up: number; wide: number },
) {
  const [x, y, w, h] = box;
  for (const side of [-1, 1]) {
    const root = 100 + side * ROOT.x;
    g.save();
    g.transform(m.a, m.b, m.c, m.d, m.e, m.f);
    g.translate(root, ROOT.y);
    g.rotate(-side * beat.up);
    g.scale(beat.wide, 1);
    g.translate(-root, -ROOT.y);
    g.beginPath();
    g.rect(side < 0 ? x : 100, y, side < 0 ? 100 - x : x + w - 100, h);
    g.clip();
    g.drawImage(im, x, y, w, h);
    g.restore();
  }
}

export function drawFilmRig(
  g: CanvasRenderingContext2D,
  rig: FilmRig,
  pose: FilmPose,
  at: Stand,
) {
  const arms = (q: Drawn) => q.part === "armL" || q.part === "armR";
  const order = pose.armsFront
    ? [...rig.parts.filter((q) => !arms(q)), ...rig.parts.filter(arms)]
    : rig.parts;
  for (const p of order) {
    const im = p.pictures.get(pose.mood) ?? p.pictures.get("normal");
    if (!im) continue;
    if (p.part === "wings" && pose.beat) {
      beatWings(g, partMatrix(rig, p, pose, at), im, p.box, pose.beat);
      continue;
    }
    const m = partMatrix(rig, p, pose, at);
    g.save();
    g.transform(m.a, m.b, m.c, m.d, m.e, m.f);
    g.drawImage(im, p.box[0], p.box[1], p.box[2], p.box[3]);
    g.restore();
  }
}
/** Where a point of a part (art units) is in the film just now. */
export function pointOn(
  rig: FilmRig,
  part: CreaturePart,
  ax: number,
  ay: number,
  pose: FilmPose,
  at: Stand,
) {
  const p = rig.parts.find((q) => q.part === part);
  if (!p) throw new Error(`${rig.id} (${rig.view}) has no part ${part}`);
  return partMatrix(rig, p, pose, at).transformPoint(new DOMPoint(ax, ay));
}
