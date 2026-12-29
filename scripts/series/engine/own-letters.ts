/**
 * No fallback font (the owner's rule for the whole game; docs/ui-themes.md):
 * in every page of the film, a letter that a font the page hasn't loaded would
 * draw stops the work. A page that forgets its fonts (engine/fonts.ts) draws a
 * box with a label in the browser's own serif and says nothing: that is how
 * episode 2's first sheets came by theirs. page.ts asks for this in each page.
 */
const SIZE_AND_FAMILY = /^(.*?\d(?:\.\d+)?px(?:\/\S+)?) (.+)$/;
/** Two that no letter is as wide in, so one that measures the same before
 *  both is the font's own. */
const [ONE, OTHER] = ["monospace", "serif"] as const;

type Writes = "fillText" | "strokeText";

/** What is wrong with `text` in `font`, if anything is. */
function faultOf(
  measure: CanvasRenderingContext2D,
  known: Set<string>,
  font: string,
  text: string,
): string | undefined {
  const [, size, family] = SIZE_AND_FAMILY.exec(font) ?? [];
  if (!family) return `"${text}": can't read the font "${font}"`;
  const name = family.replace(/["']/g, "");
  const loaded = [...document.fonts].some(
    (it) => it.family.replace(/["']/g, "") === name && it.status === "loaded",
  );
  if (!loaded) return `"${text}": ${family} isn't loaded in this page`;
  const wide = (letter: string, behind: string) => {
    measure.font = `${size} ${family}, ${behind}`;
    return measure.measureText(letter).width;
  };
  const lacks = [...new Set(text.replace(/\s/g, ""))].filter((letter) => {
    const key = `${family} ${letter}`;
    if (known.has(key)) return false;
    if (wide(letter, ONE) !== wide(letter, OTHER)) return true;
    known.add(key);
    return false;
  });
  return lacks.length
    ? `"${text}": ${family} has no ${lacks.join(" ")}`
    : undefined;
}
/** From here on this page writes in its own fonts or stops. */
export function onlyOwnLetters() {
  const measure = document.createElement("canvas").getContext("2d")!,
    known = new Set<string>(),
    pen = CanvasRenderingContext2D.prototype;
  for (const way of ["fillText", "strokeText"] as const satisfies Writes[]) {
    const write = pen[way];
    pen[way] = function (text, ...where) {
      const fault = faultOf(measure, known, this.font, text);
      if (fault) throw new Error(`Fallback font: ${fault}`);
      write.call(this, text, ...where);
    };
  }
}
