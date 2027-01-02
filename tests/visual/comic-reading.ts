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
import { motionEnds } from "../../apps/client/src/story/comic/comic-timing";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { DOUBLE_TAP_MS } from "../../apps/client/src/story/press-guard";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";
import {
  bubblePlaceProblems,
  bubbleProblemsAtOtherWidths,
} from "./comic-bubble-widths";
import { feetProblems } from "./comic-feet";
import { pictureProblems } from "./comic-pictures";

export type Size = {
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
};
export const label = (s: Size) =>
  `${s.width}x${s.height}${s.inset ? "-island" : ""}`;

/** The game's comics by their chapter ("ch7"), in the trail's order. */
export function comicsByChapter(): Map<string, Comic[]> {
  const chapters = new Map<string, Comic[]>();
  for (const comic of COMICS) {
    const chapter = comic.id.split(".")[0]!;
    chapters.set(chapter, [...(chapters.get(chapter) ?? []), comic]);
  }
  return chapters;
}
const SMALLEST: Size = { width: 667, height: 375, phone: true };
/** How every comic is read: in all six languages at the smallest phone, then
 *  in the two longest headings' languages on a phone with an island and a
 *  desktop. */
export const COMIC_RUNS: { lang: Locale; size: Size }[] = [
  ...(["en", "vi", "es", "zh-Hans", "ja", "ko"] as const).map((lang) => ({
    lang,
    size: SMALLEST,
  })),
  ...(["vi", "es"] as const).map((lang) => ({
    lang,
    size: { width: 844, height: 390, phone: true },
  })),
  { lang: "vi", size: { width: 852, height: 393, phone: true, inset: ISLAND } },
  { lang: "es", size: { width: 1440, height: 900, phone: false } },
];

/** How long a comic may take to show, ms: its first page is made first
 *  (docs/story-comics.md, "Quick to open"). The finale's evening opens on the
 *  whole village: 2 s in the cloud container, 15 times that on a slow runner. */
const TIME_TO_SHOW = 75_000;
/**
 * And until its last page is there. The finale's have the biggest casts, the
 * village and all the Keepers, and CI's emulated GPU draws the Lobby behind
 * them meanwhile: its reveal took 31 s there at 1440x900 and 13 at 667x375
 * (4.7 and 4.1 in the cloud container; 29 Dec 2026), and over 70 on a slow
 * runner (30 Dec).
 */
export const TIME_TO_BE_WHOLE = 150_000;

/** The later pages are painted in the page's idle moments (pace.ts), and a
 *  busy runner has none: here they are painted as fast as they go. */
const paintOn = (page: Page) =>
  page.evaluate(() => {
    window.requestIdleCallback = (go) =>
      window.setTimeout(() =>
        go({ didTimeout: false, timeRemaining: () => 50 }),
      );
  });

/** Open a comic over what is on the page: one of the game's by its id, or
 *  one a test wrote. `whole`: every page of it is there, not the first only. */
export async function openOver(
  page: Page,
  comic: string | Comic,
  { whole = true } = {},
) {
  // The one before may still be fading out.
  await expect(page.locator(".story-comic")).toHaveCount(0);
  // main.ts loads the opener (story-dev.ts) on the side: on a busy machine
  // the Lobby is up before it.
  await page.waitForFunction(() => "__storyComic" in window, undefined, {
    timeout: 60_000,
  });
  if (whole) await paintOn(page);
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
  await expect(page.locator(".story-comic")).toBeVisible({
    timeout: TIME_TO_SHOW,
  });
  if (whole) await allPagesIn(page);
}

/** Until every page of the open comic is there. */
export async function allPagesIn(page: Page) {
  await paintOn(page);
  await expect(page.locator(".story-comic")).toHaveAttribute("data-whole", "", {
    timeout: TIME_TO_BE_WHOLE,
  });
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
    inLobby,
    whole,
  }: {
    musicOff?: boolean;
    before?: () => void;
    /** The phone's saved settings (localStorage) as the game starts. */
    saved?: Readonly<Record<string, string>>;
    /** Done in the Lobby, right before the comic opens. */
    inLobby?: (page: Page) => Promise<unknown>;
    /** (As openOver's.) */
    whole?: boolean;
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
  await inLobby?.(page);
  await openOver(page, comic, { whole });
  return { context, page, errors };
}

export const shownPanels = (page: Page) =>
  page.locator(".story-comic .sc-page.is-current .sc-panel.is-shown");

/**
 * One step on: `act` again until the panel shown changes (a first press on
 * a panel still playing only finishes its motion, and one right after
 * another counts for nothing).
 */
