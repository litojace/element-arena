import { expect, it } from "vitest";
import { type Ability, RITES, type Rite, STATUS_RULES } from "@arena/shared";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { riteAbility } from "../../apps/client/src/rite-icons";

/**
 * Every PvP rite's words quote what the rite and its skill really are, in
 * every language. High Voltage said "11 instead of 8" after the rod had gone
 * from 8 to 10: a player read a jump of three and got one.
 */
const PX_PER_METER = 50;

const round = (n: number) => Math.round(n * 100) / 100;
/** The ways a value may be written: as it is, or in meters. */
function written(key: string, value: number, ability: Ability) {
  if (key === "range" || key === "radius" || key === "explosion")
    return [round(value / PX_PER_METER)];
  // Shell Up tells its whole heal, over all its ticks.
  if (key === "heal" && ability.status === "shell")
    return [value * Math.round(ability.duration! / STATUS_RULES.restInterval)];
  return [round(value)];
}

/** What a rite's words may quote: `now` from the skill, `then` from the rite. */
function figures(rite: Rite) {
  const ability = riteAbility(rite)!;
  const now: number[] = [];
  const then: number[] = [];
  for (const [key, value] of Object.entries(rite.set ?? {})) {
    if (typeof value === "number") then.push(...written(key, value, ability));
    const base = ability[key as keyof Ability];
    if (typeof base === "number") now.push(...written(key, base, ability));
  }
  for (const value of Object.values(rite.mul ?? {}))
    then.push(Math.round(Math.abs(value - 1) * 100));
  return { now, then };
}

/** Numbers that are words: "twice" and "each time" in Japanese, and the
 * Third-Eye Ray's Korean name. */
const WORDS = /2倍|1回|제3의/g;
/** The numbers a line writes ("6,5" is 6.5). */
const quoted = (line: string) =>
  [...line.replace(WORDS, "").matchAll(/\d+(?:[.,]\d+)?/g)].map((m) =>
    Number(m[0].replace(",", ".")),
  );

it("quotes only the skill's own numbers and the rite's, in every language", () => {
  const wrong: string[] = [];
  for (const rite of RITES) {
    const { now, then } = figures(rite);
    for (const [locale, lines] of Object.entries(MESSAGES)) {
      const line = (lines as Record<string, string>)[
        `skills.rite.${rite.id}.text`
      ];
      const strange = quoted(line).filter(
        (n) => ![...now, ...then].includes(n),
      );
      if (strange.length)
        wrong.push(
          `${locale} ${rite.id}: ${strange} in "${line}" (now ${now}, then ${then})`,
        );
    }
  }
  expect(wrong).toEqual([]);
});

it("says the same numbers in every language", () => {
  const sorted = (line: string) => quoted(line).sort((a, b) => a - b);
  const wrong: string[] = [];
  for (const rite of RITES) {
    const key = `skills.rite.${rite.id}.text`;
    const english = sorted((MESSAGES.en as Record<string, string>)[key]);
    for (const [locale, lines] of Object.entries(MESSAGES)) {
      const line = (lines as Record<string, string>)[key];
      if (`${sorted(line)}` !== `${english}`)
        wrong.push(`${locale} ${rite.id}: "${line}", English has ${english}`);
    }
  }
  expect(wrong).toEqual([]);
});
