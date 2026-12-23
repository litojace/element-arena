/**
 * Two page checks chapter 2's survey runs beside `pageProblems`, once a page
 * has come to rest. Both read the current page's last panel from the DOM and
 * work the rest out from its data; each returns one line for each fault.
 */
import type { Page } from "@playwright/test";
import {
  actorFrame,
  cameraOf,
  motionEnds,
} from "../../apps/client/src/story/comic/comic-timing";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";

/** Heads a bubble hides while it is up, over the page's whole time. */
export async function hiddenOnTheWay(page: Page, panel: ComicPanel) {
  const dom = await page
    .locator(".story-comic .sc-page.is-current .sc-panel")
    .last()
    .evaluate((p) => {
      const f = p.getBoundingClientRect();
      const box = (e: Element) => {
        const r = e.getBoundingClientRect();
        return {
          l: r.left - f.left,
          t: r.top - f.top,
          w: r.width,
          h: r.height,
        };
      };
      return {
        w: f.width,
        h: f.height,
        words: [...p.querySelectorAll(".sc-bubble")].map(box),
        figs: [...p.querySelectorAll<HTMLCanvasElement>("canvas.sc-actor")].map(
          (c) => {
            const g = c
              .getContext("2d")!
              .getImageData(0, 0, c.width, c.height).data;
            let l = c.width,
              r = 0,
              t = c.height,
              b = 0;
            for (let y = 0; y < c.height; y++)
              for (let x = 0; x < c.width; x++)
                if (g[(y * c.width + x) * 4 + 3] > 90) {
                  l = Math.min(l, x);
                  r = Math.max(r, x);
                  t = Math.min(t, y);
                  b = Math.max(b, y);
                }
            return {
              actor: Number(c.dataset.actor),
              who: c.dataset.who,
              box: box(c),
              solid: [l / c.width, r / c.width, t / c.height, b / c.height],
              face: c.dataset.face
                ? JSON.parse(c.dataset.face)
                : { left: 0.15, right: 0.85, top: 0.1, bottom: 0.65 },
            };
          },
        ),
      };
    });
  const cam = cameraOf(panel),
    out: string[] = [];
  const shotAt = (ms: number) => {
    const q = Math.min(1, ms / cam.ms),
      k = q * q * (3 - 2 * q);
    const m = (a: number, b: number) => a + (b - a) * k;
    return {
      x: m(cam.from.x, cam.to.x),
      y: m(cam.from.y, cam.to.y),
      zoom: m(cam.from.zoom, cam.to.zoom),
    };
  };
  const end = motionEnds(panel),
    z = cam.to;
  for (const f of dom.figs) {
    const a = panel.actors[f.actor];
    if (!a || a.silhouette || !f.who) continue;
    const [sl, sr, st, sb] = f.solid,
      W = f.box.w * (sr - sl),
      H = f.box.h * (sb - st);
    const L = f.box.l + f.box.w * sl + W * f.face.left,
      T = f.box.t + f.box.h * st + H * f.face.top;
    const w = W * (f.face.right - f.face.left),
      h = H * (f.face.bottom - f.face.top);
    (panel.bubbles ?? []).forEach((b, i) => {
      const words = dom.words[i];
      if (!words) return;
      let ms = 0,
        worst = 0,
        when = 0;
      for (
        let t = (b.at ?? 0) + 300;
        t <= Math.min(end, b.until ?? end);
        t += 100
      ) {
        const fr = actorFrame(a, t, t - 1, () => true);
        if (fr.alpha < 0.3) continue;
        const s = shotAt(t),
          back = (v: number, size: number, p: number) =>
            (v - size / 2 - (p / 100) * size) / z.zoom;
        const x =
          dom.w / 2 +
          (back(L, dom.w, z.x) + fr.dx * dom.w) * s.zoom +
          (s.x / 100) * dom.w;
        const y =
          dom.h / 2 +
          (back(T, dom.h, z.y) + (fr.dy * a.spot.height * dom.h) / 100) *
            s.zoom +
          (s.y / 100) * dom.h;
        const k = s.zoom / z.zoom,
          R = 7;
        const ox =
            Math.min(x + w * k, words.l + words.w + R) -
            Math.max(x, words.l - R),
          oy =
            Math.min(y + h * k, words.t + words.h + R) -
            Math.max(y, words.t - R);
        const share = ox > 0 && oy > 0 ? (ox * oy) / (w * h * k * k) : 0;
        if (share > 0.2) {
          ms += 100;
          if (share > worst) {
            worst = share;
            when = t;
          }
        }
      }
      if (ms >= 300)
        out.push(
          `HIDDEN ${f.who}#${f.actor} by ${b.line} ${ms} ms, worst ${Math.round(worst * 100)}% at ${when}`,
        );
    });
  }
  return out;
}
/** Two bubbles up together, the later one left of the first and not a whole row below it. */
export async function readsBack(page: Page, panel: ComicPanel) {
  const b = await page
    .locator(".story-comic .sc-page.is-current .sc-panel")
    .last()
    .evaluate((p) =>
      [...p.querySelectorAll(".sc-bubble")].map((e) => {
        const r = e.getBoundingClientRect();
        return {
          x: r.left + r.width / 2,
          t: r.top,
          b: r.bottom,
          w: r.width,
        };
      }),
    );
  const out: string[] = [];
  for (let i = 0; i < b.length; i++)
    for (let j = i + 1; j < b.length; j++) {
      if ((panel.bubbles![i].until ?? Infinity) <= (panel.bubbles![j].at ?? 0))
        continue;
      const left = b[i].x - b[j].x;
      // Clearly beside it: any shared row is enough to be read first.
      const beside = left > 0.35 * (b[i].w + b[j].w) && b[j].t < b[i].b - 4;
      // Mostly over one another: a good part of the first's height.
      const barelyLower =
        left > 24 && b[j].t < b[i].t + 0.7 * (b[i].b - b[i].t);
      if (beside || barelyLower)
        out.push(
          `READS BACK ${panel.bubbles![j].line} ${Math.round(b[i].x - b[j].x)} px left of ${panel.bubbles![i].line}, only ${Math.round(b[j].t - b[i].t)} px lower`,
        );
    }
  return out;
}
