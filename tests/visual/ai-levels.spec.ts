import { expect, test, type Page } from "@playwright/test";
import { openLobby, openPlayModes, settle, snap } from "./helpers";

// The bot's levels on PLAY's mode screen (play-modes.ts, lobby-screen.ts
// AI_LEVELS): the Vs AI tile's three buttons, each level's name in its
// colour (green, amber, red) with 1 to 3 pips, so it reads without the
// colour too, and the level played last marked.
const SIZES = [
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];

/** Each level button: its words, colours, pips, size and contrast. */
const levels = (page: Page) =>
  page.locator(".play-modes .pm-level").evaluateAll((buttons) => {
    // Painted once to read any colour as sRGB bytes.
    const ink = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true })!;
    const lum = (c: string) => {
      ink.fillStyle = "#fff";
      ink.fillRect(0, 0, 1, 1);
      ink.fillStyle = c;
      ink.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...ink.getImageData(0, 0, 1, 1).data]
        .slice(0, 3)
        .map((v) => {
          v /= 255;
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    return buttons.map((b) => {
      const mark = b.querySelector<HTMLElement>(".ai-level")!;
      const r = b.getBoundingClientRect();
      const a = lum(getComputedStyle(mark).color);
      const bg = lum(getComputedStyle(b).backgroundColor);
      return {
        play: (b as HTMLElement).dataset.play,
        label: b.getAttribute("aria-label"),
        current: b.getAttribute("aria-current"),
        text: mark.textContent,
        colour: getComputedStyle(mark).color,
        pips: mark.querySelectorAll(".ai-pips > i.on").length,
        width: r.width,
        height: r.height,
        cut: b.scrollWidth > b.clientWidth + 1,
        ratio: (Math.max(a, bg) + 0.05) / (Math.min(a, bg) + 0.05),
      };
    });
  });

for (const size of SIZES)
  test(`the bot's levels are colour-coded, with pips, at ${size.name}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      await openPlayModes(page);
      await settle(page);
      const seen = await levels(page);
      expect(seen.map((s) => s.play)).toEqual([
        "bot-easy",
        "bot-normal",
        "bot-hard",
      ]);
      expect(seen.map((s) => s.text)).toEqual(["Easy", "Normal", "Hard"]);
      expect(seen.map((s) => s.label)).toEqual([
        "Vs AI · Easy",
        "Vs AI · Normal",
        "Vs AI · Hard",
      ]);
      expect(seen.map((s) => s.pips)).toEqual([1, 2, 3]);
      // Three colours, each reading on its button (light green on white
      // was 1.9:1 in the old mode box, UI audit 27 Nov 2026; text needs
      // 4.5:1).
      expect(new Set(seen.map((s) => s.colour)).size).toBe(3);
      for (const s of seen) {
        expect(s.ratio, `${s.play} on its button`).toBeGreaterThanOrEqual(4.5);
        expect(s.cut, `${s.play} reads whole`).toBe(false);
        // A finger's size, and the three alike (one set).
        expect(Math.min(s.width, s.height), s.play).toBeGreaterThanOrEqual(44);
        expect(Math.abs(s.height - seen[0].height), s.play).toBeLessThan(1);
      }
      // Nothing is marked before a level is played.
      expect(seen.map((s) => s.current)).toEqual([null, null, null]);
      await snap(page, info, `ai-levels-menu-${size.name}`);

      // Picked: the match starts at that level, and next time the mode
      // screen marks it.
      await page.evaluate(() => {
        const w = window as any;
        w.__emitted = [];
        w.__emit = (ev: string, data: unknown) =>
          w.__emitted.push({ ev, data });
      });
      await page.click('.play-modes [data-play="bot-normal"]');
      await expect(page.locator(".play-modes")).toHaveCount(0);
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              (window as any).__emitted.find((e: any) => e.ev === "bot-match")
                ?.data,
          ),
        )
        .toMatchObject({ difficulty: "normal" });
      await openLobby(page);
      await openPlayModes(page);
      await settle(page);
      const picked = await levels(page);
      expect(picked.map((s) => s.current)).toEqual([null, "true", null]);
      await snap(page, info, `ai-levels-picked-${size.name}`);
      // Marked, the level still reads on its button.
      for (const s of picked)
        expect(s.ratio, `${s.play} once picked`).toBeGreaterThanOrEqual(4.5);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// PLAY's mode screen on phones held sideways: every card's and tile's
// words read whole (the old mode box cut "A fair fight · best of …" at
// 844 x 390 and "NORMAL…" at 667: UI audit, 27 Nov), and where a line
// breaks, the dot stays with the words before it.
for (const size of [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "932x430", width: 932, height: 430 },
])
  test(`the mode screen reads whole at ${size.name}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      await openPlayModes(page);
      await settle(page);
      const problems = await page.evaluate(() => {
        const out: string[] = [];
        const sels = [
          ".pm-title",
          ".pm-name",
          ".pm-tags i",
          ".pm-line",
          ".pm-tile-text b",
          ".pm-tile-text small",
          ".pm-level",
        ];
        for (const sel of sels)
          for (const el of document.querySelectorAll<HTMLElement>(
            `.play-modes ${sel}`,
          )) {
            if (el.getClientRects().length === 0) continue;
            // Across for the display font's names (Anton stands taller
            // than its line, which reads as "taller than the box" though
            // nothing is cut: poster.spec.ts); down too for the lines.
            const down = sel === ".pm-line" || sel.endsWith("small");
            if (
              el.scrollWidth > el.clientWidth + 1 ||
              (down && el.scrollHeight > el.clientHeight + 1)
            )
              out.push(`cut ${sel}: "${el.textContent?.trim()}"`);
            // A "·" that starts a line of its own.
            const text = el.firstChild;
            if (!(text instanceof Text)) continue;
            const s = text.data;
            for (let i = s.indexOf("·"); i > 0; i = s.indexOf("·", i + 1)) {
              let j = i - 1;
              while (j > 0 && /\s/.test(s[j])) j--;
              const at = (k: number) => {
                const r = document.createRange();
                r.setStart(text, k);
                r.setEnd(text, k + 1);
                return r.getBoundingClientRect();
              };
              if (at(i).top > at(j).top + 2)
                out.push(`"·" starts a line in ${sel}: "${s}"`);
            }
          }
        return out;
      });
      expect(problems).toEqual([]);
      await snap(page, info, `mode-screen-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
