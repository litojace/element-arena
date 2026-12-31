/**
 * Films a cast climb (cast.ts) in the real client, in a tall frame
 * (540 x 960 points at 2x: 1080 x 1920). A replay of the server's
 * snapshots, one a frame; nothing is simulated or staged here.
 *
 *   TAKE=<dir>/<id> OUT=<dir> FROM=<s> TO=<s> [STILLS=1.5,6,14] [SWAP=1] \
 *   npx playwright test --config scripts/instagram/friends-1-2/playwright.config.ts --trace off
 *
 * Seconds are the take's own. TO may pass the take's end: the winners
 * then stand and their victory plays. STILLS takes PNGs only. SWAP=1
 * films it as the other friend. BELOW=<y>,<s> keeps the picture's top edge
 * under that height until then.
 */
import { test } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  createRoom,
  openLobby,
  openPlayPanel,
  pushUntilBattle,
} from "../../../tests/visual/helpers";
import { assertNoFontFallback } from "../../../tests/visual/font-fallback";
import { player } from "../../app-store/scenes";
import { showSteered, steerCamera } from "../../app-store/preview/battles";
import { FPS, freezeClock, step, Clip } from "../../app-store/preview/film";
import type { Spot } from "../../app-store/preview/battle-sim";
import { camera } from "./camera";

const { TAKE = "", OUT = "", STILLS, SWAP } = process.env;
const BELOW = process.env.BELOW?.split(",");
const FROM = Number(process.env.FROM ?? 0),
  TO = Number(process.env.TO ?? 5);
/** Seconds of play shown before FROM, so effects and glides are under way. */
const WARM = 6;
/** What a player's thumbs and the match's panels take, hidden in the film
 * only; the names, health and damage over the fighters stay. */
const FILM_CSS = `
  #rotate-gate, #mobile-controls, #abilities, #battle-menu, .ping-badge,
  #toast, #spectate, #chat-button, #battle-chat, .beta-tag, #raid-hud,
  #raid-party, #arena-overlay, .raid-down, #raid-down,
  .enemy-bearing, .mobile-howto, .brief-keys,
  /* The Echoes' names pile up over the friends; their health bars stay. */
  .battle-nameplate.team-enemy .player-name,
  .battle-nameplate.team-enemy .player-title { display: none !important; }
`;

const read = (path: string) => {
  let text: string;
  try {
    text = gunzipSync(readFileSync(`${path}.gz`)).toString();
  } catch {
    text = readFileSync(path, "utf8");
  }
  return JSON.parse(
    SWAP
      ? text.replace(/"(me|p2)"/g, (_, id) => (id === "me" ? '"p2"' : '"me"'))
      : text,
  );
};

/**
 * The seconds after the win: the server sends nothing new, but its last
 * snapshot still has the winners running and shots in the air. Everyone
 * stops where they stand, so they cheer instead of running on the spot, and
 * the clock goes on, so a fire burns out when it would.
 */
function afterWin(last: any, frames: number) {
  return Array.from({ length: frames + 1 }, (_, i) => {
    const time = last.time + i / FPS;
    return {
      ...last,
      time,
      players: last.players.map((p: any) => ({ ...p, vx: 0, vy: 0 })),
      projectiles: [],
      zones: last.zones.filter((z: any) => z.until > time),
    };
  });
}

test("film", async ({ browser }) => {
  const snaps: any[] = read(`${TAKE}.json`);
  const where: Spot[][] = read(`${TAKE}-spots.json`);
  // Won with friends on 15 days (docs/party-wins.md): worn by the seat filmed.
  for (const s of snaps)
    for (const p of s.players)
      if (p.id === "me")
        p.raidLook = { ...p.raidLook, victory: "high-five-finale" };
  // The last snapshot is held for the victory: so is where everyone stands.
  const won = where.length - 1;
  const held = Array.from({ length: 12 * FPS }, () => where[won]);
  const cams = camera(
    [...where, ...held],
    won,
    BELOW
      ? { top: Number(BELOW[0]), frame: Number(BELOW[1]) * FPS }
      : undefined,
  );
  snaps.splice(-1, 1, ...afterWin(snaps[snaps.length - 1], held.length));
  const context = await browser.newContext({
    viewport: { width: 960, height: 443 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await player(page);
  await steerCamera(page);
  await page.clock.install();
  await openLobby(page);
  const floor = snaps[0].raid.spire?.floor ?? 9;
  await page.evaluate(
    (floor) =>
      (window as any).__room("spire", { stage: "playing", floor, seats: 2 }),
    floor,
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  const first = Math.max(0, Math.round((FROM - WARM) * FPS)),
    last = Math.round(TO * FPS);
  await page.evaluate(() => ((window as any).__previewSnaps = []));
  // A snapshot lists the last 80 events. The client would draw all the first
  // one's at once: seconds of scorch marks in one heap.
  const old = new Set(snaps[first].events.map((e: any) => e.id));
  const part = snaps.slice(first, last + 1).map((s) => ({
    ...s,
    events: s.events.filter((e: any) => !old.has(e.id)),
  }));
  for (let i = 0; i < part.length; i += 100)
    await page.evaluate(
      (p) => (window as any).__previewSnaps.push(...p),
      part.slice(i, i + 100),
    );
  await page.addStyleTag({ content: FILM_CSS });
  await page.setViewportSize({ width: 540, height: 960 });
  await page.waitForTimeout(500);
  await freezeClock(page);
  const wanted = STILLS?.split(",").map((s) => Math.round(Number(s) * FPS));
  mkdirSync(OUT, { recursive: true });
  const clip = wanted ? null : new Clip(`${OUT}/film-${FROM}-${TO}.mp4`);
  for (let i = first; i < last; i++) {
    await showSteered(page, i - first, cams[Math.min(i, cams.length - 1)]);
    await step(page);
    // Art still loading loads in real time; the game's time stands still.
    if (i === first + 60) {
      await page.waitForTimeout(1500);
      await assertNoFontFallback(page, "the fight");
    }
    if (clip && i >= Math.round(FROM * FPS))
      await clip.add(
        (await page.screenshot({ animations: "allow" })) as Buffer,
      );
    if (wanted?.includes(i))
      await page.screenshot({
        path: `${OUT}/still-${(i / FPS).toFixed(2)}.png`,
        animations: "allow",
      });
  }
  await clip?.close();
  writeFileSync(
    `${OUT}/camera-${FROM}-${TO}.json`,
    JSON.stringify(cams.slice(first, last)),
  );
  await context.close();
});
