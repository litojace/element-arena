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
 * The words of everything the Shop sells. Any of it can be the deal of the
 * day, stand on the stage or lie in the Wardrobe, so a place that holds
 * today's words may still cut tomorrow's.
 */
export interface ItemWords {
  id: string;
  /** The Wardrobe's slot it goes in. */
  slot?: string;
  name: string;
  /** Where it belongs: its fighter, or its collection. */
  source: string;
  /** What it is. */
  text: string;
}

/**
 * Each item's words in a language. The names are worded in this process
 * (the test's, not the page's), whose language is put back to English
 * after: the suite runs one worker, and a spec after this one that reads a
 * line here (a quip's `text`) got it in the last language asked for while
 * its English page said the English one (the issue #1673, 24 Dec).
 */
export function itemWords(lang: Locale): ItemWords[] {
  useLanguage(MESSAGES[lang]);
  try {
    return wordsNow();
  } finally {
    useLanguage(MESSAGES.en);
  }
}

/** Each item's words in this process's language now. */
function wordsNow(): ItemWords[] {
  return [
    ...CHAMPION_SKINS.map((s) => ({
      id: s.id,
      slot: "champion",
      name: skinName(s),
      source: t("fighters.item.skinOf", { name: CHARACTERS[s.champion].name }),
      text: skinText(s),
    })),
    ...LOOK_ITEMS.map((i) => ({
      id: i.id,
      slot: i.slot,
      name: lookName(i),
      source: t("fighters.item.forEveryone", {
        collection: collectionName(i.collection),
      }),
      text: lookText(i),
    })),
  ];
}

/** The fighters' names (one spelling in every language), as words to lay out. */
export const fighterWords = (): ItemWords[] =>
  Object.values(CHARACTERS).map(({ id, name }) => ({
    id,
    name,
    source: "",
    text: "",
  }));

/** A place that shows an item's words. Selectors are looked up inside `card`. */
export interface WordPlace {
  /** The box laid out once for each item. */
  card: string;
  name: string;
  /** What stands above the name, which its marks must stay clear of. */
  above: string;
  /** The line under the name, and which words it shows ("" for none). */
  line?: { at: string; words: (keyof ItemWords)[] };
  /** Words of the card itself that must be whole too. */
  whole?: string;
  /** Its picture: emptied, only the words are measured. */
  picture?: string;
  /** The card's neighbors share its row: its copies are laid out apart. */
  apart?: boolean;
}

/** The Shop's deal of the day. */
export const DEAL: WordPlace = {
  card: ".fit-deal",
  name: ".fit-deal-name",
  above: ".fit-row > *",
  line: { at: ".ui-note", words: ["source", "text"] },
  whole: ".fit-deal-price",
  picture: ".fit-deal-art",
};
/** A tile of the Shop's and the Wardrobe's grids. */
export const TILE: WordPlace = {
  card: ".fit-grid .ui-tile[data-rarity]",
  name: ".ui-tile-name",
  above: ".ui-rarity",
  line: { at: ".ui-tile-sub", words: ["source"] },
  whole: ".ui-rarity, .ui-tile-foot",
  picture: ".ui-tile-art",
};
/** One of the Wardrobe's five slots: what you wear there. */
export const slotOf = (slot: string): WordPlace => ({
  card: `.fit-slot[data-fit-slot='${slot}']`,
  name: "b",
  above: "small",
  whole: "small",
  picture: ".fit-slot-art",
});
/** The words under the fighter on the stage. */
export const STAGE: WordPlace = {
  card: ".fit-stage-info",
  name: ".fit-stage-name",
  above: ".fit-row:first-child > *",
  line: { at: ".fit-stage-sub", words: ["source"] },
};
/** The action bar, beside its buttons: the Shop's item, the Wardrobe's fighter. */
export const FOOT: WordPlace = {
  card: ".fit-foot-text",
  name: ".ui-h",
  above: ".ui-rarity, .fit-foot-count",
  apart: true,
};

/**
 * Lays out a place of the open Shop or Wardrobe once more for each item, with
 * that item's words, and reads what goes wrong: words cut short, a word split
 * over two rows, a name past its card, two rows of a name touching, or a
 * name's marks touching what stands above it (the letters' real height, from
 * the font). All the copies
 * are laid out at once: one at a time took a layout of the whole Shop for
 * each, too slow on CI.
 */
