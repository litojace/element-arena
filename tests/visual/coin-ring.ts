import type { Locator, Page } from "@playwright/test";

/**
 * Every coin and Void Shard in the page, shown or not, that something draws a
 * second edge round: a drop-shadow on it or on anything it sits in. Both draw
 * their own even rim (menu-icons.ts, COIN_ART; shop-stage.css, .ui-shard).
 */
export const doubleEdged = (page: Page) =>
  page.evaluate(() => {
    const coins = [
        ...document.querySelectorAll('svg > circle[r="10.5"][fill="#ffd65b"]'),
      ].map((disc) => disc.parentElement!),
      rimmed = [...coins, ...document.querySelectorAll(".ui-shard")],
      said = (el: Element) => {
        const cls = el.getAttribute("class");
        return el.id ? `#${el.id}` : cls ? `.${cls.split(" ")[0]}` : el.tagName;
      },
      found = new Set<string>();
    for (const own of rimmed)
      for (let el: Element | null = own; el; el = el.parentElement)
        if (getComputedStyle(el).filter.includes("drop-shadow"))
          found.add(
            `${coins.includes(own as HTMLElement) ? "coin" : "shard"} in ${said(own.parentElement!)}: shadow on ${said(el)}`,
          );
    return { rimmed: rimmed.length, found: [...found] };
  });

/**
 * How wide the dark rim round a coin is in 24 directions, in device pixels.
 * The coin is lifted out of its scene onto a pale ground first.
 */
export async function rimWidths(page: Page, coin: Locator) {
  await coin.evaluate((el) => {
    // What it stands in stays, and what that draws round it; the rest goes.
    const kept = new Set<Element>();
    for (let up: Element | null = el; up; up = up.parentElement) kept.add(up);
    for (const up of kept) {
      (up as HTMLElement).style.setProperty("background", "#fff", "important");
      for (const other of up.children)
        if (!kept.has(other) && up !== el)
          (other as HTMLElement).style.setProperty(
            "display",
            "none",
            "important",
          );
    }
  });
  const box = (await coin.boundingBox())!,
    room = 6;
  const png = await page.screenshot({
    clip: {
      x: box.x - room,
      y: box.y - room,
      width: box.width + 2 * room,
      height: box.height + 2 * room,
    },
  });
  return page.evaluate(
    async ([png, r]) => {
      const picture = await createImageBitmap(
          await (await fetch(`data:image/png;base64,${png}`)).blob(),
        ),
        g = new OffscreenCanvas(picture.width, picture.height).getContext(
          "2d",
        )!;
      g.drawImage(picture, 0, 0);
      const { data, width, height } = g.getImageData(
          0,
          0,
          picture.width,
          picture.height,
        ),
        at = (x: number, y: number) => {
          const i = 4 * (y * width + x);
          return (
            0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!
          );
        },
        /** Between pixels too, so a width isn't rounded to whole ones. */
        lum = (px: number, py: number) => {
          const x = Math.floor(px - 0.5),
            y = Math.floor(py - 0.5),
            fx = px - 0.5 - x,
            fy = py - 0.5 - y;
          return (
            (at(x, y) * (1 - fx) + at(x + 1, y) * fx) * (1 - fy) +
            (at(x, y + 1) * (1 - fx) + at(x + 1, y + 1) * fx) * fy
          );
        },
        radius = r * width,
        widths: number[] = [];
      for (let a = 0; a < 24; a++) {
        const dx = Math.cos((a * Math.PI) / 12),
          dy = Math.sin((a * Math.PI) / 12);
        let dark = 0;
        // From the gold band just inside the rim to the picture's edge.
        for (let d = radius * 0.8; d < width / 2 - 1; d += 0.1)
          if (lum(width / 2 + dx * d, height / 2 + dy * d) < 150) dark += 0.1;
        widths.push(dark);
      }
      return widths;
    },
    [png.toString("base64"), box.width / 2 / (box.width + 2 * room)] as const,
  );
}
