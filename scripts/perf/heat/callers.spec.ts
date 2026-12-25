/**
 * Who draws on the Plaza's canvas in one frame, and what each caller costs
 * (README.md here): the calls by the function that made them, then the GPU's
 * time with one caller left out at a time.
 */
import { appendFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openLobby, skipTour } from "../../../tests/visual/helpers";
import { SCREENS, openPhone } from "./screens";
import { WorkMeter, countSends, installCounters } from "./work-meter";

const NAME = process.env.SCREEN ?? "plaza";
/** Functions left out, one at a time, as the stack names them ("as-is": none). */
const WITHOUT = (process.env.WITHOUT ?? "as-is").split(",").filter(Boolean);

test(`callers on ${NAME}`, async ({ browser }) => {
  const { context, page } = await openPhone(browser, SCREENS[NAME]!);
  await installCounters(page, NAME.startsWith("plaza"));
  await page.addInitScript(() => {
    const w = window as any,
      p = CanvasRenderingContext2D.prototype as any;
    w.__calls = undefined;
    // The box, in canvas pixels, of the path being built.
    let box = [Infinity, Infinity, -Infinity, -Infinity];
    const reach = (c: any, x: number, y: number, r = 0) => {
      const m = c.getTransform(),
        px = m.a * x + m.c * y + m.e,
        py = m.b * x + m.d * y + m.f,
        pr = r * Math.hypot(m.a, m.b);
      box = [
        Math.min(box[0], px - pr),
        Math.min(box[1], py - pr),
        Math.max(box[2], px + pr),
        Math.max(box[3], py + pr),
      ];
    };
    /** How to read each path call's reach: its points, or a centre and radius. */
    const points: Record<string, (c: any, a: number[]) => void> = {
      moveTo: (c, a) => reach(c, a[0], a[1]),
      lineTo: (c, a) => reach(c, a[0], a[1]),
      quadraticCurveTo: (c, a) => (reach(c, a[0], a[1]), reach(c, a[2], a[3])),
      bezierCurveTo: (c, a) => (reach(c, a[0], a[1]), reach(c, a[4], a[5])),
      arc: (c, a) => reach(c, a[0], a[1], a[2]),
      ellipse: (c, a) => reach(c, a[0], a[1], Math.max(a[2], a[3])),
      rect: (c, a) => (
        reach(c, a[0], a[1]),
        reach(c, a[0] + a[2], a[1] + a[3])
      ),
      roundRect: (c, a) => (
        reach(c, a[0], a[1]),
        reach(c, a[0] + a[2], a[1] + a[3])
      ),
    };
    for (const [name, read] of Object.entries(points)) {
      const real = p[name];
      p[name] = function (...a: any[]) {
        if (w.__calls && this.canvas.id === "pz-cv") read(this, a);
        return real.apply(this, a);
      };
    }
    const begin = p.beginPath;
    p.beginPath = function () {
      if (this.canvas.id === "pz-cv")
        box = [Infinity, Infinity, -Infinity, -Infinity];
      return begin.call(this);
    };
    const offScreen = (c: any) =>
      box[2] < 0 ||
      box[3] < 0 ||
      box[0] > c.canvas.width ||
      box[1] > c.canvas.height;
    for (const name of [
      "drawImage",
      "fill",
      "stroke",
      "fillRect",
      "fillText",
      "strokeText",
    ]) {
      const real = p[name];
      p[name] = function (...a: any[]) {
        if (this.canvas.id !== "pz-cv" || (!w.__calls && !w.__without))
          return real.apply(this, a);
        const stack = (new Error().stack ?? "").split("\n").slice(2);
        if (w.__without && stack.some((l: string) => l.includes(w.__without)))
          return;
        if (w.__calls) {
          const names = stack
            .map(
              (l: string) => l.match(/at (?:Object\.|new )?([\w$.]+) \(/)?.[1],
            )
            .filter(
              (n: any) =>
                n && !/^(draw|step|drawWorld|blit|GFX\.blit)$/.test(n),
            );
          let what = name;
          if (name === "drawImage") {
            const s = a[0],
              m = this.getTransform(),
              wide = a.length === 9 ? a[7] : a.length === 5 ? a[3] : s.width,
              from = a.length === 9 ? a[3] : s.width;
            what = `drawImage ${s.constructor.name} ${s.width}x${s.height} x${((Math.hypot(m.a, m.b) * wide) / from).toFixed(2)}`;
          }
          if (/^(fill|stroke)$/.test(name) && !(a[0] instanceof Path2D))
            what += offScreen(this)
              ? " OFF"
              : ` ${Math.round(box[2] - box[0])}px`.replace(/\d+/, (v) =>
                  +v < 40 ? "<40" : +v < 200 ? "<200" : ">200",
                );
          const key = `${names[0] ?? "drawWorld"} | ${what}`;
          w.__calls[key] = (w.__calls[key] ?? 0) + 1;
        }
        return real.apply(this, a);
      };
    }
  });
  await skipTour(page);
  await openLobby(page);
  await countSends(page);
  await SCREENS[NAME]!.go?.(page);
  await page.waitForTimeout(5000);
  const calls = await page.evaluate(async () => {
    const w = window as any,
      drawn = () => w.__plaza.health().frames.drawn[0] as number,
      from = drawn();
    w.__calls = {};
    await new Promise((r) => setTimeout(r, 2000));
    const frames = drawn() - from,
      calls = w.__calls as Record<string, number>;
    w.__calls = undefined;
    return Object.entries(calls)
      .map(([k, v]) => [k, +(v / frames).toFixed(1)] as const)
      .sort((a, b) => b[1] - a[1]);
  });
  console.log(
    "\nCALLS A FRAME\n" + calls.map(([k, v]) => `${v}\t${k}`).join("\n"),
  );
  const meter = await WorkMeter.on(browser, page);
  for (const name of WITHOUT) {
    const without = name === "as-is" ? "" : name;
    await page.evaluate((n) => ((window as any).__without = n), without);
    await page.waitForTimeout(1000);
    const line = JSON.stringify({
      name: NAME,
      label: without ? `-${without}` : "as-is",
      ...(await meter.measure(2500, 1200)),
    });
    console.log(`\nHEAT ${line}`);
    if (process.env.OUT) appendFileSync(process.env.OUT, line + "\n");
  }
  await context.close();
});
