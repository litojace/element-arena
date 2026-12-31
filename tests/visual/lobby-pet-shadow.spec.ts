import { expect, test, type Page } from "@playwright/test";
import { askReducedMotion, openLobby, settle, snap } from "./helpers";
import { shopServer, taking } from "./shop-server";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { PET_FX_FRAME } from "../../apps/client/src/pets/pet-frame";
import { petShadowShape } from "../../apps/client/src/pets/pet-art";

// The Lobby pet's shadow is the size every place draws (pets/pet-art.ts
// petShadowShape), in the Lobby's ink. It was --lobby-shadow's core, 55% of
// its box: when the fighters' lighter rim went (7 Dec), a Shellkin's shadow
// drew 52 units wide under its 75-unit shell, its front edge at its feet,
// against 90 everywhere else (owner, 17 Dec: "shadow của pet rùa ... cần
// chỉnh lại cho thống nhất ko"). What is measured is what is drawn: the
// page's pixels with the shadow and without it, the pet and its fighter
// hidden. Reduce motion holds the pet still (a flier at its hover).

type Drawn = { l: number; r: number; t: number; b: number };

/** The shadow's drawn pixels (page px), and the pet's own foot and feet. */
async function measure(page: Page) {
  const around = await page.evaluate(() => {
    const b = document
      .querySelector(".lobby-pet-shadow")!
      .getBoundingClientRect();
    // Room past its box: what is drawn may reach past it, or fall short.
    const pad = b.width * 0.6;
    return {
      x: Math.max(0, b.left - pad),
      y: Math.max(0, b.top - pad),
      width: b.width + 2 * pad,
      height: b.height + 2 * pad,
    };
  });
  const hide = (sel: string, hidden: boolean) =>
    page.evaluate(
      ([sel, hidden]) =>
        document
          .querySelectorAll<HTMLElement>(sel as string)
          .forEach((e) => (e.style.visibility = hidden ? "hidden" : "")),
      [sel, hidden] as const,
    );
  const moving =
    "#lobby-fighter .lobby-pet, #lobby-fighter-art, #lobby-fighter canvas";
  await hide(moving, true);
  const shot = async () =>
    (await page.screenshot({ clip: around, animations: "disabled" })).toString(
      "base64",
    );
  const on = await shot();
  // Unseen, not hidden: hidden, it would give up its layer, and what is
  // drawn over that layer (the name plate) smooths its edges a hair apart.
  const clear = (opacity: string) =>
    page.evaluate((opacity) => {
      document.querySelector<HTMLElement>(".lobby-pet-shadow")!.style.opacity =
        opacity;
    }, opacity);
  await clear("0");
  const off = await shot();
  await clear("");
  await hide(moving, false);
  const drawn: Drawn | null = await page.evaluate(
    async ([on, off, around]) => {
      const load = async (b64: string) => {
        const img = await createImageBitmap(
          await (await fetch(`data:image/png;base64,${b64}`)).blob(),
        );
        const c = new OffscreenCanvas(img.width, img.height);
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0);
        return g.getImageData(0, 0, img.width, img.height);
      };
      const a = await load(on as string),
        b = await load(off as string);
      const box = around as { x: number; y: number; width: number };
      const k = a.width / box.width;
      let l = Infinity,
        r = -1,
        t = Infinity,
        bot = -1;
      for (let y = 0; y < a.height; y++)
        for (let x = 0; x < a.width; x++) {
          const i = (y * a.width + x) * 4;
          const d =
            Math.abs(a.data[i] - b.data[i]) +
            Math.abs(a.data[i + 1] - b.data[i + 1]) +
            Math.abs(a.data[i + 2] - b.data[i + 2]);
          if (d < 12) continue;
          l = Math.min(l, x);
          r = Math.max(r, x + 1);
          t = Math.min(t, y);
          bot = Math.max(bot, y + 1);
        }
      return r < 0
        ? null
        : {
            l: box.x + l / k,
            r: box.x + r / k,
            t: (around as { y: number }).y + t / k,
            b: (around as { y: number }).y + bot / k,
          };
    },
    [on, off, around] as const,
  );
  // The pet's own pixels (alpha over 140: never the soft glow): its feet,
  // and its foot, as wide as it draws in the 8 units over them.
  const pet = await page.evaluate((frame) => {
    const c = document.querySelector<HTMLCanvasElement>(
      "#lobby-fighter > .lobby-pet",
    )!;
    const copy = document.createElement("canvas");
    copy.width = c.width;
    copy.height = c.height;
    const g = copy.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(c, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const r = c.getBoundingClientRect(),
      k = r.width / c.width,
      unitPx = c.width / frame;
    let low = -1,
      l = Infinity,
      rr = -1;
    for (let y = c.height - 1; y >= 0; y--) {
      if (low >= 0 && y < low - 8 * unitPx) break;
      for (let x = 0; x < c.width; x++)
        if (d[(y * c.width + x) * 4 + 3] > 140) {
          if (low < 0) low = y;
          l = Math.min(l, x);
          rr = Math.max(rr, x + 1);
        }
    }
    return {
      feet: r.top + (low + 1) * k,
      l: r.left + l * k,
      r: r.left + rr * k,
      unit: r.width / frame,
      shade: Number(
        (
          document.querySelector(".lobby-pet-shadow") as HTMLElement
        ).style.getPropertyValue("--pet-shade") || 1,
      ),
    };
  }, PET_FX_FRAME.size);
  return { drawn, pet };
}