export const wordProblems = (
  page: Page,
  place: WordPlace,
  words: ItemWords[],
) =>
  page.evaluate(
    ({ place, words }) => {
      const room = document.querySelector<HTMLElement>(
        ".ui-panel-host:not([data-ui-parked]) > .fit-room:not([data-ui-leaving])",
      )!;
      const card = room.querySelector<HTMLElement>(place.card);
      if (!card) throw new Error(`No ${place.card} on the open screen`);
      const cards = words.map((w) => {
        const copy = card.cloneNode(true) as HTMLElement,
          name = copy.querySelector<HTMLElement>(place.name)!,
          line = place.line && copy.querySelector<HTMLElement>(place.line.at);
        if (place.picture) copy.querySelector(place.picture)!.replaceChildren();
        name.textContent = w.name;
        if (line)
          line.textContent = place.line!.words.map((k) => w[k]).join(" · ");
        return { id: w.id, copy, name, line };
      });
      let holder: HTMLElement | undefined;
      if (place.apart) {
        // As wide as the place gets for the longest name.
        const name = card.querySelector<HTMLElement>(place.name)!,
          shown = [...name.childNodes];
        name.textContent = words
          .map((w) => w.name)
          .reduce((a, b) => (b.length > a.length ? b : a));
        holder = document.createElement("div");
        holder.style.cssText = `position:absolute;width:${card.getBoundingClientRect().width}px`;
        name.replaceChildren(...shown);
        holder.append(...cards.map((c) => c.copy));
        card.after(holder);
      } else card.after(...cards.map((c) => c.copy));

      const font = getComputedStyle(cards[0].name),
        upper = font.textTransform === "uppercase",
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
      const problems: string[] = [];
      for (const { id, copy, name, line } of cards) {
        if (cut(name)) problems.push(`${id}: name cut`);
        const inside =
          copy.getBoundingClientRect().right -
          parseFloat(getComputedStyle(copy).paddingRight);
        if (name.getBoundingClientRect().right > inside + 1)
          problems.push(`${id}: name past the card`);
        if (line && cut(line)) problems.push(`${id}: line cut`);
        if (place.whole)
          for (const e of copy.querySelectorAll<HTMLElement>(place.whole))
            if (cut(e)) problems.push(`${id}: "${e.textContent}" cut`);
      }

      // A word goes on one row. (Chinese, Japanese and Korean may break
      // between any two letters.)
      for (const { id, copy, name } of cards)
        for (const e of [
          name,
          ...(place.whole ? copy.querySelectorAll(place.whole) : []),
        ]) {
          const texts = document.createTreeWalker(e, NodeFilter.SHOW_TEXT),
            range = document.createRange();
          while (texts.nextNode()) {
            const text = texts.currentNode as Text;
            for (const { 0: word, index } of text.data.matchAll(
              /[\p{Script=Latin}\p{M}'’]+/gu,
            )) {
              range.setStart(text, index);
              range.setEnd(text, index + word.length);
              const tops = [...range.getClientRects()].map((box) =>
                Math.round(box.top),
              );
              if (new Set(tops).size > 1)
                problems.push(`${id}: "${word}" split`);
            }
          }
        }

      // An empty inline-block's foot stands on the first row's baseline; the
      // word joiner keeps the first word beside it. Only after the cuts are
      // read: it can move where a cut name breaks.
      const baselines = cards.map(({ name }) => {
        const baseline = document.createElement("span");
        baseline.style.cssText = "display:inline-block;width:0;height:0";
        name.prepend(baseline, "\u2060");
        return baseline;
      });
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
          const shown = words.trim(),
            ink = pen.measureText(upper ? shown.toUpperCase() : shown);
          return {
            left,
            right,
            top: top + down - ink.actualBoundingBoxAscent / 10,
            bottom: top + down + ink.actualBoundingBoxDescent / 10,
          };
        });
      };
      for (const [i, { id, copy, name }] of cards.entries()) {
        const rows = rowsOf(name, baselines[i]);
        if (rows.some((row, i) => i && row.top < rows[i - 1].bottom + 1))
          problems.push(
            `${id}: rows of the name touch, ${Math.min(...rows.slice(1).map((r, i) => r.top - rows[i].bottom)).toFixed(1)} px apart`,
          );
        const [first] = rows;
        for (const e of copy.querySelectorAll(place.above)) {
          const box = e.getBoundingClientRect();
          if (
            box.left < first.right &&
            box.right > first.left &&
            first.top < box.bottom + 1
          )
            problems.push(
              `${id}: name ${(box.bottom - first.top).toFixed(1)} px into what is above it`,
            );
        }
      }
      for (const { copy } of cards) copy.remove();
      holder?.remove();
      return problems;
    },
    { place, words },
  );

