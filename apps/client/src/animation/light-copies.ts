/**
 * What a light layer needs of its part's drawing (assets.ts, "Glowing
 * pieces"). The layer holds the drawing three times: to light its pieces, to
 * dim the light on the part, and to cut the pieces out. Only the second shows
 * the whole part, and only the first has to define what they all name, so the
 * others leave out what is never seen. The light looks the same
 * (scripts/costumes-2-0/light-copies.ts compares every skin's), is half as much
 * text, and loads a little sooner (light-loading.ts: about 7% over twelve skins).
 */
const TAG = /<(\/?)([A-Za-z]+)\b[^>]*?(\/?)>/g;
/** What other shapes name (gradients, clips): never seen by itself. */
const NAMED = new Set([
  "defs",
  "linearGradient",
  "radialGradient",
  "clipPath",
  "mask",
  "filter",
  "pattern",
  "symbol",
]);

/**
 * The drawing with only its glowing pieces (the groups whose tag holds
 * `mark`), each inside the groups that place and clip it, and with all it
 * defines.
 */
export function onlyLit(art: string, mark: string): string {
  let out = "";
  /** The open groups: where each starts in `out`, and whether to keep it. */
  const open: { from: number; keep: boolean }[] = [];
  /** Inside a glowing piece or something named, everything stays: how deep. */
  let whole = 0,
    wholeFrom = 0;
  for (const tag of art.matchAll(TAG)) {
    const [text, closing, name, alone] = tag,
      end = tag.index + text.length;
    if (whole) {
      if (closing) whole--;
      else if (!alone) whole++;
      if (whole) continue;
      out += art.slice(wholeFrom, end);
      for (const group of open) group.keep = true;
    } else if (NAMED.has(name) || (name === "g" && text.includes(mark))) {
      // A named thing with nothing in it defines nothing.
      if (alone) continue;
      whole = 1;
      wholeFrom = tag.index;
    } else if (name === "g" && !alone) {
      if (closing) {
        const group = open.pop();
        if (!group)
          throw new Error(
            `onlyLit: a </g> with no group open, at ${tag.index} of a drawing of ${art.length} characters`,
          );
        out = group.keep ? out + text : out.slice(0, group.from);
      } else {
        open.push({ from: out.length, keep: false });
        out += text;
      }
    }
  }
  return out;
}

/**
 * A shape the layer's style hides, as large as the picture (`box`: its x, y,
 * width and height). A browser rounds the edge of a clip by how far the drawing
 * inside a filter reaches, hidden shapes too: beside `onlyLit`'s pieces this
 * one reaches as far as the shapes left out, or the edge shifts.
 */
export const hiddenReach = (box: string) => `<rect ${box}/>`;

/** The drawing without its `<defs>`, for a copy whose names an earlier copy defines. */
export const withoutDefs = (art: string) =>
  art.replace(/<defs>[\s\S]*?<\/defs>/g, "");
