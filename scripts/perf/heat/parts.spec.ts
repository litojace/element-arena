/**
 * Where a screen's work goes: the same page, one thing left out at a time
 * (README.md here). SCREEN=plaza PARTS=as-is,flat npx playwright test …
 */
import { appendFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openLobby, skipTour } from "../../../tests/visual/helpers";
import { SCREENS, openPhone } from "./screens";
import { WorkMeter, countSends, installCounters } from "./work-meter";

const NAME = process.env.SCREEN ?? "plaza";
const MS = Number(process.env.MS ?? 3000);

/** Each switch in the page (window.__part), read by the hooks below. */
const PLAZA_PARTS = [
  "as-is",
  // The ground alone drawn bilinearly.
  "ground-low",
  // Only the pictures drawn larger (or smaller) than they are.
  "enlarged-low",
  "shrunk-low",
  // The same pictures from sources the CPU holds (their smaller versions are
  // made once and kept), all of them or only the big ones.
  "held-by-cpu",
  "held-by-cpu-big",
  // Canvas pictures resampled bilinearly, not "high".
  "smooth-low",
  "smooth-medium",
  // Without the frame's full-screen fills (vignette, night, golden hour).
  "no-full-fills",
  // Without any picture as big as the view (the ground).
  "no-ground",
  "no-images",
  "no-paths",
  "no-text",
  "nothing",
];
/** Pieces of the Lobby, hidden by CSS. */
const LOBBY_PARTS: Record<string, string> = {
  "as-is": "",
  "no-den": ".den-art{display:none!important}",
  "no-den-motion": ".den-plane *{animation:none!important}",
  "no-den-plane": ".den-plane{display:none!important}",
  "no-fighter": "#lobby-fighter-art{display:none!important}",
  "no-pet": ".lobby-pet{display:none!important}",
  "no-hud":
    ".lobby-rail,.lobby-top,#lobby-play,#lobby-journey{display:none!important}",
};
const onCanvas = NAME.startsWith("plaza");
const parts = (
  process.env.PARTS ??
  (onCanvas ? PLAZA_PARTS : Object.keys(LOBBY_PARTS)).join(",")
).split(",");

test(`parts of ${NAME}`, async ({ browser }) => {
  const { context, page } = await openPhone(browser, SCREENS[NAME]!);
  await installCounters(page, NAME.startsWith("plaza"));
  await page.addInitScript(() => {
    const w = window as any,
      p = CanvasRenderingContext2D.prototype as any,
      is = (part: string) => w.__part === part || w.__part === "nothing",
      live = (c: CanvasRenderingContext2D) => c.canvas.id === "pz-cv";
    const quality = Object.getOwnPropertyDescriptor(
      p,
      "imageSmoothingQuality",
    )!;
    Object.defineProperty(p, "imageSmoothingQuality", {
      ...quality,
      set(v) {
        const forced = String(w.__part ?? "").match(/^smooth-(\w+)$/)?.[1];
        quality.set!.call(this, live(this) && forced ? forced : v);
      },
    });
    const wrap = (name: string, skip: (c: any, a: any[]) => boolean) => {
      const real = p[name];
      p[name] = function (...a: any[]) {
        if (live(this) && skip(this, a)) return;
        return real.apply(this, a);
      };
    };
    const image = p.drawImage;
    const copies = new WeakMap<object, HTMLCanvasElement>();
    const heldByCpu = (source: any, atLeast: number) => {
      if (source.width * source.height < atLeast || source.width > 3000)
        return source;
      let copy = copies.get(source);
      if (!copy) {
        copy = document.createElement("canvas");
        copy.width = source.width;
        copy.height = source.height;
        image.call(
          copy.getContext("2d", { willReadFrequently: true }),
          source,
          0,
          0,
        );
        copies.set(source, copy);
      }
      return copy;
    };
    p.drawImage = function (...a: any[]) {
      if (!live(this)) return image.apply(this, a);
      if (String(w.__part).startsWith("held-by-cpu"))
        a[0] = heldByCpu(a[0], w.__part === "held-by-cpu-big" ? 90_000 : 0);
      const ground = a.length === 9 && a[7] > 300,
        m = this.getTransform(),
        wide = a.length === 9 ? a[7] : a.length === 5 ? a[3] : a[0].width,
        from = a.length === 9 ? a[3] : a[0].width,
        scale = (Math.hypot(m.a, m.b) * wide) / from;
      const bilinear =
        (w.__part === "ground-low" && ground) ||
        (w.__part === "enlarged-low" && scale > 1.001) ||
        (w.__part === "shrunk-low" && scale <= 1.001);
      if (!bilinear) return image.apply(this, a);
      const was = this.imageSmoothingQuality;
      quality.set!.call(this, "low");
      image.apply(this, a);
      quality.set!.call(this, was);
    };
    wrap(
      "fillRect",
      (c, a) => a[2] >= c.canvas.width / 3 && is("no-full-fills"),
    );
    wrap(
      "drawImage",
      (_c, a) =>
        is("no-images") || (a.length === 9 && a[7] > 300 && is("no-ground")),
    );
    for (const name of ["fill", "stroke"]) wrap(name, () => is("no-paths"));
    for (const name of ["fillText", "strokeText"])
      wrap(name, () => is("no-text"));
  });
  await skipTour(page);
  await openLobby(page);
  await countSends(page);
  await SCREENS[NAME]!.go?.(page);
  await page.waitForTimeout(5000);
  const meter = await WorkMeter.on(browser, page);
  for (const part of parts) {
    await page.evaluate(
      ([part, css]) => {
        (window as any).__part = part;
        let sheet = document.getElementById("heat-part");
        if (!sheet) {
          sheet = document.createElement("style");
          sheet.id = "heat-part";
          document.head.append(sheet);
        }
        sheet.textContent = css;
      },
      [part, LOBBY_PARTS[part] ?? ""] as const,
    );
    await page.waitForTimeout(1200);
    const work = await meter.measure(MS, 1200);
    const line = JSON.stringify({ name: NAME, label: part, ...work });
    console.log(`\nHEAT ${line}`);
    if (process.env.OUT) appendFileSync(process.env.OUT, line + "\n");
  }
  await context.close();
});
