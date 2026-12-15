import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test, type Page } from "@playwright/test";

/**
 * SCRATCH (owner's look-only test, 15 Dec): the Goldmend III back halo placed
 * where the Void Knight III's rune seal sits. For each champion, a sheet of
 * rigs in front, side and back view with the ground line drawn:
 *   row 1: today's place (#1339: 0.88, the head's middle, clamped off the ground)
 *   row 2: (a) the seal's place, 0.88, no clamp
 *   row 3: (b) the seal's place, the largest scale that keeps every champion's lowest tip off the ground
 *   row 4: the Void Knight III, its seal
 * OUT=<folder>; CHAMPS=a,b,c (default: all, measured; sheets for SHEETS=a,b,c).
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const OUT = process.env.OUT ?? ".";
const VIEWS: [string, number][] = [
  ["front", Math.PI / 2],
  ["side", Math.PI],
  ["back", -Math.PI / 2],
];
const CELL = { w: 150, h: 190 },
  ZOOM = 3;
const NOW = 2370;

type Seen = {
  tag?: string;
  headY: number;
  groundY: number;
  feetY: number;
  sc: number;
  cx: number;
  cy: number;
  reach: number;
  scale: number;
  angle: number;
};

/** One champion: its rigs in every row and view; returns what the halo logged, and a PNG. */
async function sheet(
  page: Page,
  champion: string,
  rows: { tag: string; look: "goldmend" | "void"; test?: object }[],
  png: boolean,
) {
  return page.evaluate(
    async ({ root, champion, rows, views, cell, zoom, now, png }) => {
      const win = window as any;
      win.__game?.destroy(true);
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
      const { SKIN_ART } = await import(
        `/@fs${root}/apps/client/src/skins/skin-art.ts`
      );
      const voidSkin = Object.entries(SKIN_ART as Record<string, any>).find(
        ([id, a]) => a.mythic && id.startsWith(`${champion}-`),
      )?.[0];
      const looks: Record<string, any> = {
        goldmend: { skin: `${champion}-goldmend`, stage: 3 },
        void: voidSkin ? { skin: voidSkin, stage: 3 } : null,
      };
      const dirs = ["down", "left", "right", "up"];
      const assets: Record<string, any> = {};
      for (const k of Object.keys(looks))
        if (looks[k]) assets[k] = rigAssets(champion, looks[k], dirs);
      const w = cell.w * views.length * zoom,
        h = cell.h * rows.length * zoom;
      const seen: any[] = [];
      await new Promise<void>((done) => {
        class Sheet extends Phaser.Scene {
          rigs: any[][] = [];
          lines!: any;
          preload() {
            for (const a of Object.values(assets)) loadRigTextures(this, a);
          }
          create() {
            this.cameras.main.setZoom(zoom).centerOn(w / zoom / 2, h / zoom / 2);
            this.lines = this.add.graphics().setDepth(0.5);
            rows.forEach((row: any, r: number) => {
              this.rigs[r] = [];
              if (!assets[row.look]) return;
              views.forEach(() =>
                this.rigs[r].push(new FighterRig(this, champion, assets[row.look])),
              );
            });
            done();
          }
          update() {
            win.__haloSeen = [];
            rows.forEach((row: any, r: number) =>
              views.forEach(([name, angle]: [string, number], v: number) => {
                const rig = this.rigs[r][v];
                if (!rig) return;
                win.__haloTag = `${row.tag}|${name}`;
                rig.render(
                  {
                    hp: 100,
                    speed: 0,
                    angle,
                    dash: false,
                    jump: false,
                    skin: looks[row.look],
                    look: {},
                    ambient: false,
                  },
                  cell.w * (v + 0.5),
                  cell.h * (r + 1) - 62,
                  now,
                );
              }),
            );
            seen.length = 0;
            seen.push(...win.__haloSeen);
            // The ground line of each cell: the champion's drawn ground
            // (fx-ground.ts fxGroundY), from what its own halo logged.
            const g = this.lines;
            g.clear();
            const ground = seen.find((s) => s.tag?.endsWith("|front"));
            if (ground)
              rows.forEach((_row: any, r: number) => {
                const y = ground.groundY - ground.feetY + (cell.h * (r + 1) - 62);
                g.lineStyle(0.6, 0xff5a5a, 0.95).lineBetween(2, y, w / zoom - 2, y);
                views.forEach((_v: any, v: number) =>
                  g
                    .fillStyle(0x000000, 0.28)
                    .fillEllipse(cell.w * (v + 0.5), y, 44 * ground.sc, 44 * ground.sc * 0.3),
                );
              });
          }
        }
        win.__game = new Phaser.Game({
          type: Phaser.CANVAS,
          parent: host,
          width: w,
          height: h,
          backgroundColor: "#2a3146",
          scene: Sheet,
          banner: false,
          render: { antialias: true },
        });
      });
      win.__game.loop.sleep();
      win.__game.step(now, 16);
      win.__game.step(now, 0);
      return {
        voidSkin,
        seen,
        png: png ? (win.__game.canvas as HTMLCanvasElement).toDataURL("image/png").split(",")[1] : undefined,
      };
    },
    { root: ROOT, champion, rows, views: VIEWS, cell: CELL, zoom: ZOOM, now: NOW, png },
  ) as Promise<{ voidSkin?: string; seen: Seen[]; png?: string }>;
}


const CHAMPS = (process.env.CHAMPS ?? "voltkit,halcyra,glacelle,shadopus").split(",");
test("halo sheets and clearance", async ({ page }) => {
  test.setTimeout(1_500_000);
  mkdirSync(OUT, { recursive: true });
  await page.route("**/halo-seal-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/halo-seal-page");
  await page.evaluate("window.__name = (f) => f");
  const all: string[] = await page.evaluate(async (root) => {
    const { GOLDMEND_LOOK } = await import(`/@fs${root}/apps/client/src/skins/goldmend-look.ts`);
    return Object.keys(GOLDMEND_LOOK);
  }, ROOT);
  const measured: Record<string, any> = {};
  for (const c of all) {
    const r = await sheet(page, c, [{ tag: "g", look: "goldmend" }], false);
    const seen = r.seen.filter((s) => s.tag?.startsWith("g|"));
    measured[c] = {
      scale: seen[0].scale,
      // + = clear of the drawn ground, rig units; the drawn tip is 54 halo units out.
      tipClearOfGround: +Math.min(...seen.map((s) => (s.groundY - (s.cy + 54 * s.scale * s.sc)) / s.sc)).toFixed(1),
      centreBelowHeadTop: +((seen[0].cy - seen[0].headY) / seen[0].sc).toFixed(1),
      clamped: seen.some((s) => Math.abs(s.cy - (s.groundY - s.reach)) < 1e-6),
    };
    console.log("MEASURED " + c + " " + JSON.stringify(measured[c]));
  }
  writeFileSync(join(OUT, "measured.json"), JSON.stringify(measured, null, 1));
  for (const c of CHAMPS) {
    const r = await sheet(page, c, [{ tag: "g", look: "goldmend" }, { tag: "void", look: "void" }], true);
    writeFileSync(join(OUT, `sheet-${c}.png`), Buffer.from(r.png!, "base64"));
  }
});
