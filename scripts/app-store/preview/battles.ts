/**
 * Films a preview fight in the real client: opens the battle screen, then
 * pushes the fight's dumped snapshots (cast.ts, app-preview/dumps/) one per
 * filmed frame, as the server would send them. A replay, never a second
 * simulation, so the film is exactly the fight that was cast.
 */
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import {
  createRoom,
  openPlayPanel,
  pushUntilBattle,
} from "../../../tests/visual/helpers";
import type { Battle } from "./battle-sim";
import { OUT } from "./devices";

/** Opens the battle screen and loads the fight's snapshots into the page. */
export async function startBattle(
  page: Page,
  b: Battle,
  name: string,
  dumps = `${OUT}/dumps`,
) {
  const path = `${dumps}/${name}.json`;
  let snaps: unknown[];
  try {
    snaps = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    throw new Error(
      `no snapshots for fight "${name}" at ${path}: run cast.ts first (${e})`,
    );
  }
  await page.evaluate(
    (args) => (window as any).__room(...args),
    b.kind === "raid"
      ? ["raid", { boss: b.boss }]
      : b.kind === "spire"
        ? ["spire", { stage: "playing", floor: b.floor, seats: 2 }]
        : ["pvp", { mode: b.mode, phase: "playing" }],
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(() => ((window as any).__previewSnaps = []));
  // In parts: one message of every snapshot can be too big for the page.
  for (let i = 0; i < snaps.length; i += 100)
    await page.evaluate(
      (part) => (window as any).__previewSnaps.push(...part),
      snaps.slice(i, i + 100),
    );
}

/** Shows snapshot `i` (clamped to the last). */
export async function show(page: Page, i: number) {
  await page.evaluate((i) => {
    const w = window as any;
    w.__snap = w.__previewSnaps[Math.min(i, w.__previewSnaps.length - 1)];
    w.__push();
  }, i);
}

/**
 * The film's patches to the served client, by file: each anchor is the
 * served (Vite-transformed) code and must be there exactly once, or the
 * film stops rather than film a game it failed to patch (as
 * scripts/pvp-video). The game itself is unchanged.
 */
export type Patches = Record<
  string,
  [from: string, to: string, what: string][]
>;
const PATCHES: Patches = {
  // The director (director.ts) steers the game camera while
  // window.__previewCam is set: its zoom times z, centred on x, y.
  "battle/arena-scene.ts": [
    // Playing a seat: "me" is drawn from the server's snapshots, as cast.
    // The client otherwise predicts "me" from this browser's input (none,
    // in a film) and keeps correcting toward the snapshots, which reads as
    // jerky movement (owner, 18 Dec). As scripts/pvp-video's __promoSeat.
    [
      "if (!state || !local) return;",
      "if (!state || !local || window.__previewSeat) return;",
      "sendInput's guard",
    ],
    // The view itself is steered, not only the camera: the scene keeps it
    // as aimView, which places an ultimate's name and the knockout words,
    // so they stay over their fighters as in the game.
    [
      "this.cameras.main.setZoom(view.zoomX * hitZoom, view.zoomY * hitZoom).centerOn(view.x, view.y);",
      "{ const c = window.__previewCam; if (c) view = { ...view, x: c.x, y: c.y, zoomX: view.zoomX * c.z, zoomY: view.zoomY * c.z }; this.cameras.main.setZoom(view.zoomX * hitZoom, view.zoomY * hitZoom).centerOn(view.x, view.y); }",
      "the camera's view: zoom and centre",
    ],
  ],
  // The game, for measuring the camera's own view (cameraView).
  "battle/battle-renderer.ts": [
    [
      "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
      "window.__edgeGame = gameInstance; gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
      "the game's start",
    ],
  ],
};

/**
 * Installs the film's patches (PATCHES) before the page loads the client,
 * and plays the seat (window.__previewSeat) unless SEAT_PREDICT=1 (to
 * measure the client's own prediction, measure.ts). `more`: another film's
 * own patches, by file (scripts/instagram/launch-reel), after these.
 */
export async function steerCamera(page: Page, ...more: Patches[]) {
  if (!process.env.SEAT_PREDICT)
    await page.addInitScript(() => ((window as any).__previewSeat = true));
  const all: Patches = {};
  for (const patches of [PATCHES, ...more])
    for (const [file, edits] of Object.entries(patches))
      all[file] = [...(all[file] ?? []), ...edits];
  for (const [file, edits] of Object.entries(all))
    await page.route(
      new RegExp(`/apps/client/src/${file.replace(/[./]/g, "\\$&")}(?:\\?|$)`),
      async (route) => {
        const response = await route.fetch();
        let body = await response.text();
        for (const [from, to, what] of edits) {
          if (body.split(from).length !== 2)
            throw new Error(
              `${file}: ${what} moved in the served code; update PATCHES in battles.ts`,
            );
          body = body.replace(from, to);
        }
        await route.fulfill({ response, body });
      },
    );
}

/** The game camera's own view now, in world units (before any steering). */
export async function cameraView(page: Page) {
  const v = await page.evaluate(() => {
    const w = window as any;
    const view = w.__edgeGame?.scene.getScene("arena")?.cameras.main.worldView;
    return view ? { width: view.width, height: view.height } : null;
  });
  if (!v) throw new Error("no arena camera to measure (is the battle open?)");
  return v;
}

/** Shows snapshot `i` with the director's camera for it. */
export async function showSteered(page: Page, i: number, cam: unknown) {
  await page.evaluate(
    ({ i, cam }) => {
      const w = window as any;
      w.__previewCam = cam;
      w.__snap = w.__previewSnaps[Math.min(i, w.__previewSnaps.length - 1)];
      w.__push();
    },
    { i, cam },
  );
}
