/**
 * Paint the Plaza's pictures (docs/plaza-paint.md, "Painted when the game
 * is built"). scripts/plaza-paint opens the Plaza in the visual harness,
 * walks its camera over the whole map so every sprite it draws is baked,
 * and runs this in the page:
 *
 * 1. every baked sprite in GFX's cache is repainted: greenery from scratch
 *    (greenery.ts, in the same box), the rest as drawn, in the dens' look
 *    (props.ts). Sprites with words on them stay drawn, in the player's
 *    language (the page marks a canvas that ever had words: WORDS below);
 * 2. GFX then makes those keys from the new pictures, and the ground is
 *    painted (plaza-ground-paint.ts paintBg, with the trees and props baked
 *    into it now painted too), without its words.
 *
 * It returns each picture as base64 WebP by file name, and the manifest
 * (painted/manifest.json) that says which picture is which sprite.
 */
import { GFX, type Sprite } from "../../hub-art/gfx";
import { paintBg } from "../plaza-ground-paint";
import { GH, GM, GW } from "../plaza-scene-layout";
import { stillShadows } from "../plaza-still-shadows";
import { stillCast } from "./ground";
import { MAP_WIDTHS, paintPlazaMap } from "../plaza-map";
import { bush, canopy, pine, rock, trunk } from "./greenery";
import { dock, repaintProp } from "./props";

/** Canvases that ever had words drawn on them (set by the paint script). */
declare global {
  interface Window {
    __plazaWords?: WeakSet<HTMLCanvasElement>;
  }
}

/**
 * Keys never painted: art that changes while you watch, or is made for one
 * moment (a score, a fish on the line, a title over a head), or comes in
 * a colour picked on the visit (the pond's koi).
 */
const STAYS_DRAWN =
  /^(score|potd|title|fish|koi|gift|orb|word|icon|led-glass|led-shade)/i;

const isSprite = (v: unknown): v is Sprite =>
  !!v &&
  typeof v === "object" &&
  (v as Sprite).c instanceof HTMLCanvasElement &&
  typeof (v as Sprite).ax === "number";

/** A key's greenery painter, if it is one (gfx.ts's keys). */
function greenery(key: string): ((g: CanvasRenderingContext2D) => void) | null {
  const [kind, ...a] = key.split(":");
  const n = (i: number) => Number(a[i]);
  switch (kind) {
    case "can":
      return (g) =>
        canopy(g, a[0], n(1), n(2), a[3] === "undefined" ? undefined : a[3]);
    case "trunk":
      return (g) => trunk(g, n(0), n(1));
    case "pine":
      return (g) => pine(g, n(0), n(1));
    case "bush":
      return (g) => bush(g, a[0], n(1), n(2));
    case "rock":
      return (g) => rock(g, n(0), n(1));
    case "dock":
      return (g) => dock(g, n(0), n(1));
    default:
      return null;
  }
}

/** A file name for a key: readable, unique, starting plaza- (sw.ts). */
function fileFor(key: string, taken: Set<string>) {
  const base =
    "plaza-" +
    key
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);
  let name = base,
    k = 2;
  while (taken.has(name)) name = `${base}-${k++}`;
  taken.add(name);
  return `${name}.webp`;
}

const webp = (c: HTMLCanvasElement, q = 0.9) =>
  c.toDataURL("image/webp", q).split(",")[1];

/** Every picture, painted: { files, manifest }. */
export async function paintPlaza() {
  await document.fonts.ready;
  const words = window.__plazaWords;
  const files: Record<string, string> = {};
  const sprites: Record<string, unknown> = {};
  const makers = new Map<string, () => Sprite>();
  const taken = new Set<string>();
  const skipped: string[] = [];
  // Paint the ground once as drawn first, so every sprite it bakes in (the
  // countryside's trees and props, some never in the camera's walk) is in
  // the cache to be repainted.
  {
    const first = document.createElement("canvas");
    first.width = GW;
    first.height = GH;
    paintBg(first);
    first.width = first.height = 0;
  }
  const entries = GFX.cached()
    .filter((e): e is [string, Sprite] => isSprite(e[1]))
    .sort(([a], [b]) => (a < b ? -1 : 1));
  for (const [key, s] of entries) {
    if (STAYS_DRAWN.test(key) || words?.has(s.c)) {
      skipped.push(key);
      continue;
    }
    const draw = greenery(key);
    const pic = draw
      ? GFX.sprite(s.w, s.h, s.ax, s.ay, (g) => draw(g)).c
      : repaintProp(s, GFX.R);
    const file = fileFor(key, taken);
    files[file] = webp(pic);
    const { c: _c, w, h, ax, ay, ...meta } = s;
    sprites[key] = {
      file,
      w,
      h,
      ax,
      ay,
      ...(Object.keys(meta).length ? { meta } : {}),
    };
    makers.set(key, () => ({ ...s, c: pic }));
    if (makers.size % 25 === 0)
      console.log(`plaza-paint: ${makers.size} of ${entries.length} sprites`);
    // Let the page breathe (the harness keeps running).
    await new Promise((r) => setTimeout(r));
  }
  GFX.usePainted(makers);
  GFX.release();
  const bg = document.createElement("canvas");
  bg.width = GW;
  bg.height = GH;
  console.log("plaza-paint: the ground");
  paintBg(bg);
  files["plaza-ground.webp"] = webp(bg, 0.88);
  // The still things' cast shade, on its own (the game lays it on as
  // strong as the sun is: plaza-cast-shade.ts), at half the ground's size:
  // it is all soft edges (a quarter of the memory, decoded).
  const cast = document.createElement("canvas");
  cast.width = GW / 2;
  cast.height = GH / 2;
  const cg = cast.getContext("2d")!;
  cg.setTransform(0.5, 0, 0, 0.5, GM / 2, GM / 2);
  stillCast(cg, stillShadows());
  files["plaza-cast-shade.webp"] = webp(cast, 0.9);
  cast.width = cast.height = 0;
  // The map's pictures (the board by the square, the map dialog), made from
  // the painted ground as the game made them from its own: a downscale of
  // the whole ground took about a second of the tap into the Plaza on a
  // phone (4x CPU).
  const maps: Record<string, string> = {};
  for (const width of MAP_WIDTHS) {
    const file = `plaza-map-${width}.webp`;
    files[file] = webp(paintPlazaMap(bg, GM, width), 0.9);
    maps[width] = file;
  }
  // Which picture is which: the ground, and each sprite by its GFX key,
  // with the box and anchor it is drawn in (painted/manifest.json).
  const manifest = {
    ground: { file: "plaza-ground.webp", w: GW, h: GH },
    cast: "plaza-cast-shade.webp",
    maps,
    sprites,
  };
  return { files, manifest, skipped };
}
