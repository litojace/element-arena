/**
 * A den painted whole, once, when its pictures are made (docs/lobby-dens.md,
 * "Painted when the game is built"): the ink drawing, its painter's
 * pictures in their slots, and its props repainted. Run in a browser page by
 * `scripts/den-paint/`, which saves the pictures and the markup into
 * `lobby-dens/painted/`. Never loaded by the game: painting a den takes
 * seconds of the page's own time (1 to 2 s on a fast computer, 6 to 9 s on a
 * phone four times slower), which every start used to pay.
 */
import type { DenId } from "../../../../packages/shared/src/lobby-dens";
import { liftMotion } from "./motion-layers";
import { autoPaint, bakeMarkups, bakePaint, type DenPaint } from "./paint-kit";

type Draw = () => string;
const drawings = import.meta.glob<{ default: Draw }>("./dens/*.ts");
/** Painted dens' painters (paint-kit.ts, docs/lobby-dens.md "Painted layers"). */
const painters = import.meta.glob<{ default: DenPaint }>("./paint/*.ts");
/**
 * The pictures of the dens modeled in Blender (scripts/den-blender), named
 * painted/<den>/den-<den>-<name>.webp: they fill that den's slots as they
 * are, and nothing in it is painted here.
 */
const modeled = import.meta.glob<string>(
  ["./painted/*/den-*.webp", "!./painted/*/den-*-{[0-9][0-9],thumb}.webp"],
  { eager: true, query: "?url", import: "default" },
);
/** A modeled den's pictures' addresses by their name; empty for a painted one. */
function modeledPictures(id: DenId): Record<string, string> {
  const folder = `./painted/${id}/den-${id}-`;
  return Object.fromEntries(
    Object.entries(modeled)
      .filter(([file]) => file.startsWith(folder))
      .map(([file, url]) => [file.slice(folder.length, -".webp".length), url]),
  );
}
/** Dens under the open sky: no shadows cast on it (paint-kit autoPaint). */
const OUTDOOR = new Set<string>(["roof"]);

/** The baked pictures' URLs put in their slots (kit.ts paintSlot). */
const withPaint = (art: string, urls: Record<string, string>) =>
  art
    .replace(/data-paint="([\w-]+)"/g, (slot, name: string) =>
      urls[name] ? `${slot} href="${urls[name]}"` : slot,
    )
    // The ink drawing a picture replaces (kit.ts fallback), once it's there.
    .replace(
      /<g data-fallback="([\w-]+)">[\s\S]*?<\/g><!--\/fallback:\1-->/g,
      (whole, name: string) => (urls[name] ? "" : whole),
    );

const BAKE =
  /<g data-bake="([\w-]+)" data-dense="([\d.]+)">([\s\S]*?)<\/g><!--\/bake:\1-->/g;
/**
 * The den's ink-drawn props repainted (kit.ts bake, paint-kit.ts
 * bakeMarkups): each one's markup swapped for its picture. A prop that
 * didn't bake stays drawn in ink.
 */
async function withBakes(art: string): Promise<string> {
  const jobs = [...art.matchAll(BAKE)]
    .filter((m) => !m[3].includes("den-m"))
    .map((m) => ({ name: m[1], dense: Number(m[2]), markup: m[3] }));
  if (!jobs.length) return art;
  // The drawing's own gradients and patterns, and its palette's colours
  // (in the Lobby they come from lobby-dens.css).
  const defs = (art.match(/<defs>[\s\S]*?<\/defs>/g) ?? []).join("");
  const vars = Object.fromEntries(
    [
      ...(art.match(/style="(--den-[^"]*)"/)?.[1] ?? "").matchAll(
        /--den-(\w+):([^;]+)/g,
      ),
    ].map((m) => [m[1], m[2]]),
  );
  const style = `<style>${["w", "wd", "wh", "wo", "wo2"].map((k) => `.${k}{fill:${vars[k] ?? "#888"}}`).join("")}</style>`;
  const baked = await bakeMarkups(jobs, style + defs);
  return art.replace(BAKE, (whole, name: string, dense: string) => {
    const b = baked[name];
    return b
      ? `<g data-bake="${name}" data-dense="${dense}"><image href="${b.url}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" preserveAspectRatio="none"/></g><!--/bake:${name}-->`
      : whole;
  });
}

/**
 * Every clock's hands at ten past ten: the drawing is the same whenever it
 * is painted. The Lobby turns them to the player's own time the moment the
 * den shows (index.ts setClocks).
 */
const POSE = { h: 305, m: 60, s: 180 };
const posed = (art: string) =>
  art.replace(
    /(data-hand="([hms])" data-c="([^"]+)" transform=")rotate\([^)]*\)/g,
    (_, head: string, hand: "h" | "m" | "s", c: string) =>
      `${head}rotate(${POSE[hand]} ${c})`,
  );

/**
 * A den's painted drawing, its pictures as blob URLs: painted by hand (its
 * own painter and `bake()` marks: Clubhouse), or its own pictures first (a
 * window's view) and then its props found and painted on their own
 * (paint-kit autoPaint). Its moving pieces then lifted out of its <svg>
 * into boxes the compositor moves (motion-layers.ts). `pictures` lists the
 * pictures in the order the drawing paints them, before the lift, which
 * the script numbers them by: lifting reorders the markup, and the files
 * keep their names. A den modeled in Blender has none of its own: `models`
 * are its pictures' addresses by name, already saved.
 */
export async function paintDen(id: DenId): Promise<{
  art: string;
  pictures: string[];
  models: Record<string, string>;
}> {
  const drawing = drawings[`./dens/${id}.ts`];
  if (!drawing) throw new Error(`No den ${id}`);
  const ink = posed((await drawing()).default());
  const models = modeledPictures(id);
  if (Object.keys(models).length)
    return { art: liftMotion(withPaint(ink, models)), pictures: [], models };
  const painter = painters[`./paint/${id}.ts`];
  const urls = painter ? await bakePaint(id, (await painter()).default) : {};
  const painted = withPaint(ink, urls);
  const whole = ink.includes("data-bake=")
    ? await withBakes(painted)
    : await autoPaint(painted, id, OUTDOOR.has(id));
  const pictures = [
    ...new Set([...whole.matchAll(/href="(blob:[^"]+)"/g)].map((m) => m[1])),
  ];
  return { art: liftMotion(whole), pictures, models };
}