export async function stepOnce(page: Page, act: () => Promise<unknown>) {
  // A comic fading out after its close counts as closed.
  const comic = page.locator(".story-comic:not(.is-closing)");
  const where = async () =>
    (await comic.count())
      ? `${await comic.getAttribute("data-page")}/${await comic.getAttribute("data-shown")}`
      : "closed";
  const before = await where();
  for (let i = 0; i < 4; i++) {
    await act();
    if ((await where()) !== before) return;
    await page.waitForTimeout(DOUBLE_TAP_MS);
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

/** The page's last panel as it ends, not halfway: its motion is over. */
async function waitForLastPanel(page: Page, comic: Comic) {
  const id = await page.locator(".story-comic").getAttribute("data-page");
  const last = comic.pages.find((p) => p.id === id)!.panels.at(-1)!;
  await page.waitForTimeout(motionEnds(last) + 300);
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
    // Who has a face to cover: not a crowd's dark shapes (ComicActor.silhouette).
    const faces = (panel: Element) =>
      panel.querySelectorAll<HTMLCanvasElement>(
        ".sc-actor:not(.is-silhouette, .is-faded)",
      );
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
    /** Solid pixels in each row of a painted figure. */
    const solidRows = (canvas: HTMLCanvasElement) => {
      const { width, height } = canvas;
      const pixels = canvas
        .getContext("2d")!
        .getImageData(0, 0, width, height).data;
      return Array.from({ length: height }, (_, y) => {
        let n = 0;
        for (let x = 0; x < width; x++)
          if (pixels[(y * width + x) * 4 + 3] >= 200) n++;
        return n;
      });
    };
    // How far down a painted figure its crown is: the first row with a
    // real run of solid pixels (sparkles drawn around a figure are a few
    // pixels across).
    const crownShare = (canvas: HTMLCanvasElement) => {
      const rows = solidRows(canvas);
      const crown = rows.findIndex(
        (n) => n >= Math.max(3, canvas.width * 0.04),
      );
      return Math.max(0, crown) / rows.length;
    };
    /** The part of `at` where `fig`'s body is drawn, if any: from its crown
     *  down, not the sparkles over it. */
    const drawnIn = (fig: HTMLCanvasElement, at: DOMRect) => {
      const box = R(fig),
        px = fig.width / box.width,
        py = fig.height / box.height;
      const x0 = Math.max(0, Math.floor((at.left - box.left) * px)),
        x1 = Math.min(fig.width, Math.ceil((at.right - box.left) * px)),
        y0 = Math.max(
          Math.floor(fig.height * crownShare(fig)),
          Math.floor((at.top - box.top) * py),
        ),
        y1 = Math.min(fig.height, Math.ceil((at.bottom - box.top) * py));
      if (x0 >= x1 || y0 >= y1) return undefined;
      const { data } = fig
        .getContext("2d")!
        .getImageData(x0, y0, x1 - x0, y1 - y0);
      let [left, top, right, bottom] = [Infinity, Infinity, 0, 0];
      for (let y = 0, i = 3; y < y1 - y0; y++)
        for (let x = 0; x < x1 - x0; x++, i += 4) {
          if (data[i] < 200) continue;
          left = Math.min(left, x);
          right = Math.max(right, x + 1);
          top = Math.min(top, y);
          bottom = y + 1;
        }
      return right
        ? { width: (right - left) / px, height: (bottom - top) / py }
        : undefined;
    };
    /** A figure's face: the middle of its top, down from where its head is
     *  two thirds as wide as it gets (leaves or a crest are no face). */
    const faceOf = (f: HTMLCanvasElement) => {
      const at = R(f);
      const crown = crownShare(f);
      const chin = crown + (1 - crown) * 0.4;
      const head = solidRows(f).slice(0, Math.ceil(f.height * chin));
      const brow =
        head.findIndex((n) => n >= (Math.max(...head) * 2) / 3) / f.height;
      return new DOMRect(
        at.left + at.width * 0.2,
        at.top + at.height * brow,
        at.width * 0.6,
        at.height * (chin - brow),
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
      // Lettered sound never covers a figure (its final pose's still), by
      // what is drawn: a spear or a crest makes its picture's corners empty.
      // (So does the tilt of the word's own box: a little overlap is allowed.)
      // (A soft snore floats by its sleeper's head on purpose.)
      for (const sfx of panel.querySelectorAll(".sc-sound.is-loud"))
        for (const fig of faces(panel)) {
          const under = drawnIn(fig, R(sfx));
          if (!under) continue;
          const { width: w, height: h } = under;
          if (w > 8 && h > 8)
            out.push(
              `sound over ${fig.dataset.who}: ${words(sfx)} (${Math.round(w)}x${Math.round(h)})`,
            );
        }
      // A soft one is never over a face, where it stays (the finale's
      // Japanese "ひっく" ran over Fawnfare's eye, 24 Dec) or from where it
      // starts to where it is gone (chapter 2's hum went up over Glacelle's,
      // 22 Dec).
      for (const sfx of panel.querySelectorAll<HTMLElement>(
        ".sc-sound:is(.is-soft, .is-drift)",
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
              `sound over ${fig.dataset.who}'s face: ${words(sfx)} (${Math.round(w)}x${Math.round(h)})`,
            );
        }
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
      // A caption clear of the things pinned up under it. (Not of a part of
      // the scenery, whose picture is mostly air: the fountain's tiers. One
      // that is on its way out by then is not under it either: chapter 3's
      // yawn rolls past first.)
      const ms = (e: HTMLElement, name: string, none: number) =>
        parseFloat(e.style.getPropertyValue(name)) || none;
      for (const c of panel.querySelectorAll<HTMLElement>(".sc-caption")) {
        const range = document.createRange();
        range.selectNodeContents(c);
        const a = range.getBoundingClientRect();
        for (const p of panel.querySelectorAll<HTMLElement>(".sc-prop")) {
          if (p.closest(".sc-layer")) continue;
          const timed = p.closest<HTMLElement>(".sc-timed") ?? p;
          if (ms(timed, "--go", Infinity) <= ms(c, "--at", 0)) continue;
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
      const rows = new Uint32Array(height);
      for (let i = 0; i < width * height; i++)
        if (px[i * 4 + 3] >= 200) rows[Math.floor(i / width)]++;
      const own = (n: number) => n >= Math.max(3, width * 0.04);
      const box = you.getBoundingClientRect();
      const last = rows.findLastIndex(own) + 1,
        tall = last - rows.findIndex(own);
      /** Its soles: the broad parts of its rows up to `up` of its height from
       *  its lowest. A cape's hem hangs as low beside them, in points. */
      const solesIn = (up: number) => {
        const parts: { from: number; to: number }[] = [];
        for (let x = 0; x < width; x++) {
          let solid = false;
          for (let y = Math.floor(last - tall * up); y < last; y++)
            solid ||= px[(y * width + x) * 4 + 3] >= 200;
          if (!solid) continue;
          const part = parts.at(-1);
          if (part?.to === x) part.to++;
          else parts.push({ from: x, to: x + 1 });
        }
        const broadest = Math.max(...parts.map((p) => p.to - p.from));
        // (A foot is a tenth of its height across or more, a hem's point half
        // that; a bag set down beside it is broader, and stands there too.)
        return parts.filter(
          (p) => p.to - p.from >= Math.min(broadest, tall * 0.07),
        );
      };
      /** The middle of its soles, on the page. */
      const middleOf = (soles: { from: number; to: number }[]) => {
        const across = soles.reduce((sum, p) => sum + p.to - p.from, 0);
        const middle =
          soles.reduce((sum, p) => sum + (p.to ** 2 - p.from ** 2) / 2, 0) /
          across;
        return box.left + (box.width * middle) / width;
      };
      const soles = solesIn(0.02);
      return {
        foot: box.top + (box.height * last) / height,
        // (Leaning, painted so, its back foot is a touch off the floor.)
        feet: [middleOf(soles), middleOf(solesIn(0.04))],
        heel: box.left + (box.width * soles[0].from) / width,
        toe: box.left + (box.width * soles.at(-1)!.to) / width,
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
        // Not where it has walked off by itself, up a wall; and a panel with
        // no shadow at all means it: its ground tips.
        if (
          panel.querySelector(".sc-shade") &&
          !panel.querySelector('.is-silhouette[data-who="you"]')
        )
          out.push(`panel ${i}: no shadow under you`);
        return;
      }
      const s = shade.getBoundingClientRect();
      // Up on a thing it is as wide as the whole low body, so the feet may lie
      // to one side of it (sitting, turned aside), but never past its ends.
      const past = Math.max(s.left - body.heel, body.toe - s.right);
      const isPast = past > s.width * 0.1;
      const spans = !!shade.dataset.on && !shade.dataset.onWide;
      if (spans && isPast)
        out.push(`panel ${i}: your feet ${past.toFixed(1)} px past its shadow`);
      // (Its darkest spot: it reaches farther on a tail's side.)
      const darkest =
        s.x +
        (s.width * parseFloat(shade.style.getPropertyValue("--feet"))) / 100;
      const [dx] = body.feet
        .map((feet) => darkest - feet)
        .sort((a, b) => Math.abs(a) - Math.abs(b));
      // (Up on a thing it ends at the feet's line: figure-shade.ts.)
      const middle = shade.dataset.on ? s.bottom : s.y + s.height / 2;
      const dy = middle - body.foot;
      // Sitting, it is the body's: feet put out in front lie off its middle.
      const inFront = you.dataset.pose === "sit" && !isPast;
      if (!spans && !inFront && Math.abs(dx) > s.width * 0.1)
        out.push(
          `panel ${i}: shadow ${dx.toFixed(1)} px off your feet, across`,
        );
      if (Math.abs(dy) > s.height * 0.25)
        out.push(`panel ${i}: shadow ${dy.toFixed(1)} px off your feet`);
    });
    return out;
  });
}

/** Whose shadow is too narrow for it, up on a thing (the harness says how). */
const narrowShadows = (page: Page) =>
  page.evaluate(async () => {
    const path = "/comic-cast-shadows.ts";
    const harness = (await import(
      path
    )) as typeof import("./harness/comic-cast-shadows");
    return harness.narrowOnThings();
  });

/**
 * The same once the live cast is where it stays: `settle` ends the CSS, not
 * a rig still on its way (a leap onto a jetty), and its shadow goes with it.
 */
async function restingShadows(page: Page) {
  const until = Date.now() + 10_000;
  const look = async () => [
    ...(await shadowProblems(page)),
    ...(await narrowShadows(page)),
  ];
  let found = await look();
  while (found.length && Date.now() < until) {
    await page.waitForTimeout(250);
    found = await look();
  }
  return found;
}

/** All that is wrong with the page as shown, its words' marks apart. */
export const pageProblems = async (page: Page, size: Size) => [
  ...(await pictureProblems(page)),
  ...(await comicProblems(page, size.inset)),
  ...(await bubblePlaceProblems(page)),
  ...(await restingShadows(page)),
  ...(await feetProblems(page)),
  ...(await layoutProblems(page, { inset: size.inset, phone: size.phone })),
];

/** On from a whole page (`at`, for an error's words). A page that asks is
 *  answered with `reply` where it is one of its own, else with its first. */
export async function readOn(page: Page, at: string, reply?: string) {
  const next = page.locator(".story-comic .sc-next"),
    replies = page.locator(".story-comic .sc-reply"),
    named = page.locator(`.story-comic .sc-reply[data-reply="${reply}"]`);
  if (await replies.count())
    await ((await named.count()) ? named : replies.first()).click();
  else if (await next.isVisible()) await stepOnce(page, () => next.click());
  else throw new Error(`${at}: the page has no way on`);
}

/**
 * Every page of the comic, whole, checked. A page that asks is answered with
 * `reply` where it is one of its own, else with its first. Returns the pages
 * read.
 */
export async function checkEveryPage(
  page: Page,
  name: string,
  size: Size,
  {
    info,
    reply,
    ends,
  }: {
    info?: TestInfo;
    reply?: string;
    /** This comic's pages are looked at once their last panel has played. */
    ends?: Comic;
  } = {},
) {
  const pages: string[] = [];
  for (;;) {
    await showWholePage(page);
    if (ends) await waitForLastPanel(page, ends);
    const id = await page.locator(".story-comic").getAttribute("data-page");
    pages.push(id!);
    // Soft: one run tells what is wrong on every page.
    expect.soft(await pageProblems(page, size), `${name} ${id}`).toEqual([]);
    await expectMarksWhole(page, `${name}-${id}`);
    if (info) await snap(page, info, `${name}-${id}`);
    // (On a desktop a bubble has room to spare, and there this would take
    // CI 2.5 to 4.5 s a page.)
    if (size.phone)
      expect(await bubbleProblemsAtOtherWidths(page), `${name} ${id}`).toEqual(
        [],
      );
    // Its cast plays live: a panel whose rigs can't start keeps its stills,
    // and only the page's console says so. (A memory and a photo are their
    // stills: comic-stage.ts, play.)
    await expect(
      page.locator(
        ".story-comic.is-moving .sc-panel.is-playing:not(.is-memory, .is-photo, .is-live)",
      ),
      `${name} ${id}: stills only`,
    ).toHaveCount(0);
    await readOn(page, `${name} ${id}`, reply);
    if (!(await page.locator(".story-comic:not(.is-closing)").count())) break;
  }
  return pages;
}
