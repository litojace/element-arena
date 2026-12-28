/**
 * How a renamed boss's old name changes in a shown line
 * (packages/shared/src/boss-shown-names.ts names the bosses). Rules run in
 * order; run again they change nothing.
 */
import {
  BOSS_RENAMES,
  shownBossWords,
} from "../../packages/shared/src/boss-shown-names";

/**
 * Korean particles that follow the name's last sound. "Tidelotl" ends in ㄹ,
 * "Crabalot" in ㅅ: both take 이, 을, 은 and 과, but only ㄹ takes 로 where
 * ㅅ takes 으로.
 */
const KOREAN: readonly [after: RegExp, now: string][] = [
  [/^로(?![가-힣])/, "으로"],
  [/^로(?=(는|도|만|부터|서)(?![가-힣]))/, "으로"],
];

/** The line with the boss's new name, its Korean particles agreeing. */
export function renamed(line: string): string {
  let said = line;
  for (const { was } of BOSS_RENAMES)
    said = said
      .split(was)
      .map((part, i) =>
        i
          ? KOREAN.reduce((p, [after, now]) => p.replace(after, now), part)
          : part,
      )
      .join(was);
  return shownBossWords(said);
}

/** Notes for whoever reads the code keep the old name: nobody plays them. */
const COMMENT = /^\s*(\/\/|\/\*|\*)/;

/** A whole file of shown lines, its comments left alone. */
export const renamedSource = (source: string) =>
  source
    .split("\n")
    .map((line) => (COMMENT.test(line) ? line : renamed(line)))
    .join("\n");
