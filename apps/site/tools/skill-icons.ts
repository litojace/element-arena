// The game's own skill icons for the website's champion panel: each move's
// illustrated icon (apps/client/src/skill-art.ts), written as a file of its
// own under img/skills/ with only the shared gradients it uses, so it draws
// as a plain <img> (the page's CSP allows pictures from the site itself).
// gen-data.ts writes them; tests/unit/site.test.ts checks they are current.
import { skillArt, skillArtDefs } from "../../../apps/client/src/skill-art";

/** A move's file name: "Spark Dart" -> "spark-dart". */
export const skillSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The icon as a standalone SVG file, or undefined if the game has none. */
export function skillIconFile(name: string) {
  const art = skillArt(name);
  if (!art) return undefined;
  const used = new Set([...art.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]));
  const defs = [
    ...skillArtDefs().matchAll(
      /<(radialGradient|linearGradient) id="([^"]+)".*?<\/\1>/g,
    ),
  ]
    .filter((m) => used.has(m[2]))
    .map((m) => m[0])
    .join("");
  return (
    art
      .replace(
        /^<svg [^>]*>/,
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">',
      )
      .replace(/^(<svg[^>]*>)/, `$1<defs>${defs}</defs>`) + "\n"
  );
}
