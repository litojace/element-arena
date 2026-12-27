/**
 * Many rig parts' drawings in one SVG: a sheet, a cell each.
 *
 * Every SVG image a page holds is a small document of its own, and Chromium
 * looks after each of them at every task it runs: measured on an empty page
 * (Dec 2026), a task took 6 µs with none, 190 µs with 500 and 960 µs with
 * 1,000. A comic with a crowd loaded each head, arm and pair of eyes as its
 * own image, up to 1,000 of them, and took most of its opening time over
 * that alone (docs/story-comics.md, "Quick to open"). A sheet holds two
 * dozen parts and is one document.
 */
import type { RigAsset } from "./assets";
import { sizedRigText } from "./rig-textures";

/** A part to be painted, and how many times its art's size. */
export interface SizedPart {
  asset: Pick<RigAsset, "key" | "url" | "width" | "height">;
  scale: number;
}
/** Where a part lies on its sheet, px. */
export interface SheetCell {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface PartSheet {
  svg: string;
  cells: ReadonlyMap<string, SheetCell>;
}

/** Parts a sheet, at most. */
const PARTS_A_SHEET = 24;
/** A sheet's sides, at most, px: what Safari on an iPhone surely draws. */
const LONGEST_SIDE = 4096;

/** A drawing with a style sheet of its own (a light layer hides all but its
 *  glow) would style the others on its sheet: it gets one to itself. */
const hasStyle = (text: string) => text.includes("<style");

/** `text` with its ids its own: parts name different gradients alike. */
const withOwnIds = (text: string, prefix: string) =>
  text
    .replace(/(\sid=")/g, `$1${prefix}`)
    .replace(/(url\(#|href="#)/g, `$1${prefix}`);

function sheetOf(
  parts: readonly { key: string; text: string; cell: SheetCell }[],
) {
  const cells = new Map(parts.map(({ key, cell }) => [key, cell]));
  // One alone is its own sheet, untouched: inside another drawing a light
  // layer's glow comes out different.
  if (parts.length === 1) return { svg: parts[0].text, cells };
  const width = Math.max(...parts.map(({ cell }) => cell.x + cell.width));
  const height = Math.max(...parts.map(({ cell }) => cell.y + cell.height));
  const drawings = parts.map(({ text, cell }, i) =>
    withOwnIds(text, `p${i}-`).replace(
      "<svg",
      `<svg x="${cell.x}" y="${cell.y}"`,
    ),
  );
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}px" height="${height}px">${drawings.join("")}</svg>`,
    cells,
  };
}

/** A sheet being filled: rows of cells, from the top. */
class OpenSheet {
  readonly parts: { key: string; text: string; cell: SheetCell }[] = [];
  private x = 0;
  private y = 0;
  private rowHeight = 0;

  /** The cell for the next part, unless the sheet is full. */
  place(width: number, height: number): SheetCell | undefined {
    if (this.parts.length >= PARTS_A_SHEET) return undefined;
    const wraps = this.x + width > LONGEST_SIDE;
    const x = wraps ? 0 : this.x,
      y = wraps ? this.y + this.rowHeight : this.y;
    if (this.parts.length && y + height > LONGEST_SIDE) return undefined;
    this.rowHeight = wraps ? height : Math.max(this.rowHeight, height);
    this.x = x + width;
    this.y = y;
    return { x, y, width, height };
  }
}

/** `parts` on as few sheets as hold them, in their order. */
export function partSheets(parts: readonly SizedPart[]): PartSheet[] {
  const work = partSheetsInSteps(parts);
  for (;;) {
    const { done, value } = work.next();
    if (done) return value;
  }
}

/** The same, a part at a time: it yields wherever it may pause. */
export function* partSheetsInSteps(
  parts: readonly SizedPart[],
): Generator<void, PartSheet[]> {
  const sheets: OpenSheet[] = [];
  let open: OpenSheet | undefined;
  for (const { asset, scale } of parts) {
    yield;
    const width = Math.round(asset.width * scale),
      height = Math.round(asset.height * scale);
    const text = sizedRigText(asset.url, width, height);
    if (!text)
      throw new Error(
        `part-sheet: ${asset.key} is not an SVG a sheet can hold`,
      );
    const alone = hasStyle(text);
    let sheet = alone ? undefined : open;
    let cell = sheet?.place(width, height);
    if (!sheet || !cell) {
      sheets.push((sheet = new OpenSheet()));
      cell = sheet.place(width, height)!;
    }
    sheet.parts.push({ key: asset.key, text, cell });
    open = alone ? undefined : sheet;
  }
  const filled: PartSheet[] = [];
  for (const sheet of sheets) {
    yield;
    filled.push(sheetOf(sheet.parts));
  }
  return filled;
}

/** A sheet, ready to be drawn from. */
export async function sheetImage({ svg, cells }: PartSheet) {
  const image = new Image();
  image.src = `data:image/svg+xml;base64,${btoa(svg)}`;
  try {
    await image.decode();
  } catch (error) {
    throw new Error(
      `part-sheet: the sheet of ${cells.size} parts from ${[...cells.keys()][0]} didn't load`,
      { cause: error },
    );
  }
  return image;
}
