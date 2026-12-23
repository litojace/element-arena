import type { Page } from "@playwright/test";
import {
  collectionName,
  lookName,
  lookText,
  skinName,
  skinText,
} from "../../apps/client/src/cosmetic-names";
import { t, useLanguage } from "../../apps/client/src/i18n";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { CHARACTERS } from "../../packages/shared/src";
import { CHAMPION_SKINS, LOOK_ITEMS } from "../../packages/shared/src/shop";

/**
 * The words of the Shop's deal of the day, for everything the Shop sells:
 * any of it can be the deal, so a card that holds today's words may still
 * cut tomorrow's.
 */
export interface DealWords {
  id: string;
  name: string;
  /** Where it belongs, then what it is, as the card joins them. */
  line: string;
}

/** Each item's name and line on the card, in a language. */
export function dealWords(lang: Locale): DealWords[] {
  useLanguage(MESSAGES[lang]);
  return [
    ...CHAMPION_SKINS.map((s) => ({
      id: s.id,
      name: skinName(s),
      line: `${t("fighters.item.skinOf", { name: CHARACTERS[s.champion].name })} · ${skinText(s)}`,
    })),
    ...LOOK_ITEMS.map((i) => ({
      id: i.id,
      name: lookName(i),
      line: `${t("fighters.item.forEveryone", { collection: collectionName(i.collection) })} · ${lookText(i)}`,
    })),
  ];
}

/**
 * Lays out the open Shop's deal card once more for each item, with that
 * item's words, and reads what goes wrong: a name, line or price cut short, two
 * rows of a name touching, or a name's marks touching the tags above it (the
 * letters' real height, from the font). All the cards are laid out at once:
 * one at a time took a layout of the whole Shop for each, too slow on CI.
 */
export const dealWordProblems = (page: Page, words: DealWords[]) =>
  page.evaluate((words) => {
    const card = document.querySelector<HTMLElement>(".fit-deal")!;
    const cards = words.map((w) => {
      const copy = card.cloneNode(true) as HTMLElement,
        name = copy.querySelector<HTMLElement>(".fit-deal-name")!,
        line = copy.querySelector<HTMLElement>(".ui-note")!,
        price = copy.querySelector<HTMLElement>(".fit-deal-price")!,
        // An empty inline-block's foot stands on the first row's baseline.
        baseline = document.createElement("span");
      baseline.style.cssText = "display:inline-block;width:0;height:0";
      // The picture's box stays, its drawing isn't needed.
      copy.querySelector(".fit-deal-art")!.replaceChildren();
      name.replaceChildren(baseline, w.name);
      line.textContent = w.line;
      return { id: w.id, copy, name, line, price, baseline };
    });
    card.after(...cards.map((c) => c.copy));

    const font = getComputedStyle(cards[0].name),
      pen = document.createElement("canvas").getContext("2d")!;
    // Ten times larger: a canvas measures ink in whole pixels.
    pen.font = `${font.fontWeight} ${parseFloat(font.fontSize) * 10}px ${font.fontFamily}`;
    /** Too wide for its box, or a whole row hidden below it. Letters taller
     *  than their line reach a little past the box and are not cut. */
    const cut = (e: HTMLElement) => {
      const { overflowY, fontSize } = getComputedStyle(e);
      return (
        e.scrollWidth > e.clientWidth + 1 ||
        (overflowY !== "visible" &&
          e.scrollHeight > e.clientHeight + parseFloat(fontSize) * 0.8)
      );
    };
    /** The name's rows: where each one's ink starts and ends. */
    const rowsOf = (name: HTMLElement, baseline: HTMLElement) => {
      const text = name.lastChild as Text,
        found: { words: string; top: number; left: number; right: number }[] =
          [];
      for (let i = 0; i < text.length; i++) {
        const range = document.createRange();
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const { top, left, right } = range.getBoundingClientRect(),
          last = found.at(-1);
        if (right === left) continue;
        if (last && Math.abs(last.top - top) < 2) {
          last.words += text.data[i];
          last.right = right;
        } else found.push({ words: text.data[i], top, left, right });
      }
      const down = baseline.getBoundingClientRect().bottom - found[0].top;
      return found.map(({ words, top, left, right }) => {
        const ink = pen.measureText(words.trim().toUpperCase());
        return {
          left,
          right,
          top: top + down - ink.actualBoundingBoxAscent / 10,
          bottom: top + down + ink.actualBoundingBoxDescent / 10,
        };
      });
    };
    const problems: string[] = [];
    for (const { id, copy, name, line, price, baseline } of cards) {
      if (cut(name)) problems.push(`${id}: name cut`);
      if (cut(line)) problems.push(`${id}: line cut`);
      if (cut(price)) problems.push(`${id}: price cut`);
      const rows = rowsOf(name, baseline);
      if (rows.some((row, i) => i && row.top < rows[i - 1].bottom + 1))
        problems.push(`${id}: rows of the name touch`);
      const [first] = rows;
      for (const e of copy.querySelectorAll(".fit-row > *")) {
        const tag = e.getBoundingClientRect();
        if (
          tag.left < first.right &&
          tag.right > first.left &&
          first.top < tag.bottom + 1
        )
          problems.push(
            `${id}: name ${(tag.bottom - first.top).toFixed(1)} px into the tags`,
          );
      }
    }
    for (const { copy } of cards) copy.remove();
    return problems;
  }, words);
