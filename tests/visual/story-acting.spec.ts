import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

/**
 * An acting arm is its own drawing bent at the elbow (animation/arm-strip.ts).
 * A drawing that reaches past any sleeve is a thing in the paw (a staff, a
 * sword), which must not be bent or cut: that arm stays as it is.
 */
const CLIENT = `/@fs${resolve("apps/client/src")}/`;

test("an arm is bent with its sleeve, never with a staff in its paw", async ({
  page,
}) => {
  await page.goto("/");
  const whole = await page.evaluate(async (client) => {
    const load = (path: string) => import(/* @vite-ignore */ client + path);
    const { ArmStrip } = await load("animation/arm-strip.ts"),
      { armRun } = await load("animation/arm-lines.ts"),
      { placesOf } = await load("animation/arm-bend.ts");
    const { line, out } = armRun("voltkit", "down", "armR", false),
      rest = placesOf(line, line.headings, out),
      paw = rest[rest.length - 1];
    /** An arm `wide` across, with a staff `long` through its paw. */
    const isWhole = (wide: number, long: number) => {
      const image = document.createElement("canvas");
      image.width = image.height = 300;
      const c = image.getContext("2d")!;
      c.lineCap = "butt";
      c.lineWidth = wide;
      c.beginPath();
      for (const { x, y } of rest) c.lineTo(x, y);
      c.stroke();
      c.fillRect(paw.x - long / 2, paw.y - 2, long, 4);
      const art = { image, scale: 1, left: 0, top: 0 };
      return new ArmStrip(art, rest, out).whole as boolean;
    };
    return {
      bare: isWhole(18, 0),
      sleeve: isWhole(56, 0),
      cup: isWhole(18, 24),
      staff: isWhole(18, 90),
    };
  }, CLIENT);
  expect(whole).toEqual({ bare: true, sleeve: true, cup: true, staff: false });
});
