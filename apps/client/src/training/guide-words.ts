/** The guide's line as markup: its sentences, and the player's own keys. */
import { RULES } from "@arena/shared";
import { wayMove } from "../../../../packages/shared/src/training";
import type { Action } from "../controls";
import { t } from "../i18n";
import type { MessageKey } from "../i18n/lines";
import { keyText, moveText } from "../input/controls";
import { esc } from "../ui/components";
import type { GuideStep } from "./steps";

/** What the lines say of orbs, from the match's own rules. */
const ORBS = {
  heal: Math.round(RULES.orbHeal * 100),
  first: RULES.orbFirstPvp,
  every: RULES.orbInterval,
};
/** One sentence of a line; a key cap's own full stop ends none. */
const SENTENCE = /(?:\u0001[^\u0002]*\u0002|[^.!?。！？])+[.!?。！？]*/g;
/** The line, with the player's own keys as key caps. Each sentence stands
 *  on its own, so a line breaks between them first. */
export function line(step: GuideStep, key: MessageKey, dir?: number) {
  const cap = (text: string) => `\u0001${text}\u0002`;
  const text = esc(
    t(key, {
      key: cap(step.key ? keyText(step.key) : ""),
      keys: cap(moveText()),
      dir: cap(dir === undefined ? "" : wayKeys(dir)),
      ...ORBS,
      one: `\u0003${t("training.one")}\u0004`,
    }),
  );
  return (text.match(SENTENCE) ?? [text])
    .map((one) => `<span>${one.trim()}</span>`)
    .join(" ")
    .replaceAll("\u0001", "<kbd>")
    .replaceAll("\u0002", "</kbd>")
    .replaceAll("\u0003", "<b>")
    .replaceAll("\u0004", "</b>");
}
/** The keys to hold for one of WAYS: one, or two for a slant. A controller's
 *  stick has one name. */
function wayKeys(dir: number): string {
  const { dx, dy } = wayMove(dir),
    keys: Action[] = [];
  if (Math.abs(dy) > 0.5) keys.push(dy < 0 ? "up" : "down");
  if (Math.abs(dx) > 0.5) keys.push(dx < 0 ? "left" : "right");
  return [...new Set(keys.map(keyText))].join(" ");
}
