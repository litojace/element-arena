import { expect, test, type Page } from "@playwright/test";
import {
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
  createRoom,
  exposeBattleGame,
} from "./helpers";
import { drawAttacksAnew } from "./boss-attacks";
import { piecesOf } from "./boss-pieces";
import { CLASSIC } from "./cast";

// Snoozaku, the moon that dozed off on duty (the "somnara" raid), in the real raid
// scene on the Cloud Deck: its atlas is painted once when the scene starts,
// and each frame only places images from it (boss-snoozaku-rig.ts). The
// server's own combat runs in the page (boss-combat-demo.ts).
async function raid(page: Page) {
  await exposeBattleGame(page, "__battle");
  const errors = await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("raid", {
      boss: "somnara",
      pos: [560, 450, 720, 600],
    }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(async () => {
    const { createBossCombatDemo } = await import("/boss-combat-demo.ts");
    (window as any).__combat = createBossCombatDemo("somnara", true, false);
  });
  return errors;
}
/**
 * Run the server for `seconds`, a drawn frame after every few 1/30 s steps.
 * With window.__pin set, the boss keeps facing that way (the arena turns it
 * the way it drifts).
 */
const run = (page: Page, seconds: number, every = 3) =>
  page.evaluate(
    async ([seconds, every]) => {
      const w = window as any,
        c = w.__combat;
      for (let i = 0; i < Math.round(seconds * 30); i++) {
        c.step(1 / 30);
        if (w.__pin !== undefined) {
          c.arena.boss().angle = w.__pin;
          if (i % every === every - 1) c.snapshot();
        }
        if (i % every === every - 1)
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
      }
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
    },
    [seconds, every],
  );
/** Draw a few frames without moving the server (a set pose stays put). */
const hold = (page: Page) =>
  page.evaluate(async () => {
    (window as any).__combat.snapshot();
    for (let i = 0; i < 4; i++)
      await new Promise((r) => requestAnimationFrame(r));
  });
const ATLAS = CLASSIC ? "snoozaku-atlas" : "snoozaku-atlas-moon";
/**
 * What each moment shows: its eyes, and pieces of the body. Version 1 is a
 * baku with a trunk; the moon does it with its cap, its mouth, its lamp and
 * its cloud.
 */
const SHOWS = CLASSIC
  ? {
      lullaby: { eyes: "closed", pieces: [/^trunk_\d_up$/, /^note$/] },
      windup: { eyes: "glare", pieces: [/^trunk_\d_up$/] },
      slam: { eyes: "wide", pieces: [/^trunk_\d_slam$/] },
      bubbles: { pieces: [/^bubble$/] },
      stars: { eyes: "wide", pieces: [] },
      snore: { eyes: "closed", pieces: [/^zz$/] },
      dream: { eyes: "closed", pieces: [] },
      woken: { eyes: "wide", pieces: [/^heart$/] },
      stagger: { eyes: "dizzy", pieces: [/^star_1$/] },
      phase3: { pieces: [/^over_\d_3$/] },
      defeat: { eyes: "closed", pieces: [/^paws_\d$/] },
    }
  : {
      lullaby: { eyes: "asleep", pieces: [/^mouth_\d_o$/] },
      windup: { eyes: "peek", pieces: [/^cap_\d_blown$/, /^mouth_\d_grump$/] },
      slam: { eyes: "wide", pieces: [/^mouth_\d_roar$/] },
      bubbles: { pieces: [/^mouth_\d_o$/] },
      // (Asleep still; now and then, troubled by a bad dream.)
      stars: { pieces: [/^eyes_\d_(asleep|troubled)$/, /^glow_gold$/] },
      snore: { eyes: "asleep", pieces: [/^mouth_\d_snore$/, /^zed$/] },
      dream: { eyes: "asleep", pieces: [/^zed$/, /^glow_gold$/] },
      woken: { eyes: "wide", pieces: [/^mouth_\d_o$/, /^glow_gold$/] },
      stagger: { eyes: "dizzy", pieces: [/^star$/] },
      phase3: {
        pieces: [
          /^eyes_\d_furious$/,
          /^net_\d_near_3$/,
          /^cloudB_\d_storm$/,
          /^cloudF_\d_storm$/,
        ],
      },
      defeat: { eyes: "dizzy", pieces: [/^mouth_\d_droop$/, /^lamp_\d$/] },
    };
type Moment = keyof typeof SHOWS;
function showsMoment(
  at: Moment,
  { expr, frames, view }: Awaited<ReturnType<typeof rig>>,
) {
  const { eyes, pieces }: { eyes?: string; pieces: RegExp[] } = SHOWS[at];
  if (eyes) expect(expr, at).toBe(eyes);
  for (const piece of pieces) {
    // Turned from us, its face is out of sight.
    if (view > 2 && /mouth|eyes|trunk/.test(piece.source)) continue;
    expect(
      frames.filter((f) => piece.test(f)).length,
      `${at}: ${piece}`,
    ).toBeGreaterThan(0);
  }
}
/** The boss's rig this frame: facing, view, expression, visible images, atlas size. */
const rig = (page: Page) =>
  page.evaluate((atlas) => {
    const scenes = (window as any).__battle.scene.getScenes(true);
    const list = scenes.flatMap((s: any) => s.children.list);
    const root = list.find((o: any) => o.name === "snoozaku-boss");
    const images = (root?.list ?? [])
      .flatMap((c: any) => c.list ?? [])
      .filter((o: any) => o.visible && o.alpha > 0.01);
    const tex = scenes
      .map((s: any) => s.textures.get(atlas))
      .find((t: any) => t && t.key === atlas);
    const src = tex?.getSourceImage();
    return {
      visible: !!root?.visible,
      facing: root?.getData("facing"),
      view: root?.getData("view"),
      expr: root?.getData("expr"),
      frames: images.map((o: any) => o.frame.name as string),
      images: images.length,
      atlasBytes: src ? src.width * src.height * 4 : 0,
      root: root ? { x: root.x, y: root.y, s: root.scaleX } : null,
    };
  }, ATLAS);
/** Turn the boss to face a raider placed at `angle` (screen radians). */
const face = (page: Page, angle: number) =>
  page.evaluate((angle) => {
    const a = (window as any).__combat.arena,
      boss = a.boss(),
      hero = a.heroes()[0];
    hero.x = boss.x + Math.cos(angle) * 230;
    hero.y = boss.y + Math.sin(angle) * 230;
    boss.angle = angle;
  }, angle);
/** Zoom the battle camera onto the boss (for close-ups): set after the scene's own camera update. */
const closeUp = (page: Page, zoom: number, dy = -60) =>
  page.evaluate(
    async ([zoom, dy]) => {
      const w = window as any;
      const scene = w.__battle.scene
        .getScenes(true)
        .find((s: any) =>
          s.children.list.some((o: any) => o.name === "snoozaku-boss"),
        );
      if (w.__closeUpFn) scene.events.off("postupdate", w.__closeUpFn);
      w.__closeUpFn = null;
      if (zoom > 1) {
        w.__closeUpFn = () => {
          const boss = w.__combat.arena.boss();
          const cam = scene.cameras.main;
          cam
            .setZoom(cam.zoomX * zoom, cam.zoomY * zoom)
            .centerOn(boss.x, boss.y + dy);
        };
        scene.events.on("postupdate", w.__closeUpFn);
      }
      for (let i = 0; i < 3; i++)
        await new Promise((r) => requestAnimationFrame(r));
    },
    [zoom, dy],
  );

test("Snoozaku stands in eight facings from one atlas, a few images each", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
  });
  try {
    const page = await context.newPage();
    const errors = await raid(page);
    await run(page, 0.3);
    const seen: number[] = [];
    for (let i = 0; i < 8; i++) {
      // facing i: i·45° from towards the camera; screen angle = 90° − yaw
      await face(page, Math.PI / 2 - (i * Math.PI) / 4);
      await hold(page);
      const r = await rig(page);
      seen.push(r.facing);
      expect(r.visible).toBe(true);
      // Standing, version 1 is about 20 images. The moon is 22 pieces at most,
      // its large ones cut into cells.
      expect(piecesOf(r.frames)).toBeLessThanOrEqual(CLASSIC ? 20 : 22);
      expect(r.images).toBeLessThanOrEqual(CLASSIC ? 20 : 45);
      const face0 = r.frames.some((f: string) => f.startsWith("eyes_"));
      expect(face0).toBe(r.view <= 2);
      expect(r.frames.some((f: string) => f.startsWith("mouth_"))).toBe(
        r.view <= 2,
      );
      expect(r.frames.some((f: string) => f.startsWith("cap_"))).toBe(true);
      await closeUp(page, 3, -60);
      await snap(page, info, `snoozaku-facing-${i * 45}`);
      if ([0, 1, 2, 7].includes(i)) {
        // the face close up: eyes level, the mouth on the face's midline
        await closeUp(page, 7, -72);
        await snap(page, info, `snoozaku-face-${i * 45}`);
      }
      await closeUp(page, 1);
    }
    expect(seen).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    const r = await rig(page);
    expect(r.atlasBytes).toBeGreaterThan(0);
    expect(r.atlasBytes).toBeLessThanOrEqual(8 * 1024 * 1024);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("Snoozaku's attacks have their poses: lullaby, slam, bubbles, stars, snore, dream, stagger, woken, defeat", async ({
  browser,
}, info) => {
  test.setTimeout(600_000);
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
  });
  try {
    const page = await context.newPage();
    const errors = await raid(page);
    // Version 1's attacks leave the body whole: the new slam draws the
    // cap (or trunk) itself, in place of the rig's.
    await drawAttacksAnew(page, "somnara", false);
    await face(page, Math.PI / 4);
    await run(page, 0.4);
    let peak = 0;
    const pose = async (name: string, zoom = 2.2, faceDy?: number) => {
      const r = await rig(page);
      peak = Math.max(peak, r.images);
      await closeUp(page, zoom, -60);
      await snap(page, info, `snoozaku-${name}`);
      if (faceDy !== undefined) {
        await closeUp(page, 6, faceDy);
        await snap(page, info, `snoozaku-${name}-face`);
      }
      await closeUp(page, 1);
      return r;
    };
    // cast at a raider, then turn the boss to face where we look from (the
    // server aims it once, at the cast; the demo's raiders keep circling)
    let facing = Math.PI / 2;
    const cast = (kind: string) =>
      page.evaluate(
        ([k, angle]) => {
          const c = (window as any).__combat;
          c.cast(k);
          c.arena.boss().angle = angle;
          (window as any).__pin = angle;
        },
        [kind, facing] as const,
      );
    const towards = (view: "front" | "right") => {
      facing = view === "front" ? Math.PI / 2 : 0;
    };
    // the lullaby: humming with its eyes shut
    await cast("lullaby");
    await run(page, 0.7);
    const lull = await pose("lullaby-windup", 2.6, -70);
    showsMoment("lullaby", lull);
    await run(page, 2.5);
    // the slam: it leans back with a sly look, then strikes down the lane
    towards("right");
    await run(page, 0.3);
    await cast("tail-splash");
    await run(page, 0.9);
    const wind = await pose("slam-windup", 2.2, -60);
    showsMoment("windup", wind);
    await run(page, 0.45);
    const slam = await pose("slam");
    showsMoment("slam", slam);
    await run(page, 2);
    // dream bubbles: puffed up
    await cast("dream-bubbles");
    await run(page, 0.6);
    const bub = await pose("bubbles");
    showsMoment("bubbles", bub);
    await run(page, 2);
    // falling stars: version 1's cap blazes, the moon's lamp
    towards("front");
    await cast("falling-stars");
    await run(page, 1.1);
    const stars = await pose("falling-stars", 2.2, -70);
    showsMoment("stars", stars);
    await run(page, 2);
    // the thunder snore: asleep on purpose, snoring Zs, the Quiet Zone open
    await cast("whale-song");
    await run(page, 1.5);
    const snore = await pose("thunder-snore");
    showsMoment("snore", snore);
    await run(page, 3.2);
    // the dream: asleep and dreaming
    await cast("dream-sequence");
    await run(page, 1.2);
    const dream = await pose("dream", 2.2, -70);
    showsMoment("dream", dream);
    await page.evaluate(() => {
      const a = (window as any).__combat.arena;
      a.raid.dream = undefined;
    });
    await run(page, 0.5);
    // woken: eyes popped, its weak spot open
    await page.evaluate(() => {
      const a = (window as any).__combat.arena;
      a.raid.exposedUntil = a.time + 5;
    });
    await run(page, 0.6);
    const woke = await pose("woken", 2.6, -70);
    showsMoment("woken", woke);
    // staggered: dizzy, stars round its head
    await page.evaluate(() => {
      const a = (window as any).__combat.arena;
      a.raid.exposedUntil = 0;
      a.raid.staggerUntil = a.time + 5;
    });
    await run(page, 0.6);
    const stagger = await pose("stagger", 2.6, -70);
    showsMoment("stagger", stagger);
    // phase 3: its temper all over it
    await page.evaluate(() => {
      const a = (window as any).__combat.arena;
      a.raid.staggerUntil = 0;
      a.raid.phase = 3;
    });
    await run(page, 2.2);
    const p3 = await pose("phase3");
    showsMoment("phase3", p3);
    // defeat: version 1 curls up asleep, the moon rolls over dizzy
    await page.evaluate(() => {
      const a = (window as any).__combat.arena,
        boss = a.boss();
      boss.hp = 0;
      a.raid.result = "victory";
    });
    await run(page, 3.4);
    const down = await pose("defeat", 2.4, -50);
    showsMoment("defeat", down);
    // never more than about sixty images, however busy
    expect(peak).toBeLessThanOrEqual(60);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
