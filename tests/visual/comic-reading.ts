/**
 * Reading a story comic in a visual test: opened over the Lobby, stepped
 * page by page, each page checked box by box (story-comic.spec.ts reads
 * chapter 1's opening, story-comics-every.spec.ts every other).
 */
import {
  expect,
  type Browser,
  type Page,
  type TestInfo,
} from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { layoutProblems, setInsets, type Insets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

export type Size = {
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
};
export const label = (s: Size) =>
  `${s.width}x${s.height}${s.inset ? "-island" : ""}`;

/** Open a comic over what is on the page: one of the game's by its id, or
 *  one a test wrote. */
export async function openOver(page: Page, comic: string | Comic) {
  // The one before may still be fading out.
  await expect(page.locator(".story-comic")).toHaveCount(0);
  await page.evaluate((comic) => {
    const w = window as unknown as {
      __storyComic: {
        open(id: string): Promise<unknown>;
        openData(comic: Comic): Promise<unknown>;
      };
      __comicDone?: Promise<unknown>;
    };
    w.__comicDone =
      typeof comic === "string"
        ? w.__storyComic.open(comic)
        : w.__storyComic.openData(comic);
  }, comic);
  await expect(page.locator(".story-comic")).toBeVisible({ timeout: 30_000 });
}

/**
 * The Lobby in `lang` at `size`, the comic opened over it. `musicOff`: the
 * Music slider at zero from the start, so the game asks for no song.
 * `before`: run in the page before the game's own code.
 */
export async function openComic(
  browser: Browser,
  comic: string | Comic,
  lang: Locale,
  size: Size,
  {
    musicOff = false,
    before,
    saved = {},
  }: {
    musicOff?: boolean;
    before?: () => void;
    /** The phone's saved settings (localStorage) as the game starts. */
    saved?: Readonly<Record<string, string>>;
  } = {},
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
    deviceScaleFactor: size.phone ? 2 : 1,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  if (musicOff)
    await page.addInitScript(() => localStorage.setItem("arena-music", "0"));
  if (before) await page.addInitScript(before);
  await page.addInitScript((settings) => {
    for (const [key, value] of Object.entries(settings))
      localStorage.setItem(key, value);
  }, saved);
  const errors = await openLobby(page);
  if (size.inset) await setInsets(page, size.inset);
  await openOver(page, comic);
  return { context, page, errors };
}

export const shownPanels = (page: Page) =>
  page.locator(".story-comic .sc-page.is-current .sc-panel.is-shown");

/**
 * One step on: `act` again until the panel shown changes (a first tap on
 * a panel still playing only finishes its motion).
 */
export async function stepOnce(page: Page, act: () => Promise<unknown>) {
  // A comic fading out after its close counts as closed.
  const comic = page.locator(".story-comic:not(.is-closing)");
  const where = async () =>
    (await comic.count())
      ? `${await comic.getAttribute("data-page")}/${await comic.getAttribute("data-shown")}`
      : "closed";
  const before = await where();
  for (let i = 0; i < 3; i++) {
    await act();
    if ((await where()) !== before) return;
  }
  throw new Error(`the comic didn't step on from ${before}`);
}

/** Tap Next until the page's panels are all shown. */
export async function showWholePage(page: Page) {
  const next = page.locator(".story-comic .sc-next");
  const total = await page
    .locator(".story-comic .sc-page.is-current .sc-panel")
    .count();
  while ((await shownPanels(page).count()) < total) await next.click();
  await settle(page);
}

/** What is wrong with the comic as shown, box by box. */
export function comicProblems(page: Page, inset: Insets | undefined) {
  return page.evaluate((inset) => {
    const out: string[] = [];
    const R = (e: Element) => e.getBoundingClientRect();
    const root = document.querySelector(".story-comic")!;
    const L = inset?.left ?? 0,
      Rt = innerWidth - (inset?.right ?? 0),
      B = innerHeight - (inset?.bottom ?? 0);
    const words = (e: Element) => (e.textContent ?? "").trim().slice(0, 40);
    const within = (a: DOMRect, b: DOMRect, room = 0.5) =>
      a.left >= b.left - room &&
      a.right <= b.right + room &&
      a.top >= b.top - room &&
      a.bottom <= b.bottom + room;
    for (const e of root.querySelectorAll(
      ".sc-head > *, .sc-foot .ui-btn:not([hidden]), .sc-page.is-current .sc-panel",
    )) {
      const r = R(e);
      if (!r.width) continue;
      if (
        r.left < L - 0.5 ||
        r.right > Rt + 0.5 ||
        r.bottom > B + 0.5 ||
        r.top < -0.5
      )
        out.push(`outside the safe area: ${words(e) || e.className}`);
    }
    for (const b of root.querySelectorAll(".sc-foot .ui-btn")) {
      const r = R(b);
      if (!r.width) continue;
      if (r.height < 44)
        out.push(`button under 44 px: ${words(b)} (${r.height})`);
      if (b.scrollWidth > b.clientWidth + 1) out.push(`label cut: ${words(b)}`);
    }
    const back = root.querySelector(".sc-back")!;
    const next = root.querySelector<HTMLElement>(".sc-next")!;
    if (!next.hidden && Math.abs(R(back).width - R(next).width) > 0.5)
      out.push(`Back and Next differ: ${R(back).width} / ${R(next).width}`);
    const replies = [...root.querySelectorAll(".sc-reply")].map(R);
    if (replies.some((r) => Math.abs(r.width - replies[0].width) > 0.5))
      out.push(`replies differ in width: ${replies.map((r) => r.width)}`);
    // How far down a painted figure its crown is: the first row with a
    // real run of solid pixels (sparkles drawn around a figure are a few
    // pixels across, as comic-bubbles.ts reads it).
    const crownShare = (canvas: HTMLCanvasElement) => {
      const { width, height } = canvas;
      const pixels = canvas
        .getContext("2d")!
        .getImageData(0, 0, width, height).data;
      for (let y = 0; y < height; y++) {
        let n = 0;
        for (let x = 0; x < width; x++)
          if (pixels[(y * width + x) * 4 + 3] >= 200) n++;
        if (n >= Math.max(3, width * 0.04)) return y / height;
      }
      return 0;
    };
    /** A figure's face: the middle of its top, from its crown down. */
    const faceOf = (f: HTMLCanvasElement) => {
      const at = R(f);
      const top = at.top + at.height * crownShare(f);
      return new DOMRect(
        at.left + at.width * 0.2,
        top,
        at.width * 0.6,
        (at.bottom - top) * 0.4,
      );
    };
    /** All a drifting sound passes over, from its animation's own frames. */
    const driftOf = (sfx: HTMLElement) => {
      const drift = sfx
        .getAnimations()
        .find((a) => (a as CSSAnimation).animationName === "sc-drift");
      if (!drift) return R(sfx);
      const { delay = 0, duration = 0 } = drift.effect!.getTiming();
      const was = drift.currentTime;
      const boxes = [0.16, 0.6, 0.9].map((share) => {
        drift.currentTime = delay + Number(duration) * share;
        return R(sfx);
      });
      drift.currentTime = was;
      const left = Math.min(...boxes.map((b) => b.left));
      const top = Math.min(...boxes.map((b) => b.top));
      return new DOMRect(
        left,
        top,
        Math.max(...boxes.map((b) => b.right)) - left,
        Math.max(...boxes.map((b) => b.bottom)) - top,
      );
    };
    for (const panel of root.querySelectorAll(
      ".sc-page.is-current .sc-panel",
    )) {
      const box = R(panel);
      const bubbles = [...panel.querySelectorAll(".sc-bubble")];
      const meet = (a: DOMRect, c: DOMRect) =>
        a.left < c.right &&
        c.left < a.right &&
        a.top < c.bottom &&
        c.top < a.bottom;
      for (const b of bubbles) {
        const r = R(b);
        const tag = b.querySelector(".sc-who");
        const text = b.querySelector(".sc-words")!;
        const lines = Math.round(
          R(text).height / parseFloat(getComputedStyle(text).lineHeight),
        );
        if (!within(r, box) || (tag && !within(R(tag), box)))
          out.push(`bubble leaves its panel: ${words(text)}`);
        if (lines > 3)
          out.push(`bubble over three lines (${lines}): ${words(text)}`);
        if (text.scrollWidth > text.clientWidth + 1)
          out.push(`bubble words cut: ${words(text)}`);
        // Hugs its words (owner, 19 Dec): no wider than about two thirds
        // of its panel, no room left at its lines' end past the name
        // tag's own width, its tail inside it, pointing at its speaker.
        const bubble = b as HTMLElement;
        const panelEl = panel as HTMLElement;
        if (r.width > Math.max(panelEl.clientWidth * 0.7, 202) + 1)
          out.push(`bubble too wide (${Math.round(r.width)}): ${words(text)}`);
        const range = document.createRange();
        range.selectNodeContents(text);
        const lineRects = Array.from(range.getClientRects());
        const line =
          Math.max(...lineRects.map((l) => l.right)) -
          Math.min(...lineRects.map((l) => l.left));
        const room = text.clientWidth - line;
        const atFloor =
          Math.abs(r.width - parseFloat(bubble.style.minWidth)) < 1.5;
        if (room > 4 && !atFloor)
          out.push(
            `bubble ${Math.round(room)} px wider than its words: ${words(text)}`,
          );
        // Two in a row by one speaker are one: the first has the name, the
        // last the tail; a link joins them side by side, or the later one
        // sits on the earlier one's bottom edge.
        const follows = bubble.classList.contains("is-follow");
        if (follows === Boolean(tag))
          out.push(`${follows ? "a second" : "no"} name tag: ${words(text)}`);
        if (follows) {
          const link = [
            ...panel.querySelectorAll<HTMLElement>(".sc-bubble-link"),
          ].find((l) => l.dataset.join?.endsWith(`,${bubble.dataset.index}`));
          const before = panel.querySelector(
            `.sc-bubble[data-index="${Number(bubble.dataset.index) - 1}"]`,
          );
          const touches = (x: DOMRect, y: DOMRect) =>
            x.left <= y.right &&
            y.left <= x.right &&
            x.top <= y.bottom &&
            y.top <= x.bottom;
          const joined =
            before &&
            (link && !link.hidden
              ? touches(R(link), r) &&
                touches(R(link), R(before)) &&
                Math.abs(R(before).top - r.top) < 1
              : Math.abs(R(before).bottom - r.top - 3) < 1);
          if (!joined) out.push(`follow-on bubble not joined: ${words(text)}`);
        }
        // Said on under it by its speaker after an answer, it gave its tail
        // to those words (comic-bubbles.ts, clearEarlier).
        const handedOn =
          bubble.classList.contains("is-followed") ||
          bubble.classList.contains("is-resumed");
        const tailShows =
          Number(getComputedStyle(bubble, "::before").opacity) > 0.05;
        if (tailShows === handedOn)
          out.push(
            `${tailShows ? "a tail too many" : "no tail"}: ${words(text)}`,
          );
        if (!tailShows) continue;
        // The tail, from its root on the bottom edge along its real lean,
        // runs into its speaker's head (the top of the figure), and its tip
        // stops short of it.
        const style = getComputedStyle(bubble);
        // (Placed from inside the bubble's border.)
        const tail =
          parseFloat(style.getPropertyValue("--tail")) + bubble.clientLeft;
        const length = parseFloat(style.getPropertyValue("--tail-len"));
        const lean =
          (parseFloat(style.getPropertyValue("--tail-slant")) * Math.PI) / 180;
        const half = parseFloat(style.getPropertyValue("--tail-w"));
        if (!(tail - half >= 3 && tail + half <= r.width - 3))
          out.push(`bubble tail out of its body (${tail}): ${words(text)}`);
        // It crosses no other bubble, name tag or face.
        const inTheWay = [
          ...bubbles
            .filter((other) => other !== b)
            .flatMap((other) => [other, other.querySelector(".sc-who")])
            .filter((e) => e !== null)
            .map((e) => ({ name: words(e), at: R(e) })),
          ...[...panel.querySelectorAll<HTMLCanvasElement>(".sc-actor")]
            .filter((f) => f.dataset.actor !== bubble.dataset.actor)
            .map((f) => ({ name: `${f.dataset.who}'s face`, at: faceOf(f) })),
        ];
        for (const { name, at } of inTheWay)
          for (let d = 1; d <= length; d++) {
            const middle = r.left + tail + d * Math.tan(lean);
            const wide = half * (1 - d / length);
            if (
              meet(new DOMRect(middle - wide, r.bottom + d, 2 * wide, 1), at)
            ) {
              out.push(`bubble tail crosses ${name}: ${words(text)}`);
              break;
            }
          }
        const figure = panel.querySelector<HTMLElement>(
          `.sc-actor[data-actor="${bubble.dataset.actor}"]`,
        );
        // Every bubble names its speaker; one standing in the panel is
        // aimed at (a speaker off-panel has no figure to reach).
        if (!bubble.dataset.who) {
          out.push(`bubble without a speaker: ${words(text)}`);
          continue;
        }
        if (!figure) continue;
        // The head: from the figure's crown (its cut-out keeps sparkles and
        // soft pixels above it), the top 40% of what is left.
        const f = R(figure);
        const canvas = figure as unknown as HTMLCanvasElement;
        const crown = f.top + f.height * crownShare(canvas);
        // Upside down, its face is the lower half of its picture, over the
        // ears it stands on.
        const over = figure.dataset.over !== undefined;
        const head = {
          left: f.left,
          right: f.right,
          top: over ? f.top + f.height * 0.45 : crown,
          bottom: over
            ? f.top + f.height * 0.75
            : crown + (f.bottom - crown) * 0.4,
        };
        const away = (x: number, y: number) =>
          Math.hypot(
            Math.max(head.left - x, 0, x - head.right),
            Math.max(head.top - y, 0, y - head.bottom),
          );
        let nearest = Infinity;
        for (let d = 0; d < 600; d += 2)
          nearest = Math.min(
            nearest,
            away(r.left + tail + d * Math.tan(lean), r.bottom + d),
          );
        if (nearest > 10)
          out.push(
            `bubble tail misses its speaker by ${Math.round(nearest)} px: ${words(text)}`,
          );
        const tip = {
          x: r.left + tail + length * Math.tan(lean),
          y: r.bottom + length,
        };
        // (Upside down, it is reached from the side.)
        if (!over && away(tip.x, tip.y) === 0 && tip.y > head.top + 4)
          out.push(
            `bubble tail stabs into its speaker (tip ${Math.round(tip.y - head.top)} px past the crown, bubble bottom ${Math.round(r.bottom - head.top)}, length ${Math.round(length)}): ${words(text)}`,
          );
      }
      for (let i = 0; i < bubbles.length; i++)
        for (let j = i + 1; j < bubbles.length; j++) {
          const a = R(bubbles[i]),
            c = R(bubbles[j]);
          // (A joined one under the other shares its 3 px edge, to the pixel
          // both boxes round to: comic-bubbles.ts, boxOf.)
          const edge = bubbles[j].classList.contains("is-follow") ? 4.2 : 0;
          if (meet(a, new DOMRect(c.x, c.y + edge, c.width, c.height - edge)))
            out.push(
              `bubbles overlap: ${words(bubbles[i])} / ${words(bubbles[j])}`,
            );
        }
      // They read in the order they are said: the next speaker's is lower,
      // or to the right at about the same height (chapter 2's marsh had the
      // answer first, 22 Dec).
      for (let i = 1; i < bubbles.length; i++) {
        const [said, next] = [bubbles[i - 1], bubbles[i]] as HTMLElement[];
        if (said.dataset.who === next.dataset.who) continue;
        const a = R(said),
          c = R(next);
        const lower = c.top - a.top;
        const inOrder =
          lower >= a.height / 2 || (lower > -a.height / 2 && c.left >= a.right);
        if (!inOrder)
          out.push(
            `read before what it answers: ${words(next)} / ${words(said)}`,
          );
      }
      // A bubble never covers anyone's head: the middle of the figure, from
      // its crown down.
      for (const fig of panel.querySelectorAll<HTMLCanvasElement>(".sc-actor"))
        for (const b of bubbles) {
          const f = R(fig),
            r = R(b);
          const crown = f.top + f.height * crownShare(fig);
          const over = Math.min(r.bottom, f.bottom) - Math.max(r.top, crown);
          const across =
            Math.min(r.right, f.left + f.width * 0.75) -
            Math.max(r.left, f.left + f.width * 0.25);
          if (over > 4 && across > 4)
            out.push(
              `bubble over ${fig.dataset.who}'s head (${Math.round(across)}x${Math.round(over)}): ${words(b)}`,
            );
        }
      // Lettered sound never covers a figure (its final pose's still; a
      // little overlap at the boxes' padded corners is allowed).
      // (A soft snore floats by its sleeper's head on purpose.)
      for (const sfx of panel.querySelectorAll(".sc-sound.is-loud"))
        for (const fig of panel.querySelectorAll<HTMLCanvasElement>(
          ".sc-actor",
        )) {
          const a = R(sfx),
            box = R(fig);
          // From its crown down: not the sparkles around it.
          const top = box.top + box.height * crownShare(fig);
          const f = {
            left: box.left,
            right: box.right,
            top,
            bottom: box.bottom,
          };
          const w = Math.min(a.right, f.right) - Math.max(a.left, f.left);
          const h = Math.min(a.bottom, f.bottom) - Math.max(a.top, f.top);
          if (w > 8 && h > 8)
            out.push(
              `sound over ${fig.dataset.who}: ${words(sfx)} (${Math.round(w)}x${Math.round(h)})`,
            );
        }
      // A soft one never drifts over a face, from where it starts to where
      // it is gone (chapter 2's hum went up over Glacelle's, 22 Dec).
      for (const sfx of panel.querySelectorAll<HTMLElement>(
        ".sc-sound.is-drift",
      )) {
        const path = driftOf(sfx);
        for (const fig of panel.querySelectorAll<HTMLCanvasElement>(
          ".sc-actor",
        )) {
          const at = faceOf(fig);
          const w =
            Math.min(path.right, at.right) - Math.max(path.left, at.left);
          const h =
            Math.min(path.bottom, at.bottom) - Math.max(path.top, at.top);
          if (w > 4 && h > 4)
            out.push(
              `sound drifts over ${fig.dataset.who}'s face: ${words(sfx)} (${Math.round(w)}x${Math.round(h)})`,
            );
        }
      }
      // Lettered sound (KRUMP!) is never under a bubble.
      for (const sfx of panel.querySelectorAll(".sc-sound"))
        for (const b of bubbles) {
          // A snore's Zzz has drifted off and faded by now.
          if (parseFloat(getComputedStyle(sfx).opacity) < 0.05) continue;
          const a = R(sfx),
            d = R(b);
          if (
            a.left < d.right &&
            d.left < a.right &&
            a.top < d.bottom &&
            d.top < a.bottom
          )
            out.push(
              `sound under a bubble: ${words(sfx)} (${Math.round(Math.min(a.right, d.right) - Math.max(a.left, d.left))}x${Math.round(Math.min(a.bottom, d.bottom) - Math.max(a.top, d.top))} of ${Math.round(a.width)}x${Math.round(a.height)})`,
            );
        }
      // "You" under your fighter: its top clear of the feet, and over the
      // live figures' canvas, which would cover a capital's mark (Spanish
      // "TÚ" read "TU", 19 Dec).
      for (const tag of panel.querySelectorAll<HTMLElement>(".sc-you")) {
        const fig = panel.querySelector<HTMLCanvasElement>(
          '.sc-actor[data-who="you"]:not(.is-silhouette)',
        );
        if (fig) {
          // The painted feet: the last row with solid pixels.
          const { width, height } = fig;
          const px = fig
            .getContext("2d")!
            .getImageData(0, 0, width, height).data;
          let last = height - 1;
          rows: for (; last > 0; last--)
            for (let x = 0; x < width; x++)
              if (px[(last * width + x) * 4 + 3] >= 200) break rows;
          const box = R(fig);
          const feet = box.top + (box.height * (last + 1)) / height;
          if (R(tag).top < feet + 3)
            out.push(
              `"${words(tag)}" touches your fighter's feet (${Math.round(R(tag).top - feet)} px)`,
            );
        }
        const live = panel.querySelector<HTMLElement>(".sc-live");
        if (
          live &&
          !(
            Number(getComputedStyle(tag).zIndex) >
            (Number(getComputedStyle(live).zIndex) || 0)
          )
        )
          out.push(`"${words(tag)}" is under the live figures`);
      }
      // Words lettered on a thing break after a mark or a space, never
      // inside a word (Japanese and Chinese break anywhere by themselves).
      for (const l of panel.querySelectorAll(".sc-lettered > span")) {
        const node = l.firstChild!;
        const said = node.textContent!;
        const topOf = (k: number) => {
          const at = document.createRange();
          at.setStart(node, k);
          at.setEnd(node, k + 1);
          return at.getBoundingClientRect();
        };
        for (let k = 1; k < said.length; k++) {
          const [was, now] = [topOf(k - 1), topOf(k)];
          const newLine = now.top > was.top + was.height / 2;
          if (newLine && !/[\s\p{P}]/u.test(said[k - 1]))
            out.push(`lettering breaks inside a word: ${said} (at ${k})`);
        }
      }
      // A caption clear of the things pinned up under it.
      for (const c of panel.querySelectorAll(".sc-caption")) {
        const range = document.createRange();
        range.selectNodeContents(c);
        const a = range.getBoundingClientRect();
        for (const p of panel.querySelectorAll<HTMLElement>(".sc-prop")) {
          const d = R(p);
          if (
            a.left < d.right + 3 &&
            d.left < a.right + 3 &&
            a.top < d.bottom + 3 &&
            d.top < a.bottom + 3
          )
            out.push(
              `caption on ${p.dataset.picture ?? "a rock"}: ${words(c)}`,
            );
        }
      }
      for (const c of panel.querySelectorAll(".sc-caption, .sc-you")) {
        if (!within(R(c), box))
          out.push(`words leave their panel: ${words(c)}`);
        // A bubble's name tag sits above its box: it counts as the bubble.
        for (const b of bubbles.flatMap((b) => [
          b,
          b.querySelector(".sc-who") ?? b,
        ])) {
          const a = R(c),
            d = R(b);
          if (
            a.left < d.right &&
            d.left < a.right &&
            a.top < d.bottom &&
            d.top < a.bottom
          )
            out.push(`words under a bubble: ${words(c)}`);
        }
      }
      for (const a of panel.querySelectorAll<HTMLCanvasElement>(".sc-actor"))
        if (!a.width || !a.height)
          out.push(`a figure didn't paint: ${a.dataset.who}`);
    }
    return out;
  }, inset ?? null);
}

/**
 * Your fighter's shadow, on every shown panel where its feet are in frame:
 * there, centred under the feet (owner, 18 Dec: only the shadow under your
 * fighter, no skin ring), unless the panel says it has none (lying down,
 * afloat). The feet are found in the picture's own pixels: its sparks and
 * the clear room round it reach further than the body.
 */
export function shadowProblems(page: Page) {
  return page.evaluate(() => {
    /** The body on screen: rows and columns with a real run of solid pixels. */
    const bodyOf = (you: HTMLCanvasElement) => {
      const { width, height } = you;
      const px = you.getContext("2d")!.getImageData(0, 0, width, height).data;
      const rows = new Uint32Array(height),
        columns = new Uint32Array(width);
      for (let i = 0; i < width * height; i++)
        if (px[i * 4 + 3] >= 200) {
          rows[Math.floor(i / width)]++;
          columns[i % width]++;
        }
      const own = (n: number, _: number, all: Uint32Array) =>
        n >= Math.max(3, all.length * 0.04);
      const box = you.getBoundingClientRect();
      const middle = (columns.findIndex(own) + columns.findLastIndex(own)) / 2;
      return {
        foot: box.top + (box.height * (rows.findLastIndex(own) + 1)) / height,
        middle: box.left + (box.width * (middle + 0.5)) / width,
      };
    };
    const out: string[] = [];
    const panels = document.querySelectorAll(
      ".story-comic .sc-page.is-current .sc-panel.is-shown",
    );
    panels.forEach((panel, i) => {
      const frame = panel.getBoundingClientRect();
      // (Not a shadow of you on a wall.)
      const you = panel.querySelector<HTMLCanvasElement>(
        '.sc-actor[data-who="you"]:not(.is-silhouette)',
      );
      if (!you || you.dataset.noShadow !== undefined) return;
      const body = bodyOf(you);
      if (body.foot > frame.bottom - 2) return; // feet out of frame
      const shade = panel.querySelector<HTMLElement>(
        '.sc-shade[data-who="you"]',
      );
      if (!shade) {
        // A panel with no shadow at all means it: its ground tips.
        if (panel.querySelector(".sc-shade"))
          out.push(`panel ${i}: no shadow under you`);
        return;
      }
      const s = shade.getBoundingClientRect();
      // A low sun throws it a little to the far side (story-scenery.css).
      const aside = panel.classList.contains("is-sun-left")
        ? 0.22
        : panel.classList.contains("is-sun-right")
          ? -0.22
          : 0;
      const dx = s.x + s.width / 2 - body.middle - aside * s.width;
      const dy = s.y + s.height / 2 - body.foot;
      if (Math.abs(dx) > s.width * 0.1)
        out.push(`panel ${i}: shadow ${dx.toFixed(1)} px off your middle`);
      if (Math.abs(dy) > s.height * 0.25)
        out.push(`panel ${i}: shadow ${dy.toFixed(1)} px off your feet`);
    });
    return out;
  });
}

/**
 * The same once the live cast is where it stays: `settle` ends the CSS, not
 * a rig still on its way (a leap onto a jetty), and its shadow goes with it.
 */
async function restingShadows(page: Page) {
  const until = Date.now() + 10_000;
  let found = await shadowProblems(page);
  while (found.length && Date.now() < until) {
    await page.waitForTimeout(250);
    found = await shadowProblems(page);
  }
  return found;
}

/** All that is wrong with the page as shown, its words' marks apart. */
export const pageProblems = async (page: Page, size: Size) => [
  ...(await comicProblems(page, size.inset)),
  ...(await restingShadows(page)),
  ...(await layoutProblems(page, { inset: size.inset, phone: size.phone })),
];

/**
 * Every page of the comic, whole, checked. A page that asks is answered with
 * `reply` where it is one of its own, else with its first. Returns the pages
 * read.
 */
export async function checkEveryPage(
  page: Page,
  name: string,
  size: Size,
  { info, reply }: { info?: TestInfo; reply?: string } = {},
) {
  const pages: string[] = [];
  for (;;) {
    await showWholePage(page);
    const id = await page.locator(".story-comic").getAttribute("data-page");
    pages.push(id!);
    expect(await pageProblems(page, size), `${name} ${id}`).toEqual([]);
    await expectMarksWhole(page, `${name}-${id}`);
    if (info) await snap(page, info, `${name}-${id}`);
    // Its cast plays live: a panel whose rigs can't start keeps its stills,
    // and only the page's console says so.
    await expect(
      page.locator(
        ".story-comic.is-moving .sc-panel.is-playing:not(.is-memory):not(.is-live)",
      ),
      `${name} ${id}: stills only`,
    ).toHaveCount(0);
    const replies = page.locator(".story-comic .sc-reply");
    const named = page.locator(`.story-comic .sc-reply[data-reply="${reply}"]`);
    if (await replies.count())
      await ((await named.count()) ? named : replies.first()).click();
    else if (await page.locator(".story-comic .sc-next").isVisible())
      await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
    else throw new Error(`${name}: page ${id} has no way on`);
    if (!(await page.locator(".story-comic:not(.is-closing)").count())) break;
  }
  return pages;
}
