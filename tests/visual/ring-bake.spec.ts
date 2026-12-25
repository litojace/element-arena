import { expect, test, type Page } from "@playwright/test";
import { showAskedCast } from "./cast";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * A Mythical's still rings placed as painted pictures (skins/ring-bake.ts)
 * look the same as drawn live (owner, 15 Dec: Mythic skins lagged, and
 * their design and effects must stay exactly as they are). A real
 * FighterRig in each line's Stage III (Goldmend's halo bands and gold ring
 * on the ground, the Void Knight's rune circle), seen from the front, both
 * sides and behind, at several turns of the ring, on the stages' renderer
 * (Phaser's canvas) and on the Plaza's canvas: each frame drawn live and
 * with the pictures, and the two compared pixel by pixel. Only edge
 * smoothing may differ (a picture is placed between pixels): no pixel may
 * be far off, and few a little. Each test also checks that the pictures
 * were really placed, so it can't pass by drawing live twice.
 *
 * A fight (WebGL) places no picture: its rings draw live, as before.
 *
 * RING_SHOTS=<folder> saves each pair and their difference as a strip.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const SHOTS = process.env.RING_SHOTS;

const SKINS = [
  {
    skin: "voltkit-goldmend",
    champion: "voltkit",
    pictures: ["goldmend-halo|", "ground-ring|"],
  },
  {
    skin: "voltkit-stormcrown",
    champion: "voltkit",
    pictures: ["ground-ring|"],
  },
] as const;
/** Front, the left side, behind, the right side. */
const VIEWS = [Math.PI / 2, Math.PI, -Math.PI / 2, 0];
/** Moments of the ring's turn (ms): its pieces at several angles. */
const TIMES = [1000, 2370, 4180, 6650];
/**
 * What a frame of four views may differ by, a pixel counted by its largest
 * channel difference. The pictures are painted with the same shapes, so
 * only the smoothing of their edges differs (a picture is placed between
 * pixels): none far off (over 96), some a little (24 to 96). Measured on
 * 15 Dec, of 239,200 pixels on the canvas renderer, the Goldmend halo's
 * bands at 78%: none far off in either browser; a little off at most 809
 * in the cloud container's Chrome 158 (the largest difference 60) and
 * 1,309 in CI's Chromium 141 (the largest 74), whose smoothing of a
 * picture between pixels is wider. The ring half a pixel out of place, or
 * the pictures under the layer that should cover them, are far off in
 * hundreds: `far` is the check that catches a fault, `near` only bounds
 * the smoothing. (A fight's WebGL places no picture: the last test.)
 */
const LIMITS = {
  canvas: { far: 0, near: 1700 },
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
      // One frame at time 0: the size on screen has held since then, so the
      // frames compared (a second on and more) place their pictures.
      win.__bake.setRingPictures(true);
      win.__now = 0;
      win.__ring.step(0, 16);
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

/** The ring pictures this page's game holds, by their key's start. */
const picturesHeld = (page: Page) =>
  page.evaluate(() =>
    ((window as any).__ring.textures.getTextureKeys() as string[]).filter((k) =>
      /^(goldmend-halo|ground-ring)\|/.test(k),
    ),
  );

for (const renderer of ["canvas"] as const)
  for (const { skin, champion, pictures } of SKINS)
    test(`${skin} III rings: pictures match the live drawing (${renderer})`, async ({
      page,
    }) => {
      test.setTimeout(180_000);
      await page.route("**/ring-bake-page", (r) =>
        r.fulfill({ contentType: "text/html", body: "<body></body>" }),
      );
      await page.goto("/ring-bake-page");
      await showAskedCast(page);
      await page.evaluate("window.__name = (f) => f");
      await setUp(page, renderer, skin, champion);
      const found: { now: number; far: number; near: number; most: number }[] =
        [];
      for (const now of TIMES) {
        const live = await frame(page, now, false);
        const baked = await frame(page, now, true);
        const again = await frame(page, now, false);
        // The scene draws the same frame twice the same way, so any
        // difference is the pictures'. Two paintings on CI's GPU, held to
        // the bit, and kept there on purpose: the `near` limit is the GPU's
        // smoothing (docs/match-preload.md, "The other pixel tests").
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
      // The pictures were really placed (not the same live frame twice).
      const held = await picturesHeld(page);
      for (const start of pictures)
        expect(
          held.some((k) => k.startsWith(start)),
          `${skin}: a "${start}" picture was painted (held: ${held.length})`,
        ).toBe(true);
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

test("a fight's renderer (WebGL) places no ring picture: its rings draw live", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.route("**/ring-bake-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/ring-bake-page");
  await showAskedCast(page);
  await page.evaluate("window.__name = (f) => f");
  await setUp(page, "webgl", SKINS[0].skin, SKINS[0].champion);
  for (const now of TIMES) await frame(page, now, true);
  expect(await picturesHeld(page)).toEqual([]);
});

/**
 * The Plaza draws skin effects on 2D canvases (fx-canvas.ts) and places the
 * rings' pictures through its canvas sink: the same views and turns, drawn
 * live and with pictures on the Plaza's own surface.
 */
for (const { skin, champion } of SKINS)
  test(`${skin} III rings: pictures match the live drawing (Plaza canvas)`, async ({
    page,
  }) => {
    await page.route("**/ring-bake-page", (r) =>
      r.fulfill({ contentType: "text/html", body: "<body></body>" }),
    );
    await page.goto("/ring-bake-page");
    await showAskedCast(page);
    await page.evaluate("window.__name = (f) => f");
    const { found, placed } = await page.evaluate(
      async ({ root, skin, champion, views, times, w, h, zoom }) => {
        const { drawSkinFx } = await import(
          `/@fs${root}/apps/client/src/skins/skin-fx.ts`
        );
        const { wornArt } = await import(
          `/@fs${root}/apps/client/src/skins/skin-art.ts`
        );
        const { canvasGraphics } = await import(
          `/@fs${root}/apps/client/src/skins/fx-canvas.ts`
        );
        const bake = await import(
          `/@fs${root}/apps/client/src/skins/ring-bake.ts`
        );
        const look = { skin, stage: 3 };
        const art = wornArt(champion, look);
        /** Frames in which a view got a sink to place pictures through. */
        let placed = 0;
        /** Every view's effects at `now`, behind then over, as pixels. */
        const draw = (now: number, pictures: boolean) => {
          bake.setRingPictures(pictures);
          const out = document.createElement("canvas");
          out.width = w;
          out.height = h;
          const o = out.getContext("2d")!;
          o.fillStyle = "#232a3a";
          o.fillRect(0, 0, w, h);
          views.forEach((angle: number, i: number) => {
            const layer = () => {
              const c = document.createElement("canvas");
              c.width = w;
              c.height = h;
              const g = c.getContext("2d")!;
              g.setTransform(zoom, 0, 0, zoom, 0, 0);
              return { c, g, fx: canvasGraphics(g) };
            };
            // The Plaza's layers, in its order (plaza-cosmetics.ts): behind
            // the fighter, the halo's far side, its near side, the front.
            const back = layer(),
              haloBack = layer(),
              haloFront = layer(),
              front = layer();
            const x = (w / zoom) * ((i + 0.5) / views.length),
              y = h / zoom - 22;
            const rings = bake.canvasRingSink(
              back.g,
              { under: back.fx, front: front.fx },
              now,
              { under: haloBack.fx, front: haloFront.fx },
            );
            if (rings) placed++;
            drawSkinFx(
              {
                g: front.fx,
                under: back.fx,
                halo: haloFront.fx,
                haloBehind: haloBack.fx,
                emit: () => {},
                chance: () => false,
                x,
                y,
                headX: x,
                headY: y - 58,
                sc: 0.5,
                now,
                dt: 1 / 60,
                angle,
                moving: false,
                dashing: false,
                hurt: false,
                defeated: false,
                greeting: false,
                celebrating: false,
                knockedOut: false,
                ultimate: false,
                ambient: false,
                rings,
              },
              art,
              3,
            );
            for (const l of [back, haloBack, haloFront, front])
              o.drawImage(l.c, 0, 0);
          });
          return o.getImageData(0, 0, w, h).data;
        };
        // One frame at time 0: the size on screen has held since then.
        draw(0, true);
        placed = 0;
        const found: {
          now: number;
          far: number;
          near: number;
          most: number;
        }[] = [];
        for (const now of times) {
          const a = draw(now, false),
            b = draw(now, true);
          let far = 0,
            near = 0,
            most = 0;
          for (let i = 0; i < a.length; i += 4) {
            const d = Math.max(
              Math.abs(a[i] - b[i]),
              Math.abs(a[i + 1] - b[i + 1]),
              Math.abs(a[i + 2] - b[i + 2]),
            );
            most = Math.max(most, d);
            if (d > 96) far++;
            else if (d > 24) near++;
          }
          found.push({ now, far, near, most });
        }
        bake.setRingPictures(true);
        return { found, placed };
      },
      {
        root: ROOT,
        skin,
        champion,
        views: VIEWS,
        times: TIMES,
        w: W,
        h: H,
        zoom: ZOOM,
      },
    );
    console.log(
      `${skin} Plaza canvas\n  ` +
        found
          .map(
            (f) => `${f.now} ms: far ${f.far}, near ${f.near}, most ${f.most}`,
          )
          .join("\n  "),
    );
    // Every view of every frame drawn with pictures had its sink.
    expect(placed, `${skin}: views drawn through the sink`).toBe(
      VIEWS.length * TIMES.length,
    );
    for (const f of found) {
      expect(
        f.far,
        `${skin} Plaza ${f.now} ms: pixels far off`,
      ).toBeLessThanOrEqual(LIMITS.canvas.far);
      expect(
        f.near,
        `${skin} Plaza ${f.now} ms: pixels a little off`,
      ).toBeLessThanOrEqual(LIMITS.canvas.near);
    }
  });
