import { describe, expect, it } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { CHARACTERS } from "../../packages/shared/src/index";
import * as raid from "../../packages/shared/src/raid";
import * as shared from "../../packages/shared/src/index";
import * as shop from "../../packages/shared/src/shop";

// The game speaks American English, never British (owner, 27 Dec;
// docs/localization.md, "English (en)"). Spelling only: words both sides of
// the ocean use for different things (football, holiday) are the writer's.
const BRITISH = new RegExp(
  "\\b(?:" +
    [
      "\\w*(?:colour|favour|neighbour|honour|humour|armour|behaviour|rumour|flavour|savour|harbour|labour|vapour|splendour)\\w*",
      "(?:centre|theatre|litre|fibre|(?:kilo|centi)?metre)[sd]?",
      "(?:defence|offence|licence|cheque|plough|snowplough|storey|tyre|kerb|pyjama|moustache|catalogue|programme|aeroplane)s?",
      "grey\\w*",
      "cos(?:y|ier|iest|ily|iness)",
      "practis(?:e[sd]?|ing)",
      "(?:cancell|travell|levell|modell|labell|signall|fuell|jewell)(?:ed|ing|er|ers|ery)",
      "s?mould\\w*",
      "(?:sceptic|skilful|wilful|fulfil|enrol|whilst|amongst|learnt|dreamt|spelt)",
      "(?:real|recogn|apolog|custom|personal|maxim|minim|optim|special|memor|organ|emphas|critic|final|util|equal|energ|hypnot|mesmer)is(?:e[sd]?|ing|ation)",
      "analys(?:ed|ing)",
    ].join("|") +
    ")\\b",
  "i",
);

/** Every line of words in a value, with the way to it. Ids and keys, one
 * word in small letters, are not words anybody reads. */
function lines(value: unknown, at: string, seen = new Set<unknown>()) {
  const out: [string, string][] = [];
  if (typeof value === "string") {
    if (/^[A-Z]|\s/.test(value)) out.push([at, value]);
  } else if (value && typeof value === "object" && !seen.has(value)) {
    seen.add(value);
    for (const [key, inner] of Object.entries(value))
      out.push(...lines(inner, `${at}.${key}`, seen));
  }
  return out;
}
const british = (found: [string, string][]) =>
  found
    .filter(([, line]) => BRITISH.test(line))
    .map(([at, line]) => `${at}: ${line}`)
    .join("\n");

describe("the game's English is American", () => {
  it("knows British spelling from American", () => {
    for (const word of ["Grey Skies", "a cosy den", "the centre", "cancelled"])
      expect(BRITISH.test(word), word).toBe(true);
    for (const word of [
      "gray, cozy, center, canceled, color",
      "a promise, a surprise, an exercise, wise, otherwise",
      "practice, parameter, traveler, shoulder, molding",
    ])
      expect(BRITISH.test(word), word).toBe(false);
  });

  it("in every line of the client's English", () => {
    expect(british(Object.entries(MESSAGES.en as Record<string, string>))).toBe(
      "",
    );
  });

  it("in the champions, raids and Shop of the shared rules", () => {
    expect(
      british([
        ...lines(CHARACTERS, "characters"),
        ...lines({ ...shared }, "shared"),
        ...lines({ ...raid }, "raid"),
        ...lines({ ...shop }, "shop"),
      ]),
    ).toBe("");
  });
});
