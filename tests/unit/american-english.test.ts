import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";

// Players read American English, never British (owner, 27 Dec;
// docs/localization.md, "English (en)"). Two lines and a skin's name had
// slipped through.
const BRITISH = new RegExp(
  `\\b(${[
    "(dis)?colou?r(?<=our)(s|ed|ful|less|ing)?",
    "(favou?r|hono?ur|armo?ur|neighbou?r|behavio?ur|flavou?r|humou?r|harbou?r|rumou?r|savio?ur|vigou?r|parlou?r)(?<=our)(s|ed|ing|ite|ites|hood|y|able)?",
    "gr(ey)(s|er|est|ish)?",
    "(centre|theatre|metre|litre|fibre)(s|d)?",
    "(real|recogn|organ|apolog|custom|special|summar|memor)is(e|es|ed|ing)",
    "practis(e|es|ed|ing)",
    "(cancell|travell|modell|labell|marvell)(ed|ing|er|ous)",
    "defence|offence|licence|jewellery|pyjamas|whilst|cosy|cosier|mum",
  ].join("|")})\\b`,
  "i",
);

describe("American English", () => {
  it("knows British spelling from American", () => {
    for (const word of ["colour", "Grey", "centre", "favourite", "cancelled"])
      expect(word).toMatch(BRITISH);
    for (const word of ["color", "Gray", "center", "favorite", "canceled"])
      expect(word).not.toMatch(BRITISH);
  });

  it("is what every line of the game is written in", () => {
    const lines = Object.entries(MESSAGES.en as Record<string, string>);
    expect(lines.length).toBeGreaterThan(1000);
    expect(lines.filter(([, line]) => BRITISH.test(line))).toEqual([]);
  });

  it("is what every skin is named in", () => {
    const names = CHAMPION_SKINS.map((skin) => skin.name);
    expect(names.filter((name) => BRITISH.test(name))).toEqual([]);
  });

  it("is what the website's front page says", () => {
    const words = readFileSync("apps/site/index.html", "utf8")
      .replace(/<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]*>/g, " ");
    expect(words.match(new RegExp(BRITISH, "gi")) ?? []).toEqual([]);
  });
});