/**
 * The Wardrobe's slots holding, all at once, the item of theirs with the
 * widest word: how many rows they take, which leave their row's box, and how
 * close the skin's name, the longest, comes to its slot's frame.
 */
export const fullestOutfit = (page: Page, words: ItemWords[]) =>
  page.evaluate((words) => {
    const row = document.querySelector<HTMLElement>(
        ".ui-panel-host:not([data-ui-parked]) > .fit-room:not([data-ui-leaving]) .fit-slots",
      )!,
      slots = [...row.querySelectorAll<HTMLElement>(".fit-slot")],
      before = slots.map((slot) => slot.querySelector("b")!.textContent);
    for (const slot of slots) {
      const name = slot.querySelector("b")!,
        ruler = document.createElement("b");
      ruler.style.cssText =
        "position:absolute;width:min-content;max-width:none";
      slot.append(ruler);
      let widest = 0;
      for (const w of words.filter((w) => w.slot === slot.dataset.fitSlot)) {
        ruler.textContent = w.name;
        const { width } = ruler.getBoundingClientRect();
        if (width <= widest) continue;
        widest = width;
        name.textContent = w.name;
      }
      ruler.remove();
    }
    const boxes = slots.map((slot) => slot.getBoundingClientRect()),
      { right } = row.getBoundingClientRect(),
      result = {
        rows: new Set(boxes.map(({ top }) => Math.round(top))).size,
        outside: slots
          .filter((_, i) => boxes[i].right > right + 1)
          .map((slot) => slot.textContent),
        room: Math.min(
          ...slots
            .filter((slot) => slot.dataset.fitSlot === "champion")
            .map((slot) => {
              const words = document.createRange();
              words.selectNodeContents(slot.querySelector("b")!);
              const name = words.getBoundingClientRect(),
                box = slot.getBoundingClientRect();
              return (
                Math.min(name.left - box.left, box.right - name.right) -
                slot.clientLeft
              );
            }),
        ),
      };
    slots.forEach(
      (slot, i) => (slot.querySelector("b")!.textContent = before[i]),
    );
    return result;
  }, words);

/**
 * Small print that may be whole or hidden, never cut: which of these lines
 * the open screen shows only in part, and how many it shows whole.
 */
export const smallPrint = (page: Page, selector: string, lines: string[]) =>
  page.evaluate(
    ({ selector, lines }) => {
      const box = document.querySelector<HTMLElement>(
        `.ui-panel-host:not([data-ui-parked]) > .fit-room:not([data-ui-leaving]) ${selector}`,
      );
      if (!box) throw new Error(`No ${selector} on the open screen`);
      // The nearest box that hides what leaves it.
      let clip = box;
      while (getComputedStyle(clip).overflowX === "visible")
        clip = clip.parentElement!;
      const shown = [...box.childNodes],
        range = document.createRange(),
        partly: string[] = [];
      let whole = 0;
      for (const line of lines) {
        box.textContent = line;
        range.selectNodeContents(box);
        const { left, right, top, bottom } = clip.getBoundingClientRect(),
          rows = [...range.getClientRects()],
          // Half a pixel of a row's empty edge is not a word.
          inside = rows.filter(
            (r) =>
              r.left < right - 0.5 &&
              r.right > left + 0.5 &&
              r.top < bottom - 0.5 &&
              r.bottom > top + 0.5,
          );
        if (!inside.length) continue;
        const cut =
          inside.length < rows.length ||
          inside.some(
            (r) =>
              r.right > right + 1 ||
              r.left < left - 1 ||
              // The font's own height reaches a little past a tight row.
              r.bottom > bottom + 2 ||
              r.top < top - 2,
          );
        if (cut) partly.push(line);
        else whole++;
      }
      box.replaceChildren(...shown);
      return { partly, whole };
    },
    { selector, lines },
  );
