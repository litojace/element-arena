import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The Mythic back rings placed as painted pictures (skins/ring-bake.ts) look
 * the same as drawn live (owner, 15 Dec: the ring lagged, and its design
 * and effects must stay exactly as they are). A real FighterRig in each
 * line's Stage III (Goldmend's halo, the Void Knight's rune seal), seen
 * from the front, both sides and behind, at several turns of the ring, on
 * both of the game's renderers (the Lobby's canvas, a fight's WebGL): each
 * frame drawn live and with the pictures, and the two compared pixel by
 * pixel. Only edge smoothing may differ (a picture is placed between
 * pixels): no pixel may be far off, and few a little.
 *
 * RING_SHOTS=<folder> saves each pair and their difference as a strip.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const SHOTS = process.env.RING_SHOTS;

const SKINS = [
  { skin: "voltkit-goldmend", champion: "voltkit" },
  { skin: "voltkit-stormcrown", champion: "voltkit" },
] as const;
/** Front, the left side, behind, the right side. */
const VIEWS = [Math.PI / 2, Math.PI, -Math.PI / 2, 0];
/** Moments of the ring's turn (ms): its pieces at several angles. */
const TIMES = [1000, 2370, 4180, 6650];
/**
 * What a frame of four views may differ by, a pixel counted by its largest
 * channel difference. The pictures are painted with the same shapes, so
 * only the smoothing of their edges differs (a picture is placed between
 * pixels; WebGL strokes its lines as triangles, with its own smoothing):
 * none far off (over 96), some a little (24 to 96). Measured on 15 Dec, of
 * 239,200 pixels: none far off; a little off at most 954 on the canvas
 * renderer, 1505 on WebGL. The ring half a pixel out of place, or the pictures
 * under the layer that should cover them, are far off in hundreds.
 */
const LIMITS = {
  canvas: { far: 0, near: 1300 },
  webgl: { far: 0, near: 2000 },
};
const W = 920,
  H = 260,
  ZOOM = 2;

/** One frame of every view, live and with pictures, as RGBA bytes. */
type Pair = { live: number[]; baked: number[]; again: number[] };

async function setUp(
  page: Page,
  renderer: "canvas" | "webgl",
  skin: string,
  champion: string,
) {
  await page.evaluate(
    async ({ root, renderer, skin, champion, views, w, h, zoom }) => {
      const win = window as any;
      win.__ring?.destroy(true);
      document.body.innerHTML = "";
      const host = document.createElement("div");
      document.body.append(host);
      const Phaser = (await import("/@id/phaser")).default;
      const { rigAssets } = await import(
        `/@fs${root}/apps/client/src/animation/assets.ts`
      );
      const { loadRigTextures } = await import(
        `/@fs${root}/apps/client/src/animation/rig-textures.ts`
      );
      const { FighterRig } = await import(
        `/@fs${root}/apps/client/src/animation/rig.ts`
      );
      win.__bake = await import(
        `/@fs${root}/apps/client/src/skins/ring-bake.ts`
      );
      const look = { skin, stage: 3 };
      const assets = rigAssets(champion, look, ["down", "left", "right", "up"]);
      win.__now = 1000;
      await new Promise<void>((done) => {
        class Rings extends Phaser.Scene {
          rigs: any[] = [];
          preload() {
            loadRigTextures(this, assets);
          }
          create() {
            this.cameras.main
              .setZoom(zoom)
              .centerOn(w / zoom / 2, h / zoom / 2);
            for (let i = 0; i < views.length; i++)
              this.rigs.push(new FighterRig(this, champion, assets));
            done();
          }
          update() {
            views.forEach((angle: number, i: number) =>
              this.rigs[i].render(
                {
                  hp: 100,
                  speed: 0,
                  angle,
                  dash: false,
                  jump: false,
                  skin: look,
                  look: {},
                  ambient: false,
                },
                (w / zoom) * ((i + 0.5) / views.length),
                h / zoom - 22,
                win.__now,
              ),
            );
          }
        }
        win.__ring = new Phaser.Game({
          type: renderer === "canvas" ? Phaser.CANVAS : Phaser.WEBGL,
          parent: host,
          width: w,
          height: h,
          backgroundColor: "#232a3a",
          scene: Rings,
          banner: false,
          render: { antialias: true, preserveDrawingBuffer: true },
        });
      });
      win.__ring.loop.sleep();
    },
    {
      root: ROOT,
      renderer,
      skin,
      champion,
      views: VIEWS,
      w: W,
      h: H,
      zoom: ZOOM,
    },
  );
}

