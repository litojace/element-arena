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
                win.__haloTest = { ...(row.test ?? {}), tag: `${row.tag}|${name}` };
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
                win.__haloTest = {};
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

/** SCALES=0.75,0.64: the halo at the seal's place at each of these sizes (the owner's second ask). */
test("the Goldmend halo at the Void Knight's seal, smaller", async ({ page }) => {
  test.skip(!process.env.SCALES, "SCALES not given");
  test.setTimeout(1_500_000);
  mkdirSync(OUT, { recursive: true });
  const scales = process.env.SCALES!.split(",").map(Number);
  await page.route("**/halo-seal-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/halo-seal-page");
  await page.evaluate("window.__name = (f) => f");
  const champs: string[] = await page.evaluate(async (root) => {
    const { GOLDMEND_LOOK } = await import(
      `/@fs${root}/apps/client/src/skins/goldmend-look.ts`
    );
    return Object.keys(GOLDMEND_LOOK);
  }, ROOT);
  const rows = scales.map((scale) => ({ tag: `s${scale}`, look: "goldmend" as const, test: { at: "seal", scale } }));
  const measured: Record<string, any> = {};
  for (const c of champs) {
    const r = await sheet(page, c, rows, false);
    measured[c] = {};
    for (const scale of scales) {
      const seen = r.seen.filter((s) => s.tag?.startsWith(`s${scale}|`));
      // The drawn tip is 54 halo units from the centre (the tall petal's point).
      measured[c][scale] = {
        clear: +Math.min(...seen.map((s) => (s.groundY - (s.cy + 54 * scale * s.sc)) / s.sc)).toFixed(1),
        headToGround: +((seen[0].groundY - seen[0].headY) / seen[0].sc).toFixed(1),
      };
    }
    console.log("SMALLER " + c + " " + JSON.stringify(measured[c]));
  }
  writeFileSync(join(OUT, "measured-smaller.json"), JSON.stringify({ scales, tipUnits: Object.fromEntries(scales.map((x) => [x, +(54 * x).toFixed(1)])), bandUnits: Object.fromEntries(scales.map((x) => [x, +(40 * x).toFixed(1)])), measured }, null, 1));
  for (const c of (process.env.SHEETS ?? "").split(",").filter(Boolean)) {
    const r = await sheet(
      page,
      c,
      [{ tag: "today", look: "goldmend" }, ...rows, { tag: "void", look: "void" }],
      true,
    );
    writeFileSync(join(OUT, `smaller-sheet-${c}.png`), Buffer.from(r.png!, "base64"));
  }
});

test("the Goldmend halo at the Void Knight's seal", async ({ page }) => {
  test.setTimeout(1_500_000);
  mkdirSync(OUT, { recursive: true });
  await page.route("**/halo-seal-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/halo-seal-page");
  await page.evaluate("window.__name = (f) => f");
  const champs: string[] = await page.evaluate(async (root) => {
    const { GOLDMEND_LOOK } = await import(
      `/@fs${root}/apps/client/src/skins/goldmend-look.ts`
    );
    return Object.keys(GOLDMEND_LOOK);
  }, ROOT);
  const list = process.env.CHAMPS ? process.env.CHAMPS.split(",") : champs;
  // Pass 1: where the halo lands, per champion and view.
  const measured: Record<string, any> = {};
  for (const c of list) {
    const r = await sheet(
      page,
      c,
      [
        { tag: "today", look: "goldmend" },
        { tag: "seal", look: "goldmend", test: { at: "seal" } },
      ],
      false,
    );
    const by = (tag: string) => r.seen.filter((s) => s.tag?.startsWith(`${tag}|`));
    const units = (s: Seen, y: number) => (y - s.groundY) / s.sc; // + = below the ground line
    const seal = by("seal"),
      today = by("today");
    measured[c] = {
      voidSkin: r.voidSkin,
      // Head top to drawn ground, in rig units: the champion's height here.
      headToGround: +((seal[0].groundY - seal[0].headY) / seal[0].sc).toFixed(1),
      // (a): how far the lowest tip (54 units at scale 1) passes the ground, in rig units, worst view.
      aTipPastGround: +Math.max(...seal.map((s) => units(s, s.cy + 54 * 0.88 * s.sc))).toFixed(1),
      // (b): the largest scale with the halo's reach (56 units, as #1339 clamps) off the ground.
      bMaxScale: +Math.min(...seal.map((s) => (s.groundY - s.cy) / (56 * s.sc))).toFixed(3),
      todayTipPastGround: +Math.max(...today.map((s) => units(s, s.cy + 54 * 0.88 * s.sc))).toFixed(1),
      todayCentreBelowHeadTop: +((today[0].cy - today[0].headY) / today[0].sc).toFixed(1),
    };
    console.log("MEASURED " + c + " " + JSON.stringify(measured[c]));
  }
  const bScale = Math.floor(Math.min(...Object.values(measured).map((m: any) => m.bMaxScale)) * 100) / 100;
  writeFileSync(join(OUT, "measured.json"), JSON.stringify({ bScale, measured }, null, 1));
  console.log("B_SCALE " + bScale);
  // Pass 2: the sheets.
  const sheets = process.env.SHEETS ? process.env.SHEETS.split(",") : [];
  for (const c of sheets) {
    const r = await sheet(
      page,
      c,
      [
        { tag: "today", look: "goldmend" },
        { tag: "a", look: "goldmend", test: { at: "seal" } },
        { tag: "b", look: "goldmend", test: { at: "seal", scale: bScale } },
        { tag: "void", look: "void" },
      ],
      true,
    );
    writeFileSync(join(OUT, `sheet-${c}.png`), Buffer.from(r.png!, "base64"));
  }
});
