/**
 * Runs in the page: holds the stick so you run laps of the Dash Track (or
 * stand or wander on the pitch), and marks each frame of the Plaza with
 * where you are, for the trace (work-by-place.ts reads the marks).
 */
import type { Page } from "@playwright/test";

/** The stretches a lap is cut into, clockwise from the start line. */
export const STRETCHES = 24;

/**
 * Tell the Plaza's own frame from the harness's server, which runs in the
 * page too: `plaza:` marks go round the Plaza's callback only. Install before
 * the page loads.
 */
export const markFrames = (page: Page) =>
  page.addInitScript(() => {
    const w = window as any,
      raf = window.requestAnimationFrame.bind(window);
    w.__place = "";
    window.requestAnimationFrame = (cb) => {
      if (!cb || !/plaza-scene/.test(new Error().stack ?? "")) return raf(cb);
      return raf((t) => {
        performance.mark(`frame:${w.__place}`);
        cb(t);
        performance.mark("frame-end");
      });
    };
  });

/** Serve one of the Plaza's files with `from` (once in it) made `to`. */
export async function servedWith(
  page: Page,
  file: string,
  from: string,
  to: string,
) {
  await page.route(`**/plaza/${file}*`, async (route) => {
    const response = await route.fetch(),
      body = await response.text();
    if (body.split(from).length !== 2)
      throw new Error(`${file} must hold "${from}" once to be changed`);
    await route.fulfill({ response, body: body.replace(from, () => to) });
  });
}

/** Put you somewhere, standing still. */
export const standAt = (page: Page, x: number, y: number) =>
  page.evaluate(
    ([x, y]) => {
      const w = window as any;
      w.__plazaPosition(x, y);
      w.__plaza.place({ x, y, vx: 0, vy: 0 });
    },
    [x, y] as const,
  );

/** Run to and fro over the pitch for some seconds. */
export async function wander(page: Page, seconds: number) {
  await page.evaluate(() => {
    const w = window as any,
      press = (type: string, key: string) =>
        dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }));
    w.__place = "pitch";
    let right = true;
    press("keydown", "d");
    w.__turning = setInterval(() => {
      press("keyup", right ? "d" : "a");
      right = !right;
      press("keydown", right ? "d" : "a");
    }, 1000);
  });
  await page.waitForTimeout(seconds * 1000);
  await page.evaluate(() => {
    const w = window as any;
    clearInterval(w.__turning);
    w.__place = "";
  });
}

/** Hold the stick round the lane until `laps` more laps are run. */
export async function runLaps(page: Page, laps: number) {
  await page.evaluate(
    ([laps, stretches]) => {
      const w = window as any,
        T = { cx: 540, cy: 930, rx: 331, ry: 229 },
        P = w.__plaza.P,
        pad = document.getElementById("pz-joy")!,
        r = pad.getBoundingClientRect(),
        ox = r.left + r.width / 2,
        oy = r.top + r.height / 2;
      const say = (type: string, x: number, y: number) =>
        pad.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            pointerId: 77,
            pointerType: "touch",
            clientX: x,
            clientY: y,
          }),
        );
      const angle = () => Math.atan2((P.y - T.cy) / T.ry, (P.x - T.cx) / T.rx),
        turn = Math.PI * 2;
      say("pointerdown", ox, oy);
      let last = angle(),
        gone = 0;
      w.__lapsDone = 0;
      const steer = () => {
        const a = angle();
        let d = a - last;
        if (d > Math.PI) d -= turn;
        if (d < -Math.PI) d += turn;
        gone += d;
        last = a;
        w.__lapsDone = gone / turn;
        const at = (a + Math.PI / 2 + turn) % turn;
        w.__place = `${Math.floor(gone / turn) + 1}/${Math.floor((at / turn) * stretches)}`;
        if (gone / turn >= laps) {
          say("pointerup", ox, oy);
          w.__place = "";
          return;
        }
        const to = a + 0.3,
          dx = T.cx + Math.cos(to) * T.rx - P.x,
          dy = T.cy + Math.sin(to) * T.ry - P.y,
          k = 50 / Math.hypot(dx, dy);
        say("pointermove", ox + dx * k, oy + dy * k);
        requestAnimationFrame(steer);
      };
      steer();
    },
    [laps, STRETCHES] as const,
  );
  await page.waitForFunction(
    (laps) => (window as any).__lapsDone >= laps,
    laps,
    { timeout: 600_000 },
  );
}