/** Draws the frame at `now` (pictures on or off) and reads its pixels. */
async function frame(page: Page, now: number, pictures: boolean) {
  return page.evaluate(
    ({ now, pictures, w, h }) => {
      const win = window as any;
      win.__bake.setRingPictures(pictures);
      win.__now = now;
      const game = win.__ring;
      // Twice at one time: the second frame moves nothing (dt 0).
      game.step(now, 16);
      game.step(now, 0);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d")!;
      g.drawImage(game.canvas, 0, 0);
      return Array.from(g.getImageData(0, 0, w, h).data);
    },
    { now, pictures, w: W, h: H },
  );
}

/** How far apart two frames are: the largest channel difference per pixel. */
function compare(a: number[], b: number[]) {
  let far = 0,
    near = 0,
    most = 0;
  const diff = new Uint8ClampedArray(a.length);
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(
      Math.abs(a[i] - b[i]),
      Math.abs(a[i + 1] - b[i + 1]),
      Math.abs(a[i + 2] - b[i + 2]),
    );
    most = Math.max(most, d);
    if (d > 96) far++;
    else if (d > 24) near++;
    diff[i] = diff[i + 1] = diff[i + 2] = Math.min(255, d * 4);
    diff[i + 3] = 255;
  }
  return { far, near, most, diff };
}

async function saveStrip(
  page: Page,
  name: string,
  pair: Pair,
  diff: Uint8ClampedArray,
) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  const png: string = await page.evaluate(
    ({ rows, w, h }) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h * rows.length;
      const g = c.getContext("2d")!;
      rows.forEach((row: number[], i: number) =>
        g.putImageData(
          new ImageData(new Uint8ClampedArray(row), w, h),
          0,
          i * h,
        ),
      );
      return c.toDataURL("image/png").split(",")[1];
    },
    { rows: [pair.live, pair.baked, Array.from(diff)], w: W, h: H },
  );
  writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(png, "base64"));
}

for (const renderer of ["canvas", "webgl"] as const)
  for (const { skin, champion } of SKINS)
    test(`${skin} III ring: pictures match the live drawing (${renderer})`, async ({
      page,
    }) => {
      test.setTimeout(180_000);
      await page.route("**/ring-bake-page", (r) =>
        r.fulfill({ contentType: "text/html", body: "<body></body>" }),
      );
      await page.goto("/ring-bake-page");
      await page.evaluate("window.__name = (f) => f");
      await setUp(page, renderer, skin, champion);
      const found: { now: number; far: number; near: number; most: number }[] =
        [];
      for (const now of TIMES) {
        const live = await frame(page, now, false);
        const baked = await frame(page, now, true);
        const again = await frame(page, now, false);
        // The scene draws the same frame twice the same way, so any
        // difference is the pictures'.
        expect(compare(live, again).most, `${skin} ${now} steady`).toBe(0);
        const c = compare(live, baked);
        await saveStrip(
          page,
          `${skin}-${renderer}-${now}`,
          { live, baked, again },
          c.diff,
        );
        found.push({ now, far: c.far, near: c.near, most: c.most });
      }
      console.log(
        `${skin} ${renderer}\n  ` +
          found
            .map(
              (f) =>
                `${f.now} ms: far ${f.far}, near ${f.near}, most ${f.most}`,
            )
            .join("\n  "),
      );
      for (const f of found) {
        expect(
          f.far,
          `${skin} ${renderer} ${f.now} ms: pixels far off`,
        ).toBeLessThanOrEqual(LIMITS[renderer].far);
        expect(
          f.near,
          `${skin} ${renderer} ${f.now} ms: pixels a little off`,
        ).toBeLessThanOrEqual(LIMITS[renderer].near);
      }
    });
