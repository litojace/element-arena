import type { Page } from "@playwright/test";
import { tideBand } from "../../apps/client/src/ascendant-snoozaku-art";
import { tideFront } from "../../apps/client/src/boss-skills/snoozaku/tide-sheet";
import { ASCENDANT_SNOOZAKU } from "../../packages/shared/src/raid-ascendant";
import { cameraAtRest } from "./camera-rest";
import { contrast } from "./fighter-contrast";

/** How far ahead of a billow the floor is read, and a patch's half (world px). */
const AHEAD = 40,
  PATCH = 5;
const HALFWAY = 0.5;

/**
 * How the Dream Tide's lit cloud front stands out from the floor it comes
 * over, half of its wind-up gone: for each billow in sight, the contrast of
 * its middle against the floor right ahead of it, in the fight's own pixels
 * (test-side read-back only). Shows the tide on whatever floor the room has.
 */
export async function tideFrontContrast(page: Page, game: string) {
  await page.evaluate((radius) => {
    const w = window as any,
      s = w.__snap;
    s.phase = "playing";
    s.raid.warnings = [
      {
        id: 990,
        kind: "dream-tide",
        x: 800,
        y: 450,
        tx: 800,
        ty: 450,
        radius,
        startedAt: s.time - 2,
        at: s.time + 2,
      },
    ];
    w.__push();
  }, ASCENDANT_SNOOZAKU.tide.radius);
  // The warning fades in, and the camera pulls out for it.
  await page.waitForTimeout(1500);
  await cameraAtRest(page, game);
  const spots = tideFront(tideBand(HALFWAY), 0, false).map(
    ({ from, to, nx, ny, out }) => {
      const at = (off: number) => ({
        x: (from.x + to.x) / 2 + nx * off,
        y: (from.y + to.y) / 2 + ny * off,
      });
      return { cloud: at(out / 2), floor: at(out + AHEAD) };
    },
  );
  const read = await page.evaluate(
    async ({ game, spots, half }) => {
      const phaser = (window as any)[game],
        cam = phaser.scene.getScene("arena").cameras.main;
      const shot: HTMLImageElement = await new Promise((done) =>
        phaser.renderer.snapshot(done),
      );
      const canvas = Object.assign(document.createElement("canvas"), {
          width: shot.width,
          height: shot.height,
        }),
        c = canvas.getContext("2d")!;
      c.drawImage(shot, 0, 0);
      const colorAt = ({ x, y }: { x: number; y: number }) => {
        const r = Math.max(1, Math.round(half * cam.zoom)),
          px = Math.round(cam.x + (x - cam.worldView.x) * cam.zoom) - r,
          py = Math.round(cam.y + (y - cam.worldView.y) * cam.zoom) - r,
          size = 2 * r + 1;
        if (
          px < 0 ||
          py < 0 ||
          px + size > canvas.width ||
          py + size > canvas.height
        )
          return undefined;
        const d = c.getImageData(px, py, size, size).data,
          sum = [0, 0, 0];
        for (let i = 0; i < d.length; i += 4)
          for (let k = 0; k < 3; k++) sum[k] += d[i + k];
        return sum.map((v) => v / (d.length / 4));
      };
      return spots.map((s) => ({
        cloud: colorAt(s.cloud),
        floor: colorAt(s.floor),
      }));
    },
    { game, spots, half: PATCH },
  );
  return read.flatMap(({ cloud, floor }) =>
    cloud && floor ? [contrast(cloud, floor)] : [],
  );
}
