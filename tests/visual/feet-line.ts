/**
 * How far a live rig's feet end from the line it stands on, by photographing
 * its canvas alone (feet-on-shadow.spec.ts, results-ground.spec.ts). Call
 * bodyOnly (body-only.ts) first: a skin's ring on the floor would pass for
 * its feet.
 */
import { expect, type Page } from "@playwright/test";

/** Shown alone on a flat key colour: the rig's canvas and nothing else,
 * so nothing that moves behind it (the den, a glide still running on a
 * slow renderer) can pass for its feet. */
const KEY = [255, 0, 255] as const;
const alone = (
  canvas: string,
) => `html, body { background: rgb(${KEY.join(",")}) !important; }
  body * { visibility: hidden !important; animation: none !important; }
  ${canvas} { visibility: visible !important; }`;

async function lowestRow(page: Page, shot: Buffer) {
  return page.evaluate(
    async ([src, key]) => {
      const im = new Image();
      im.src = src;
      await im.decode();
      const c = document.createElement("canvas");
      c.width = im.naturalWidth;
      c.height = im.naturalHeight;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      for (let row = c.height - 1; row >= 0; row--) {
        let n = 0;
        for (let col = 0; col < c.width; col++) {
          const i = (row * c.width + col) * 4;
          const diff =
            Math.abs(d[i] - key[0]) +
            Math.abs(d[i + 1] - key[1]) +
            Math.abs(d[i + 2] - key[2]);
          // Not the key colour, nor the rig's own floor shadow over it
          // (the Shop's canvas draws one: dark blue at .4, which leaves the
          // key's green at about nothing and its red and blue high).
          const shade = d[i + 1] < 14 && d[i] > 140 && d[i + 2] > 150;
          if (diff > 60 && !shade) n++;
        }
        if (n >= 4) return row;
      }
      return -1;
    },
    [`data:image/png;base64,${shot.toString("base64")}`, [...KEY]] as const,
  );
}

/** The rig's lowest point against the stage's line, in art units (+ is
 * below the line). */
export async function feetOffset(
  page: Page,
  canvas: string,
  line: number,
  unit: number,
  box: { x: number; w: number },
  dump: string,
) {
  // From 40 units above the line to 20 below: the feet, not the head.
  const top = Math.round(line - 40 * unit);
  const vw = page.viewportSize()!.width;
  const x = Math.max(0, Math.round(box.x));
  const clip = {
    x,
    y: top,
    width: Math.min(vw, Math.round(box.x + box.w)) - x,
    height: Math.round(60 * unit),
  };
  const tag = await page.addStyleTag({ content: alone(canvas) });
  const shot = await page.screenshot({
    clip,
    animations: "disabled",
    scale: "css",
  });
  await tag.evaluate((t) => t.remove());
  if (process.env.FEET_DUMP) {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(`${process.env.FEET_DUMP}/${dump}.png`, shot);
  }
  const row = await lowestRow(page, shot);
  expect.soft(row, `${dump}: the rig is drawn`).toBeGreaterThan(0);
  return (top + row + 0.5 - line) / unit;
}
