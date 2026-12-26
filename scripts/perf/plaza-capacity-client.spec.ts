/**
 * Browser cost of one Plaza at N visitors, all round the fountain in view
 * (the worst case), walking. Frame intervals and script time over a window,
 * unthrottled and at 4x CPU throttle.
 *
 *   PW_CHROMIUM=... npx playwright test --config scripts/perf/plaza-capacity-playwright.config.ts --trace off
 *   COUNTS=40,60 THROTTLES=1,4 SECONDS=8 ...        (all optional)
 *   OUT=path.json                                   where the numbers go
 *
 * The page's Plaza is drawn on the CPU renderer here (SwiftShader), so read
 * the numbers against the 40-visitor row, not as a phone's absolute fps.
 */
import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { openPlaza, settle } from "../../tests/visual/helpers";

const counts = (process.env.COUNTS ?? "40,60,80").split(",").map(Number);
const throttles = (process.env.THROTTLES ?? "1,4").split(",").map(Number);
const seconds = Number(process.env.SECONDS ?? 8);
const CHARS = [
  "voltkit",
  "tidefin",
  "cindrake",
  "astrabun",
  "auralynx",
  "coilemur",
  "shadopus",
  "pyranda",
];

test("plaza crowd cost", async ({ page }) => {
  test.setTimeout(900_000);
  await page.setViewportSize({
    width: Number(process.env.W ?? 844),
    height: Number(process.env.H ?? 390),
  });
  await openPlaza(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  const rows: unknown[] = [];

  for (const n of counts) {
    // Top up to n visitors (including the player) round the fountain.
    await page.evaluate(
      ([n, chars]) => {
        const w = window as any,
          world = w.__plazaWorld;
        w.__plazaPosition(1350, 850);
        const me = world.bodyOf("local");
        const have: string[] = w.__crowd ?? (w.__crowd = []);
        for (let i = have.length; i < n - 1; i++) {
          const key = `c${i}`;
          world.join(key, `acct-${key}`, {
            name: `Visitor ${i}`,
            title: null,
            titleColor: null,
            level: 12,
            character: chars[i % chars.length],
            skin: null,
          });
          // Past today's capacity the world opens Plaza 2: keep everyone in 1.
          world.visitors.get(key).plaza = 1;
          have.push(key);
        }
        have.forEach((key, i) => {
          const a = (i / have.length) * Math.PI * 2;
          Object.assign(world.bodyOf(key), {
            x: me.x + Math.cos(a) * 170,
            y: me.y + Math.sin(a) * 110,
          });
        });
        for (const k of have)
          w.__sock.fire("plaza-profiles", [world.profileOf(k)]);
        clearInterval(w.__wander);
        w.__wander = setInterval(() => {
          for (const k of have) {
            const a = Math.random() * 6.283;
            world.input(k, Math.cos(a), Math.sin(a));
          }
        }, 1500);
      },
      [n, CHARS] as const,
    );
    for (const throttle of throttles) {
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttle });
      await settle(page);
      await page.waitForTimeout(1500);
      const m0 = await cdp.send("Performance.getMetrics");
      const frames = await page.evaluate(
        (ms) =>
          new Promise<number[]>((done) => {
            const out: number[] = [];
            let last = performance.now();
            const t0 = last;
            const tick = (t: number) => {
              out.push(t - last);
              last = t;
              if (t - t0 < ms) requestAnimationFrame(tick);
              else done(out);
            };
            requestAnimationFrame(tick);
          }),
        seconds * 1000,
      );
      const m1 = await cdp.send("Performance.getMetrics");
      const get = (m: typeof m0, name: string) =>
        m.metrics.find((x) => x.name === name)?.value ?? 0;
      const d = (name: string) => get(m1, name) - get(m0, name);
      const s = [...frames].sort((a, b) => a - b);
      const mean = frames.reduce((a, b) => a + b, 0) / frames.length;
      const inView = await page.evaluate(() =>
        (window as any).__plazaWorld.population(1),
      );
      rows.push({
        visitors: n,
        throttle,
        population: inView,
        frames: frames.length,
        frameMsMean: +mean.toFixed(2),
        frameMsP50: +s[Math.floor(s.length * 0.5)].toFixed(2),
        frameMsP95: +s[Math.floor(s.length * 0.95)].toFixed(2),
        fps: +(1000 / mean).toFixed(1),
        // CPU seconds per wall second (throttle already multiplies script time)
        scriptMsPerFrame: +(
          (d("ScriptDuration") * 1000) /
          frames.length
        ).toFixed(2),
        taskMsPerFrame: +((d("TaskDuration") * 1000) / frames.length).toFixed(
          2,
        ),
      });
      console.log(JSON.stringify(rows.at(-1)));
      if (process.env.SHOTS)
        await page.screenshot({
          path: `${process.env.SHOTS}/plaza-${n}-x${throttle}.png`,
        });
    }
  }
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  if (process.env.OUT)
    writeFileSync(process.env.OUT, JSON.stringify({ seconds, rows }, null, 2));
});
