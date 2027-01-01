/**
 * A den put together, once, when its pictures are made (docs/lobby-dens.md,
 * "Painted when the game is built"): its drawing with the modeled pictures
 * and its own painter's in their slots. Run in a browser page by
 * `scripts/den-paint/`, which saves the pictures and the markup into
 * `lobby-dens/painted/`. Never loaded by the game: painting a den takes
 * seconds of the page's own time (1 to 2 s on a fast computer, 6 to 9 s on a
 * phone four times slower), which every start used to pay.
 */
import type { DenId } from "../../../../packages/shared/src/lobby-dens";
import { liftMotion } from "./motion-layers";
import { bakePaint, type DenPaint } from "./paint-kit";

type Draw = () => string;
const drawings = import.meta.glob<{ default: Draw }>("./dens/*.ts");
/** What a den still paints itself (the Beach Hut's swell), by its id. */
const painters = import.meta.glob<{ default: DenPaint }>("./paint/*.ts");
/**
 * The pictures modeled in Blender (scripts/den-blender), named
 * painted/<den>/den-<den>-<name>.webp: they fill their den's slots as they
 * are.
 */
const modeled = import.meta.glob<string>(
  ["./painted/*/den-*.webp", "!./painted/*/den-*-{[0-9][0-9],thumb}.webp"],
  { eager: true, query: "?url", import: "default" },
);
/** A den's modeled pictures' addresses by their name. */
function modeledPictures(id: DenId): Record<string, string> {
  const folder = `./painted/${id}/den-${id}-`;
  return Object.fromEntries(
    Object.entries(modeled)
      .filter(([file]) => file.startsWith(folder))
      .map(([file, url]) => [file.slice(folder.length, -".webp".length), url]),
  );
}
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
 * A den's finished drawing: its pictures in their slots, then its moving
 * pieces lifted out of its <svg> into boxes the compositor moves
 * (motion-layers.ts). `models` are the modeled pictures' addresses by name,
 * already saved. `pictures` are those its own painter made, as blob URLs, in
 * the order the drawing paints them before the lift, which the script numbers
 * them by: lifting reorders the markup, and the files keep their names.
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
  if (!Object.keys(models).length)
    throw new Error(`No modeled pictures in lobby-dens/painted/${id}`);
  const painter = painters[`./paint/${id}.ts`];
  const urls = painter ? await bakePaint(id, (await painter()).default) : {};
  const whole = withPaint(ink, { ...urls, ...models });
  const pictures = [
    ...new Set([...whole.matchAll(/href="(blob:[^"]+)"/g)].map((m) => m[1])),
  ];
  return { art: liftMotion(whole), pictures, models };
}
