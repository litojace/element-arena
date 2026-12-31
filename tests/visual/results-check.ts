// What must hold on the results of every kind of match (results/screen/),
// at any size and in any language: nothing cut, nothing over another,
// everything clear of the notch, the buttons a finger tall and one gold.
import type { Page } from "@playwright/test";
import type { Insets } from "./ui-measure";

export interface ResultsAt {
  inset: Insets;
  /** A finger's 44 px are asked for. */
  touch: boolean;
  /** Its note has something to press. */
  offers?: boolean;
  /** More than any stage gives today: its rewards may scroll. */
  mayScroll?: boolean;
}

/** What is wrong with the results on show; with their Details, if open. */
export const resultsProblems = (page: Page, at: ResultsAt) =>
  page.evaluate(({ inset, touch, offers, mayScroll }) => {
    const out: string[] = [],
      sheet = document.querySelector(".rx-sheet"),
      root = document.querySelector<HTMLElement>(".rx")!;
    type Rect = { left: number; right: number; top: number; bottom: number };
    const said = (el: Element) =>
        `${el.className || el.tagName} "${(el.textContent ?? "").trim().slice(0, 40)}"`,
      shown = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      },
      all = (selector: string, from: ParentNode = root) =>
        Array.from(from.querySelectorAll<HTMLElement>(selector)).filter(shown),
      /** The words' own ends, not their box's. */
      words = (el: Element): Rect => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getBoundingClientRect();
      },
      over = (a: Rect, b: Rect) =>
        Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
        Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1,
      safe: Rect = {
        left: inset.left,
        right: innerWidth - inset.right,
        top: inset.top,
        bottom: innerHeight,
      },
      within = (el: Element, room: Rect, where: string) => {
        const r = el.getBoundingClientRect();
        if (
          r.left < room.left - 1 ||
          r.right > room.right + 1 ||
          r.top < room.top - 1 ||
          r.bottom > room.bottom + 1
        )
          out.push(
            `outside ${where}: ${said(el)} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`,
          );
      },
      whole = (el: HTMLElement) => {
        if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth)
          out.push(`cut: ${said(el)} ${el.scrollWidth} in ${el.clientWidth}`);
      },
      buttons = (row: HTMLElement[]) => {
        for (const b of row) {
          whole(b);
          const { height } = b.getBoundingClientRect(),
            label = words(b.querySelector("span") ?? b),
            box = b.getBoundingClientRect();
          if (touch && height < 43.5) out.push(`${height} px: ${said(b)}`);
          if (label.left < box.left || label.right > box.right)
            out.push(`label past its button: ${said(b)}`);
        }
        // The gold one is the biggest; the others are one height.
        const plain = row.filter((b) => !b.matches(".is-primary"));
        for (const b of plain)
          if (
            Math.abs(
              b.getBoundingClientRect().height -
                plain[0].getBoundingClientRect().height,
            ) > 1
          )
            out.push(`another height than its neighbor: ${said(b)}`);
      };

    // Edge to edge, past the notch: no court shows round it.
    const { left, top, right, bottom } = root.getBoundingClientRect();
    if (left > 0 || top > 0 || right < innerWidth || bottom < innerHeight)
      out.push(`short of the edges: ${[left, top, right, bottom]}`);

    if (sheet) {
      const panel = sheet as HTMLElement,
        body = panel.querySelector<HTMLElement>(".rx-sheet-body")!;
      // The panel runs to the screen's edge; what is on it, not.
      for (const el of all(
        ".ui-title, [data-ui-close], .rx-sheet-body > *, .rx-sheet-foot button",
        panel,
      )) {
        const r = el.getBoundingClientRect();
        if (r.left < safe.left - 1 || r.right > safe.right + 1)
          out.push(`under the notch: ${said(el)} ${[r.left, r.right]}`);
      }
      if (body.scrollWidth > body.clientWidth + 1)
        out.push(`Details scrolls sideways: ${body.scrollWidth}`);
      // A name of a column stands in its column.
      const heads = all(".rx-table thead th", panel);
      heads.forEach((head, i) => {
        whole(head);
        const next = heads[i + 1];
        if (next && over(words(head), words(next)))
          out.push(`over the next column: ${said(head)}`);
      });
      all(
        ".rx-table th, .rx-table td, .rx-facts dt, .rx-facts dd, .rx-slow b, .rx-slow small, .rx-lines p",
        panel,
      ).forEach(whole);
      buttons(all(".rx-sheet-foot button", panel));
      return out;
    }

    // What is there to press (practice, an easier bot) is never away in Details.
    if (offers && !all(".rx-offers button").length)
      out.push("the note's offers are not on the front");
    const paid = root.querySelector<HTMLElement>(".rx-paid")!;
    const long = paid.classList.contains("is-long");
    if (long && !mayScroll) out.push("the rewards scroll");
    if (root.scrollWidth > innerWidth || root.scrollHeight > innerHeight + 1)
      out.push("the screen scrolls");
    const pieces = all(
      ".rx-mode, .rx-head h2, .rx-line, .rx-goals > li:not(.story-stars-glow), .rx-moments li, .rx-reward, .rx-items, .note-prize, .note-chip, .friend-row, .rx-chest, .rx-words:not(.is-saved-quiet) .rx-status, .rx-status:not(.is-saved), .rx-note, .rx-foot button",
    );
    for (const piece of pieces) {
      within(piece, safe, "the safe area");
      // A met goal's glow reaches past its row.
      // …and a frame's crown, past its picture's box.
      if (!piece.matches(".is-met, .rx-items, .rx-chest")) whole(piece);
    }
    // Side by side, the goals are their stars: the words are for a reader.
    all(
      ".rx-moments b, .rx-moments small, .rx-reward b, .rx-reward small, .rx-note p, .rx-goals:not(.is-stars) .story-goal-words, .rx-go small",
    ).forEach(whole);
    // What scrolls is seen only in its own room.
    const seen = (el: Element): Rect => {
      const r = el.getBoundingClientRect();
      if (!long || !paid.contains(el)) return r;
      const room = paid.getBoundingClientRect();
      return {
        left: r.left,
        right: r.right,
        top: Math.max(r.top, room.top),
        bottom: Math.min(r.bottom, room.bottom),
      };
    };
    pieces.forEach((a, i) => {
      for (const b of pieces.slice(i + 1))
        if (!a.contains(b) && !b.contains(a) && over(seen(a), seen(b)))
          out.push(`${said(a)} over ${said(b)}`);
    });
    // Whoever is named under the podium, clear of the words' side.
    for (const name of all(".rx-beside"))
      for (const piece of pieces)
        if (over(words(name), piece.getBoundingClientRect()))
          out.push(`${said(name)} under ${said(piece)}`);
    // The room's chat, in its corner over the court.
    const chat = document.getElementById("chat-button");
    if (chat && shown(chat))
      for (const piece of pieces)
        if (over(chat.getBoundingClientRect(), piece.getBoundingClientRect()))
          out.push(`the chat button over ${said(piece)}`);
    const foot = all(".rx-foot button"),
      gold = all("button.is-primary");
    buttons(foot);
    // Room round the gold button's label, on the gold drawn behind it: 1.1 of
    // its letters each side (CLAUDE.md, rule 5), 0.95 at the least.
    for (const b of gold) {
      const box = b.getBoundingClientRect(),
        block = getComputedStyle(b, "::before"),
        parts = all("svg, span", b).map(words),
        em = parseFloat(getComputedStyle(b).fontSize),
        room = Math.min(
          Math.min(...parts.map((p) => p.left)) -
            box.left -
            parseFloat(block.left),
          box.right -
            parseFloat(block.right) -
            Math.max(...parts.map((p) => p.right)),
        );
      if (room < 0.95 * em)
        out.push(`${(room / em).toFixed(2)}em of gold: ${said(b)}`);
    }
    // Watching has nothing to do next: it only leaves.
    if (gold.length > 1) out.push(`${gold.length} gold buttons`);
    if (!foot.length) out.push("no button to go on");
    return out;
  }, at);
