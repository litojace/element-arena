import { expect, test, type Page } from "@playwright/test";
import type { CharacterId } from "@arena/shared";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import {
  CHAMPION_QUIPS,
  COMMON_QUIPS,
  FRIEND_QUIPS,
  POKED_QUIPS,
  type Quip,
} from "../../apps/client/src/lobby-quips";
import { bubbleMarkup } from "../../apps/client/src/lobby/bubble-phrases";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";
import { befriendAll } from "./story-friends";

// What a fighter says when tapped in the Lobby (lobby-quips.ts), in every
// language (i18n/areas/quips/): every line of the language fits the
// bubble in two lines at most, and the one that takes the most room, said
// by the game itself, shows whole, inside the screen and clear of the
// Lobby's controls, on the smallest phone held sideways, with the Dynamic
// Island and on a desktop.
const LANGS: Locale[] = ["vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
const label = (s: (typeof SIZES)[number]) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}`;

const art = "#lobby-fighter-art";
const tap = "#lobby-fighter-tap";
const bubble = "#lobby-emote-bubble";

/** Each line with the pool it is said from and, for its own, the champion. */
const SAID: { quip: Quip; pool: readonly Quip[]; champion?: CharacterId }[] = [
  ...COMMON_QUIPS.map((quip) => ({ quip, pool: COMMON_QUIPS })),
  ...POKED_QUIPS.map((quip) => ({ quip, pool: POKED_QUIPS })),
  ...(
    Object.entries(CHAMPION_QUIPS) as [CharacterId, readonly Quip[]][]
  ).flatMap(([champion, own]) => {
    // Every champion is a friend here (befriendAll): its friend lines too.
    const pool = [...own, ...FRIEND_QUIPS[champion]];
    return pool.map((quip) => ({ quip, pool, champion }));
  }),
];

/**
 * Every line of the language laid out in a copy of the bubble, where the
 * bubble is: its lines and width. Most room first (lines, then width).
 */
async function measureAll(page: Page, lines: string[]) {
  return page.evaluate(
    ({ s, lines }) => {
      const real = document.querySelector<HTMLElement>(s)!;
      const copy = real.cloneNode() as HTMLElement;
      copy.removeAttribute("id");
      copy.hidden = false;
      copy.classList.add("is-line");
      copy.classList.remove("is-popping");
      copy.style.visibility = "hidden";
      copy.style.top = "0px";
      copy.style.left = "50%";
      real.parentElement!.append(copy);
      const st = getComputedStyle(copy);
      const room =
        parseFloat(st.maxWidth) -
        parseFloat(st.paddingLeft) -
        parseFloat(st.paddingRight) -
        2 * parseFloat(st.borderLeftWidth);
      /** The clauses on two rows though one would hold them. */
      const brokenIn = (el: HTMLElement) =>
        Array.from(el.querySelectorAll<HTMLElement>(".lobby-phrase"))
          .filter((phrase) => {
            const tall = phrase.getBoundingClientRect().height;
            phrase.style.whiteSpace = "nowrap";
            const { height, width } = phrase.getBoundingClientRect();
            phrase.style.whiteSpace = "";
            return tall > height + 2 && width <= room;
          })
          .map((phrase) => phrase.textContent);
      const out = lines.map(({ line, markup }) => {
        // As the game fills it (lobby/bubble-phrases.ts).
        copy.innerHTML = markup;
        const r = copy.getBoundingClientRect();
        return {
          line,
          broken: brokenIn(copy),
          lines: Math.round(
            (r.height -
              parseFloat(st.paddingTop) -
              parseFloat(st.paddingBottom)) /
              parseFloat(st.lineHeight),
          ),
          width: r.width,
          whole: copy.scrollWidth <= copy.clientWidth + 1,
        };
      });
      copy.remove();
      return out.sort((a, b) => b.lines - a.lines || b.width - a.width);
    },
    {
      s: bubble,
      lines: lines.map((line) => ({ line, markup: bubbleMarkup(line) })),
    },
  );
}

/** The bubble as shown: inside the safe area, clear of the Lobby's controls. */
async function bubbleFits(page: Page) {
  return page.evaluate((s) => {
    const el = document.querySelector<HTMLElement>(s)!;
    const b = el.getBoundingClientRect();
    const css = getComputedStyle(document.documentElement);
    const inset = (v: string) => parseFloat(css.getPropertyValue(v)) || 0;
    const hits = [
      ".lobby-rail",
      ".lobby-cards",
      ".hub-scenes",
      ".lobby-play",
      "#account-profile",
      "#account-coins > *",
    ].filter((sel) => {
      const r = document.querySelector(sel)?.getBoundingClientRect();
      return (
        r &&
        r.width &&
        b.left < r.right &&
        b.right > r.left &&
        b.top < r.bottom &&
        b.bottom > r.top
      );
    });
    const st = getComputedStyle(el);
    return {
      box: [b.left, b.top, b.right, b.bottom].map(Math.round),
      inside:
        b.left >= inset("--safe-left") &&
        b.top >= inset("--safe-top") &&
        b.right <= innerWidth - inset("--safe-right") &&
        b.bottom <= innerHeight,
      hits,
      whole: el.scrollWidth <= el.clientWidth + 1,
      lines: Math.round(
        (b.height - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom)) /
          parseFloat(st.lineHeight),
      ),
    };
  }, bubble);
}

for (const lang of LANGS)
  for (const size of SIZES)
    test(`the Lobby fighter's lines in ${lang} fit the bubble at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(120_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
        deviceScaleFactor: size.phone ? 2 : 1,
      });
      try {
        const words = MESSAGES[lang];
        /** The Lobby in this language, ready to tap. */
        const open = async () => {
          const page = await context.newPage();
          await skipTour(page);
          await befriendAll(page);
          await page.addInitScript((id) => {
            localStorage.setItem("ea-locale", id);
          }, lang);
          const errors = await openLobby(page);
          if (size.island) await setInsets(page, ISLAND);
          await expect(page.locator(art)).toHaveClass(/is-ready/, {
            timeout: 30_000,
          });
          return { page, errors };
        };
        const { page, errors } = await open();

        // Every line of the language, in the bubble as the stage sizes it.
        const all = await measureAll(
          page,
          SAID.map(({ quip }) => words[quip.key]),
        );
        expect(
          all.filter((m) => m.lines > 2 || !m.whole),
          "lines over two rows or cut",
        ).toEqual([]);

        // Without spaces a browser breaks a line anywhere: a clause that fits
        // a row stays on one ("加载|中", "席とっといた|よ", "안 |졸았어요").
        if (["zh-Hans", "ja", "ko"].includes(lang))
          expect(
            all.flatMap((m) => m.broken),
            "clauses broken over two rows",
          ).toEqual([]);

        // The line that takes the most room, said by the game: its champion
        // on the stage, Math.random pinned for the tap's own click.
        const widest = all[0].line;
        const said = SAID.find(({ quip }) => words[quip.key] === widest)!;
        if (
          said.champion &&
          (await page.locator(art).getAttribute("data-preview-champion")) !==
            said.champion
        ) {
          // Its champion on the stage, stepped to as a player would.
          for (let i = 0; i < 20; i++) {
            if (
              (await page
                .locator(art)
                .getAttribute("data-preview-champion")) === said.champion
            )
              break;
            await page.click('[data-lobby-step="1"]');
            await page.waitForTimeout(300);
          }
          await expect(page.locator(art)).toHaveAttribute(
            "data-preview-champion",
            said.champion,
          );
          await expect(page.locator(art)).toHaveClass(/is-ready/, {
            timeout: 30_000,
          });
        }
        const press = async () => {
          if (size.phone) await page.locator(tap).tap();
          else await page.locator(tap).click();
        };
        // Poked lines answer the fourth quick tap.
        if (said.pool === POKED_QUIPS)
          for (let i = 0; i < 3; i++) await press();
        // pickQuip draws first whether its own pool speaks (under 2/3),
        // unless poked, then the line among those left once the line just
        // said is set aside: both draws from this click, the second kept
        // for any other draw in it.
        await page.evaluate(
          ({ s, b, pool, line, own, poked }) => {
            document.querySelector(s)!.addEventListener(
              "click",
              () => {
                const last = document.querySelector(b)!.textContent;
                const left = pool.filter((t) => t !== last);
                const at = (left.indexOf(line) + 0.5) / left.length;
                const draws = poked ? [at] : [own ? 0.1 : 0.9, at];
                const random = Math.random;
                Math.random = () => draws.shift() ?? at;
                setTimeout(() => (Math.random = random));
              },
              { capture: true, once: true },
            );
          },
          {
            s: tap,
            b: bubble,
            pool: said.pool.map((q) => words[q.key]),
            line: widest,
            own: Boolean(said.champion),
            poked: said.pool === POKED_QUIPS,
          },
        );
        await press();
        await expect(page.locator(bubble)).toHaveText(widest);
        // Held while measured and shot: the bubble goes after a few seconds.
        await page.evaluate((s) => {
          const b = document.querySelector<HTMLElement>(s)!;
          const hold = new MutationObserver(() => (b.hidden = false));
          hold.observe(b, { attributes: true, attributeFilter: ["hidden"] });
        }, bubble);
        await settle(page);
        const fit = await bubbleFits(page);
        expect(fit.whole, widest).toBe(true);
        expect(fit.lines, widest).toBeLessThanOrEqual(2);
        expect(fit.inside, widest + JSON.stringify(fit)).toBe(true);
        expect(fit.hits, widest).toEqual([]);
        expect(
          await layoutProblems(page, {
            inset: size.island ? ISLAND : undefined,
            phone: size.phone,
          }),
        ).toEqual([]);
        await expectMarksWhole(page, `quips-${lang}-${label(size)}`);
        await snap(page, info, `quips-${lang}-${label(size)}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
