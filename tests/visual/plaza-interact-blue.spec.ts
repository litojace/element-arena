import { expect, test, type Page } from "@playwright/test";
import { openPlaza, settle, skipTour, snap } from "./helpers";
import { ISLAND, setInsets, type Insets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The Plaza's interact buttons are blue, like Fish (owner, 21 Dec 2026:
// "nút cốt truyện này cũng như những nút khác tương tác trong plaza ...
// nên được thiết kế màu xanh dương giống câu cá"). One rule for every spot
// (themes/poster/plaza-album.css, the --pz-act tokens): Fish is round, the
// rest blue pills as wide as their label. Each spot's button, in the
// longest languages and the phone sizes: the token's blue, a white label
// shown whole (no "…"), 44 px or more for a finger, clear of Dash and
// Jump, and its marks whole.

type Size = {
  name: string;
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
};
const PHONE: Size = { name: "667x375", width: 667, height: 375, phone: true };
const RUNS: { size: Size; lang: string }[] = [
  { size: PHONE, lang: "en" },
  { size: PHONE, lang: "vi" },
  { size: PHONE, lang: "es" },
  {
    size: {
      name: "852x393-island",
      width: 852,
      height: 393,
      phone: true,
      inset: ISLAND,
    },
    lang: "vi",
  },
  {
    size: { name: "1440x900", width: 1440, height: 900, phone: false },
    lang: "es",
  },
];

/** A CSS colour as [r, g, b, a] (0–255), read through a canvas (Poster's
 * colours can come back as oklch()). */
const rgbaOf = (page: Page, css: string) =>
  page.evaluate((c) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  }, css);

type Spot = { id: string; x: number; y: number };

async function spots(page: Page): Promise<Spot[]> {
  return page.evaluate(() =>
    ((window as any).__plaza.SPOTS as Spot[]).map(({ id, x, y }) => ({
      id,
      x,
      y,
    })),
  );
}

/** What the button looks like and where it sits next to Dash and Jump. */
async function measure(page: Page) {
  return page.evaluate(() => {
    const b = document.getElementById("pz-interact")!;
    const s = getComputedStyle(b);
    const label = b.querySelector("span")!;
    const r = b.getBoundingClientRect();
    const hits = ["pz-dash", "pz-jump"].filter((id) => {
      const o = document.getElementById(id);
      if (!o || o.offsetWidth === 0) return false;
      const q = o.getBoundingClientRect();
      return !(
        r.right <= q.left ||
        q.right <= r.left ||
        r.bottom <= q.top ||
        q.bottom <= r.top
      );
    });
    return {
      fill: s.backgroundColor,
      image: s.backgroundImage,
      words: getComputedStyle(label).color,
      cut: label.scrollWidth > label.clientWidth + 1,
      width: r.width,
      height: r.height,
      onScreen:
        r.left >= 0 &&
        r.top >= 0 &&
        r.right <= innerWidth &&
        r.bottom <= innerHeight,
      hits,
      text: label.textContent,
    };
  });
}

for (const { size, lang } of RUNS)
  test.describe(`Plaza interact buttons at ${size.name} in ${lang}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    test("every spot's button is the blue one, whole and clear", async ({
      page,
    }, info) => {
      test.setTimeout(240_000);
      await skipTour(page);
      await page.addInitScript((l) => {
        localStorage.setItem("ea-locale", l);
      }, lang);
      const errors = await openPlaza(page);
      if (size.inset) await setInsets(page, size.inset);
      const blue = await rgbaOf(
        page,
        await page.evaluate(() =>
          getComputedStyle(document.documentElement)
            .getPropertyValue("--pz-act")
            .trim(),
        ),
      );
      expect(blue).toEqual([0x2f, 0x8f, 0xd8, 255]);
      const all = await spots(page);
      // Fish, Take photo, Volt Boba, the map, the leaderboard, the Story.
      expect(all.map((s) => s.id).sort()).toEqual(
        ["board", "cafe", "fish", "leader", "photo", "story"].sort(),
      );
      const button = page.locator("#pz-interact");
      for (const spot of all) {
        await page.evaluate(
          ({ x, y }) => (window as any).__plazaPosition(x, y),
          spot,
        );
        await expect(button).toBeVisible({ timeout: 20_000 });
        await expect(button).toHaveAttribute("data-id", spot.id);
        await page.waitForTimeout(1200);
        await settle(page);
        const look = await measure(page);
        const where = `${spot.id} (${look.text}) at ${size.name} in ${lang}`;
        expect(await rgbaOf(page, look.fill), where).toEqual(blue);
        expect(look.image, where).toBe("none");
        expect(await rgbaOf(page, look.words), where).toEqual([
          255, 255, 255, 255,
        ]);
        expect(look.cut, `${where}: label cut`).toBe(false);
        expect(look.height, where).toBeGreaterThanOrEqual(44);
        expect(look.width, where).toBeGreaterThanOrEqual(44);
        expect(look.onScreen, where).toBe(true);
        expect(look.hits, `${where}: covers`).toEqual([]);
        const name = `pz-interact-${spot.id}-${size.name}-${lang}`;
        await snap(page, info, name);
        await expectMarksWhole(page, name);
      }
      expect(errors).toEqual([]);
    });
  });
