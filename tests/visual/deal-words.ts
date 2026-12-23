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
 * Puts each item's words in the open Shop's deal card and reads what goes
 * wrong: a name or a line cut short, two rows of a name touching, or a
 * name's marks touching the tags above it (the letters' real height, from
 * the font). The card gets its own words back.
 */
export const dealWordProblems = (page: Page, words: DealWords[]) =>
  page.evaluate((words) => {
    const card = document.querySelector<HTMLElement>(".fit-deal")!,
      name = card.querySelector<HTMLElement>(".fit-deal-name")!,
      line = card.querySelector<HTMLElement>(".ui-note")!,
      tags = [...card.querySelectorAll(".fit-row > *")],
      own = [name.textContent, line.textContent],
      font = getComputedStyle(name),
      pen = document.createElement("canvas").getContext("2d")!;
    // Ten times larger: a canvas measures ink in whole pixels.
    pen.font = `${font.fontWeight} ${parseFloat(font.fontSize) * 10}px ${font.fontFamily}`;
    /** How far the first baseline is below the top of its row's box: an empty
     *  inline-block's foot stands on it. */
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;width:0;height:0";
    const cut = (e: HTMLElement) =>
      getComputedStyle(e).overflowY !== "visible"
        ? e.scrollHeight > e.clientHeight + 1 ||
          e.scrollWidth > e.clientWidth + 1
        : e.scrollWidth > e.clientWidth + 1;
    /** The name's rows: where each one's ink starts and ends. */
    const rows = () => {
      const text = name.firstChild as Text,
        found: { words: string; box: DOMRect }[] = [];
      for (let i = 0; i < text.length; i++) {
        const range = document.createRange();
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const box = range.getBoundingClientRect(),
          last = found[found.length - 1];
        if (!box.width) continue;
        if (last && Math.abs(last.box.top - box.top) < 2) {
          last.words += text.data[i];
          last.box = new DOMRect(
            last.box.x,
            last.box.y,
            box.right - last.box.x,
            last.box.height,
          );
        } else found.push({ words: text.data[i], box });
      }
      name.prepend(probe);
      const down = probe.getBoundingClientRect().bottom - found[0].box.top;
      probe.remove();
      return found.map(({ words, box }) => {
        const ink = pen.measureText(words.trim().toUpperCase()),
          baseline = box.top + down;
        return {
          left: box.left,
          right: box.right,
          top: baseline - ink.actualBoundingBoxAscent / 10,
          bottom: baseline + ink.actualBoundingBoxDescent / 10,
        };
      });
    };
    const problems: string[] = [];
    for (const w of words) {
      name.textContent = w.name;
      line.textContent = w.line;
      if (cut(name)) problems.push(`${w.id}: name cut`);
      if (cut(line)) problems.push(`${w.id}: line cut`);
      const inked = rows();
      inked.forEach((row, i) => {
        if (i && row.top < inked[i - 1].bottom + 1)
          problems.push(`${w.id}: rows of the name touch`);
      });
      // Read each time: the words stand in the card's middle, so a longer
      // line moves the tags up.
      const tag = tags
        .map((e) => e.getBoundingClientRect())
        .find(
          (r) =>
            r.left < inked[0].right &&
            r.right > inked[0].left &&
            inked[0].top < r.bottom + 1,
        );
      if (tag)
        problems.push(
          `${w.id}: name ${(tag.bottom - inked[0].top).toFixed(1)} px into the tags`,
        );
    }
    [name.textContent, line.textContent] = own;
    return problems;
  }, words);
