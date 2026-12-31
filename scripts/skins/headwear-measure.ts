// Measures how a skin's headwear sits on the head, per view, from the art:
// used by scripts/skins/headwear-audit.ts and tests/visual/costume-fit.spec.ts.
// A hat is headwear that covers the top of the skull; for a hat, no scalp may
// show above its brim (owner, 9 Dec: a sombrero sat halfway down the head in
// profile, bare scalp between its crown and its brim).
import type { CharacterId } from "@arena/shared";
import {
  creatureSvgRenderer,
  type CreaturePart,
  type SkinLook,
} from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { headOutline } from "../../apps/client/src/skins/head-fit";
import type { Facing } from "../../apps/client/src/animation/controller";
import { withoutMarks } from "./head-shape-measure";

export const HEADWEAR_VIEWS: Facing[] = ["down", "left", "right", "up"];
/** Parts whose skin pieces are worn on the head. */
const HEAD_PARTS: CreaturePart[] = [
  "head",
  "earFar",
  "ears",
  "eyes",
  "flame",
  "hat",
];
const FRONT_ORDER: CreaturePart[] = [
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

/** Every piece a skin adds; a worn hat's pieces alone (`hatOn`, `coneOn` in head-fit.ts). */
export const WORN_PIECES = ".skin-accessory,.skin-awakening";
export const WORN_HATS = "[data-hat]";

export interface HeadwearArt {
  key: string;
  /** Which of the skin's pieces are measured as headwear (a selector). */
  wear: string;
  /** It covers the whole skull (skins/full-headwear.ts), the back of it too. */
  full: boolean;
  /** The head comes out through the hat (Duskveil's hood): only the hat's own height is judged. */
  through: boolean;
  viewBox: string;
  /** Which way a profile looks: -1 left, 1 right; 0 from the front and behind. */
  facing: number;
  top: number;
  brow: number;
  /** The champion's own skull (no skin), without a tuft: a hat takes its place. */
  skull: string;
  /** Every part drawn after the skull, in order, as the skin wears it. */
  over: { part: string; head: boolean; svg: string }[];
}

/** One skin in one view: the skull, and what is drawn over it. */
export function headwearArt(
  id: CharacterId,
  look: SkinLook,
  dir: Facing,
  wear = WORN_PIECES,
): HeadwearArt {
  const base = creatureSvgRenderer(id, dir, "normal", null);
  const worn = creatureSvgRenderer(id, dir, "normal", look);
  const viewBox = base().match(/viewBox="([^"]+)"/)![1];
  const order = dir === "down" ? FRONT_ORDER : profilePartOrder(dir, id);
  const from = order.indexOf("head");
  const shape = headOutline({
    id,
    side: dir === "left" ? -1 : dir === "right" ? 1 : 0,
    back: dir === "up",
  });
  const over = order.slice(from).map((part) => ({
    part,
    head: HEAD_PARTS.includes(part),
    svg: worn(part, viewBox),
  }));
  const marked = (kind: string) =>
      over.some((o) => o.svg.includes(`data-hat="${kind}"`)),
    // A head whose tip is folded away in the hat is judged as it is worn.
    folded = marked("folded");
  return {
    key: `${look.skin}/${dir}`,
    wear,
    full: marked("full"),
    through: folded || marked("through"),
    viewBox,
    facing: dir === "left" ? -1 : dir === "right" ? 1 : 0,
    top: shape.top,
    brow: shape.brow,
    skull: withoutMarks((folded ? worn : base)("head", viewBox)),
    // The head's own layer too: a skin's pieces on it lie over the skull.
    over,
  };
}

export interface HeadwearFit {
  /** Share of the skull's top cap (its first 3 units) the headwear covers. */
  cap: number;
  /** In profile, the share of the back of the skull it covers: the half away from
   * the face, from the top to a third of the way from the brow to the chin. */
  rear: number;
  /** Bare scalp above the brow with headwear below it in its column (units²). */
  scalp: number;
  /** The same, counting only the rows below the headwear's own top edge. */
  scalpIn: number;
  /** The widest run of such scalp (units), and where (x, y in art units). */
  scalpWidth: number;
  scalpAt: [number, number];
  /** Headwear drawn over the skull (units²), and all of it (units²). */
  onSkull: number;
  area: number;
  /** The headwear's top and bottom (art units), or null with none. */
  box: [number, number, number, number] | null;
  /** The gap between the headwear's lowest point and the skull's top, when it floats clear. */
  float: number;
}

