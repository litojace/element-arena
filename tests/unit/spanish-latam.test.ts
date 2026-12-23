import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";

/*
 * The game's and the website's Spanish is Latin America's, for players in
 * Mexico, Colombia, Argentina and the US (docs/localization.md): "tú" to one
 * player and to a team, never Spain's "vosotros", and never "coger", which
 * is vulgar in Mexico and Argentina. The raids once spoke Spain's Spanish
 * while the rest of the game didn't.
 *
 * A noun can end like one of Spain's orders ("mitad", "saltad"): one this
 * test doesn't know yet goes in NOUNS.
 */
const NOUNS = new Set(
  (
    "amistad android bajíos bombardeos buscanúcleos césped ciudad correos deseos " +
    "dieciséis dificultad edad fríos gravedad " +
    "huésped ipad libertad lealtad majestad mitad pared piedad polaroid " +
    "raid soledad tempestad terquedad trofeos usted vacíos verdad voluntad " +
    "void"
  ).split(" "),
);
/** Orders that end like a quality ("velocidad"). */
const ORDERS_IN_IDAD = new Set(["cuidad", "olvidad", "coincidid"]);
const WORD = /[a-záéíóúüñ]+/g;
const VOSOTROS =
  /^(vosotr[oa]s|vuestr[oa]s?|os|sois|\S+[áé]is|\S+(aos|eos|íos)|\S{2,}[aei]d)$/;
/** "Recoger", "encoger" and "escoger" are fine everywhere. */
const COGER =
  /^(cog(e[rnsd]?|é|ió|iste|ido|ida|iendo|emos)|coj(a|as|an|o)|cog(er|e|é|ed|iéndo)(l[aeo]s?|me|te|se|nos))$/;

function spainsWords(line: string): string[] {
  // A {placeholder}'s name is English, and "Phantom OS" is a skin.
  const words = line
    .replace(/\{[^}]*\}|\bOS\b/g, " ")
    .toLowerCase()
    .match(WORD);
  return (words ?? []).filter((w) => {
    if (COGER.test(w)) return true;
    if (!VOSOTROS.test(w) || NOUNS.has(w)) return false;
    return !w.endsWith("idad") || ORDERS_IN_IDAD.has(w);
  });
}
const problems = (lines: Record<string, string>) =>
  Object.entries(lines)
    .map(([key, line]) => ({ key, words: spainsWords(line), line }))
    .filter((p) => p.words.length);

describe("Spanish for Latin America", () => {
  it("knows Spain's forms from words that only look like them", () => {
    expect(
      spainsWords("¡Saltad! Cuidad vuestra vida y coged el rayo."),
    ).toEqual(["saltad", "cuidad", "vuestra", "coged"]);
    expect(spainsWords("Os toca: separaos, moveos, podéis")).toEqual([
      "os",
      "separaos",
      "moveos",
      "podéis",
    ]);
    expect(
      spainsWords("La mitad del raid: recoge energía, {owned}, velocidad"),
    ).toEqual([]);
  });

  it("the game never speaks Spain's Spanish", () => {
    expect(problems(MESSAGES.es as Record<string, string>)).toEqual([]);
  });

  it("nor does the website", () => {
    const site = JSON.parse(
      readFileSync(
        new URL("../../apps/site/i18n/es.json", import.meta.url),
        "utf8",
      ),
    ) as Record<string, string>;
    expect(problems(site)).toEqual([]);
  });
});
