/** The words on a page measured against what is painted behind them. */
import type { Page } from "@playwright/test";

type Word = {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fg: [number, number, number, number];
  need: number;
  /** In a 2 px ink outline: measured against the ink (above). */
  outlined: boolean;
};

/** The words on screen, with their colour and the contrast they need. */
const words = (page: Page) =>
  page.evaluate(() => {
    const out: Word[] = [];
    const paint = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    })!;
    paint.canvas.width = paint.canvas.height = 1;
    const toRgba = (c: string) => {
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = c;
      paint.fillRect(0, 0, 1, 1);
      const d = paint.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3] / 255];
    };
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    const seen = new Set<Element>();
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      const el = t.parentElement;
      const text = t.textContent?.trim();
      if (!el || seen.has(el) || !text) continue;
      seen.add(el);
      if (el.closest("svg, [aria-hidden='true']")) continue;
      if (el.closest("button:disabled, [aria-disabled='true']")) continue;
      // The text's own box, not its element's (padding, icons).
      const range = document.createRange();
      range.selectNodeContents(t);
      const r = range.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (
        r.left < 0 ||
        r.top < 0 ||
        r.right > innerWidth ||
        r.bottom > innerHeight
      )
        continue;
      const cs = getComputedStyle(el);
      if (cs.visibility !== "visible") continue;
      let op = 1;
      for (let n: Element | null = el; n; n = n.parentElement)
        op *= Number(getComputedStyle(n).opacity);
      if (op < 0.05) continue;
      // Under something else (a sheet over the Lobby): not seen.
      const hit = document.elementFromPoint(
        r.x + r.width / 2,
        r.y + r.height / 2,
      );
      if (!hit || !(el.contains(hit) || hit.contains(el))) continue;
      // Any colour syntax (since --el-text, accents compute as oklch()):
      // paint one pixel with it and read the pixel back.
      const p = toRgba(cs.color);
      const inkShadows = (
        cs.filter.match(/drop-shadow\((rgba?\([^)]*\)|#[0-9a-f]+)/gi) ?? []
      ).filter((d) => {
        const c = toRgba(d.slice("drop-shadow(".length));
        return c[3] === 1 && c[0] < 24 && c[1] < 24 && c[2] < 24;
      }).length;
      const size = parseFloat(cs.fontSize);
      const bold =
        Number(cs.fontWeight) >= 700 || cs.fontFamily.includes("Anton");
      const large = size >= 24 || (bold && size >= 18.66);
      const id = el.id ? `#${el.id}` : "";
      const cls =
        typeof el.className === "string"
          ? el.className
              .split(" ")
              .filter(Boolean)
              .slice(0, 2)
              .map((c) => `.${c}`)
              .join("")
          : "";
      out.push({
        name: `${el.tagName.toLowerCase()}${id}${cls} "${text.slice(0, 24)}"`,
        x: r.x,
        y: r.y,
        w: r.width,
        h: r.height,
        fg: [p[0], p[1], p[2], (p[3] ?? 1) * op],
        need: large ? 3 : 4.5,
        outlined: inkShadows >= 8,
      });
    }
    return out;
  });

/**
 * Wait for every animation and transition that ends to have ended: words
 * fade and slide in, and a slow runner (CI) measured them half-way, at a
 * third of their colour.
 */
export const animationsDone = (page: Page) =>
  page.waitForFunction(
    () =>
      document
        .getAnimations()
        .every(
          (a) =>
            a.playState !== "running" ||
            a.effect?.getComputedTiming().endTime === Infinity,
        ),
    null,
    { timeout: 20_000, polling: 100 },
  );

/**
 * Words whose contrast is under what they need, with the measure. A word's
 * backdrop is its middle pixel by brightness; on a patterned field pass more
 * `shades` (0.15 and 0.85: its darker and its lighter part), and the worst
 * one counts.
 */
export async function measureContrast(
  page: Page,
  where: string,
  shades: number[] = [0.5],
) {
  await animationsDone(page);
  const list = await words(page);
  const hide = await page.addStyleTag({
    content:
      "*, *::before, *::after { color: transparent !important; text-shadow: none !important; -webkit-text-stroke: 0 !important; caret-color: transparent !important; transition: none !important; }",
  });
  const png = (await page.screenshot({ animations: "disabled" })).toString(
    "base64",
  );
  await hide.evaluate((s) => (s as Element).remove());
  return page.evaluate(
    async ({ png, list, where, shades }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0);
      const scale = img.width / innerWidth;
      const lum = (c: number[]) => {
        const f = (v: number) => {
          v /= 255;
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
      };
      const out: string[] = [];
      for (const w of list) {
        const data = ctx.getImageData(
          Math.floor(w.x * scale),
          Math.floor(w.y * scale),
          Math.max(1, Math.floor(w.w * scale)),
          Math.max(1, Math.floor(w.h * scale)),
        ).data;
        // The backdrop: the pixels by brightness, and the shades asked for.
        const px: number[][] = [];
        for (let i = 0; i < data.length; i += 4)
          px.push([data[i], data[i + 1], data[i + 2]]);
        px.sort((a, b) => lum(a) - lum(b));
        let worst: { ratio: number; fg: number[]; bg: number[] } | undefined;
        for (const shade of w.outlined ? [0] : shades) {
          const bg = w.outlined
            ? [13, 13, 15]
            : px[Math.min(px.length - 1, Math.floor(px.length * shade))];
          const a = w.fg[3];
          const fg = [0, 1, 2].map((i) => w.fg[i] * a + bg[i] * (1 - a));
          const l1 = lum(fg);
          const l2 = lum(bg);
          const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          if (!worst || ratio < worst.ratio) worst = { ratio, fg, bg };
        }
        if (worst && worst.ratio < w.need)
          out.push(
            `${where} ${w.name} ${worst.ratio.toFixed(2)} < ${w.need} (fg rgb(${worst.fg.map((v) => v | 0)}), bg rgb(${worst.bg}))`,
          );
      }
      return out;
    },
    { png, list, where, shades },
  );
}