/** Runs in the browser. */
export async function measureHeadwear(items: HeadwearArt[]) {
  const K = 3;
  const out: Record<string, HeadwearFit> = {};
  const c = document.createElement("canvas");
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const parser = new DOMParser();
  const SHAPES =
    "path,ellipse,circle,rect,line,polygon,polyline,use,text,image";
  for (const it of items) {
    const WORN = it.wear;
    const [vx, vy, vw, vh] = it.viewBox.split(/\s+/).map(Number);
    const W = Math.round(vw * K),
      H = Math.round(vh * K);
    c.width = W;
    c.height = H;
    const alpha = async (svgs: string[]) => {
      g.clearRect(0, 0, W, H);
      for (const svg of svgs) {
        const im = new Image();
        im.src =
          "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(
            svg.replace("<svg", `<svg width="${W}" height="${H}"`),
          );
        await im.decode();
        g.drawImage(im, 0, 0, W, H);
      }
      const d = g.getImageData(0, 0, W, H).data;
      const m = new Uint8Array(W * H);
      for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 128 ? 1 : 0;
      return m;
    };
    /** The drawing with only a skin's pieces (keep), or without them. */
    const only = (svg: string, keep: boolean) => {
      const doc = parser.parseFromString(svg, "image/svg+xml");
      for (const el of [...doc.querySelectorAll(SHAPES)]) {
        if (el.closest("defs,mask,clipPath")) continue;
        if (!!el.closest(WORN) !== keep) el.remove();
      }
      // A masked wallpaper (a skin's pattern) is paint on the part, not a piece.
      for (const el of [...doc.querySelectorAll("[mask]")])
        if (!el.closest(WORN)) el.remove();
      return new XMLSerializer().serializeToString(doc);
    };
    const skull = await alpha([it.skull]);
    // Headwear: a skin's pieces on the head's parts. Cover: all else drawn over the skull.
    const wear = await alpha(
      it.over.filter((o) => o.head).map((o) => only(o.svg, true)),
    );
    const cover = await alpha([
      ...it.over
        .filter((o) => o.part !== "head")
        .map((o) => only(o.svg, false)),
      ...it.over.filter((o) => !o.head).map((o) => only(o.svg, true)),
    ]);
    const row = (y: number) => Math.round((y - vy) * K);
    const top = row(it.top),
      brow = row(it.brow);
    let capAll = 0,
      capOn = 0;
    for (let y = top; y < top + 3 * K; y++)
      for (let x = 0; x < W; x++)
        if (skull[y * W + x]) {
          capAll++;
          if (wear[y * W + x]) capOn++;
        }
    // The back of the skull: the half away from the face, down past the brow.
    const chin = Math.floor(skull.lastIndexOf(1) / W),
      behind = brow + (chin - brow) / 3;
    let rearAll = 0,
      rearOn = 0;
    if (it.facing)
      for (let y = top; y < behind; y++) {
        const on: number[] = [];
        for (let x = 0; x < W; x++) if (skull[y * W + x]) on.push(x);
        const middle = (on[0] + on[on.length - 1]) / 2;
        for (const x of on)
          if ((x - middle) * it.facing < 0) {
            rearAll++;
            if (wear[y * W + x]) rearOn++;
          }
      }
    // Bare scalp above the brow with headwear below it in the same column.
    let scalp = 0,
      best = 0,
      bestAt: [number, number] = [0, 0];
    const bare = new Uint8Array(W * H);
    for (let x = 0; x < W; x++) {
      let below = -1;
      for (let y = Math.min(H - 1, brow + 6 * K); y >= 0; y--)
        if (wear[y * W + x] && skull[y * W + x]) {
          below = y;
          break;
        }
      if (below < 0) continue;
      for (let y = Math.max(0, top); y < Math.min(below, brow); y++) {
        const i = y * W + x;
        if (skull[i] && !wear[i] && !cover[i]) {
          bare[i] = 1;
          scalp++;
        }
      }
    }
    for (let y = Math.max(0, top); y < brow; y++) {
      let run = 0;
      for (let x = 0; x <= W; x++) {
        if (x < W && bare[y * W + x]) run++;
        else {
          if (run > best) {
            best = run;
            bestAt = [(x - run / 2) / K + vx, y / K + vy];
          }
          run = 0;
        }
      }
    }
    let scalpIn = 0;
    let area = 0,
      onSkull = 0,
      x0 = W,
      x1 = -1,
      y0 = H,
      y1 = -1;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (wear[y * W + x]) {
          area++;
          if (skull[y * W + x]) onSkull++;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    // From a unit below the headwear's top edge: on that edge's own rows a
    // head that comes out through the hat is not yet inside it.
    for (let y = Math.max(0, y0 + K); y < brow; y++)
      for (let x = 0; x < W; x++) if (bare[y * W + x]) scalpIn++;
    const u = (v: number) => Math.round(v * 10) / 10;
    out[it.key] = {
      cap: capAll ? u(capOn / capAll) : 0,
      rear: rearAll ? Math.round((rearOn / rearAll) * 100) / 100 : 0,
      scalp: u(scalp / (K * K)),
      scalpIn: u(scalpIn / (K * K)),
      scalpWidth: u(best / K),
      scalpAt: [u(bestAt[0]), u(bestAt[1])],
      onSkull: u(onSkull / (K * K)),
      area: u(area / (K * K)),
      box: area
        ? [u(x0 / K + vx), u(y0 / K + vy), u(x1 / K + vx), u(y1 / K + vy)]
        : null,
      float: area && !onSkull ? u(it.top - (y1 / K + vy)) : 0,
    };
  }
  return out;
}