for (const skin of [
  "pet-shellkin-classic",
  "pet-sproutling-classic",
  "pet-quillpup-classic",
])
  test(`the Lobby pet's shadow is the size every place draws (${skin})`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
      // A phone's pixels: at 1 a pixel is over an art unit, too coarse to
      // measure a 9-unit shadow by.
      deviceScaleFactor: 3,
    });
    try {
      const page = await context.newPage();
      await askReducedMotion(page, true).catch(() => {});
      await shopServer(page, taking(skin));
      const errors = await openLobby(page);
      await askReducedMotion(page, true);
      await expect(page.locator(".lobby-pet")).toHaveAttribute(
        "data-pet",
        skin,
      );
      await expect(page.locator(".lobby-pet")).toHaveClass(/is-ready/, {
        timeout: 20_000,
      });
      await settle(page);
      await page.waitForTimeout(400);
      await snap(page, info, `lobby-pet-shadow-${skin}`);
      const { drawn, pet } = await measure(page);
      expect(drawn, "a shadow is drawn").not.toBeNull();
      const shape = petShadowShape(PET_SKIN_BY_ID[skin], "front");
      const u = pet.unit;
      const wide = (drawn!.r - drawn!.l) / u,
        deep = (drawn!.b - drawn!.t) / u;
      // The size every place draws, smaller as it rises (a flier's hover).
      expect(wide, "as wide as every place draws it").toBeCloseTo(
        shape.rx * 2 * pet.shade,
        -0.5,
      );
      expect(deep, "as deep").toBeCloseTo(shape.ry * 2 * pet.shade, -0.5);
      // Centred under it.
      expect(
        Math.abs((drawn!.l + drawn!.r) / 2 - (pet.l + pet.r) / 2) / u,
        "centred under its foot",
      ).toBeLessThan(2);
      if (skin.includes("shellkin")) {
        // Its shell's on the floor: past the shell on both sides, and its
        // front edge in front of its feet (B4).
        expect(drawn!.l, "past its shell on the left").toBeLessThan(
          pet.l - 4 * u,
        );
        expect(drawn!.r, "past its shell on the right").toBeGreaterThan(
          pet.r + 4 * u,
        );
        expect(
          (drawn!.b - pet.feet) / u,
          "its front edge past its feet",
        ).toBeGreaterThan(3);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
