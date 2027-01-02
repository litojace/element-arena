import type { Page } from "@playwright/test";
import type { MessageKey } from "../../apps/client/src/i18n";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { CHARACTERS } from "../../packages/shared/src/characters";

/* What to look for on a Reveal's cards, in any mode (match-overlays.ts). */

/**
 * What is uneven or cut in a Reveal's row of cards: all one height on one
 * line, each filled by its face, every role and player's name whole.
 */
export const cardFaults = (page: Page) =>
  page.evaluate(() => {
    const cards = [...document.querySelectorAll<HTMLElement>(".rv-card")];
    const box = (e: Element) => e.getBoundingClientRect();
    const first = box(cards[0]!);
    return cards.flatMap((card) => {
      const at = box(card);
      const role = card.querySelector<HTMLElement>(".rv-role")!;
      const who = card.querySelector(".rv-player")!.textContent;
      const out: string[] = [];
      if (
        Math.abs(at.top - first.top) > 0.5 ||
        Math.abs(at.bottom - first.bottom) > 0.5
      )
        out.push(`${who}'s card stands ${at.top} to ${at.bottom}`);
      if (at.bottom - box(card.querySelector(".rv-face")!).bottom > 0.5)
        out.push(`${who}'s face ends above its card's foot`);
      if (role.scrollHeight > role.clientHeight + 1)
        out.push(`role cut: ${role.textContent}`);
      const name = card.querySelector<HTMLElement>(".rv-player > span")!;
      if (name.scrollHeight > name.clientHeight + 1)
        out.push(`name cut: ${who}`);
      return out;
    });
  });

/** The champions whose element and role a card of this Reveal would cut. */
export const cutRoles = (page: Page, lang: Locale) =>
  page.evaluate(
    (roles) => {
      const role = document.querySelector<HTMLElement>(".rv-role")!;
      return roles.filter((words) => {
        role.textContent = words;
        return role.scrollHeight > role.clientHeight + 1;
      });
    },
    Object.values(CHARACTERS).map(
      ({ id, element }) =>
        `${MESSAGES[lang][`fighters.element.${element.toLowerCase()}` as MessageKey]} · ${MESSAGES[lang][`skills.role.${id}` as MessageKey]}`,
    ),
  );
