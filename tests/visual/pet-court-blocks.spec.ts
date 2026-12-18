import { expect, test, type Page } from "@playwright/test";
import { ARENAS, OBSTACLES, RULES } from "../../packages/shared/src/index";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  startPractice,
} from "./helpers";

// Issue #1431: a champion standing beside a court block's end, facing away
// from it, put its pet's heel inside the block, drawn over it with its
// shadow under it. On every court with blocks and on Grumblecrag's pillars:
// the pet stands on open ground, and wherever its picture meets a block it
// is sorted by its own ground (behind the block when its feet are behind
// the block's front edge).
type Rect = { x: number; y: number; w: number; h: number };
/** Voltkit's feet below its ground point, and its pet's heel below them (world px). */
const FEET = 14.7,
  HEEL = 4,
  BEHIND = 44;

const blockedBy = (x: number, y: number, r: number, list: Rect[]) =>
  x < r ||
  y < r ||
  x > RULES.width - r ||
  y > RULES.height - r ||
  list.some(
    (o) =>
      Math.hypot(
        x - Math.max(o.x, Math.min(x, o.x + o.w)),
        y - Math.max(o.y, Math.min(y, o.y + o.h)),
      ) < r,
  );

/**
 * For each block, a champion at its right end (else its left end), facing
 * away, where the old heel landed 10 px behind the block's front edge.
 */
function spots(list: Rect[]) {
  return list.flatMap((o) => {
    const y = o.y + o.h - 10 - HEEL - FEET;
    for (const [x, face] of [
      [o.x + o.w - 19 + BEHIND, 0],
      [o.x + 19 - BEHIND, Math.PI],
    ])
      if (!blockedBy(x, y, RULES.radius, list))
        return [{ block: o, me: [x, y] as [number, number], face }];
    return [];
  });
}

const COURTS = Object.keys(ARENAS).filter(
  (id) =>
    (ARENAS as Record<string, { obstacles: Rect[] }>)[id].obstacles.length,
);

async function enter(page: Page, where: string) {
  await exposeBattleGame(page, "__blockGame");
  await openHub(page);
  await page.evaluate(
    (where) =>
      where === "raid"
        ? (window as any).__room("raid", {
            boss: "grumblecrag",
            pos: [660, 470, 700, 760],
          })
        : (window as any).__room("practice", {
            arena: where,
            pos: [640, 330, 1300, 760],
            character: "voltkit",
          }),
    where,
  );
  await page.evaluate(() => {
    const me = (window as any).__snap.players.find((p: any) => p.id === "me");
    me.character = "voltkit";
    me.pet = {
      species: "shellkin",
      skin: "pet-shellkin-classic",
      power: false,
    };
  });
  await openPlayPanel(page);
  if (where === "raid") await createRoom(page);
  else await startPractice(page);
  await pushUntilBattle(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "playing";
    w.__snap.remaining = 300;
    w.__push();
  });
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            !!(window as any).__blockGame.scene
              .getScene("arena")
              .pets.get("me")
              ?.where(),
        ),
      { timeout: 20_000 },
    )
    .toBe(true);
}

/** Stand the champion there, facing `face`, its pet at heel; what is drawn. */
const standAt = (page: Page, me: [number, number], face: number) =>
  page.evaluate(
    async ({ me: [x, y], face }) => {
      const w = window as any,
        scene = w.__blockGame.scene.getScene("arena"),
        pet = scene.pets.get("me"),
        p = w.__snap.players.find((q: any) => q.id === "me");
      // At heel, facing that way: no errands (pet-roam.ts).
      pet.roam.reset();
      pet.roam.step = () => null;
      pet.__update ??= pet.update.bind(pet);
      pet.update = (f: any) => pet.__update({ ...f, angle: face, speed: 0 });
      // Far off first, so it comes to heel in one jump (pet-follow.ts).
      p.x = x > 800 ? 100 : 1500;
      p.y = 100;
      w.__push();
      await new Promise((r) => setTimeout(r, 200));
      p.x = x;
      p.y = y;
      p.vx = p.vy = 0;
      w.__push();
      await new Promise((r) => setTimeout(r, 1200));
      const shown = [pet.image, ...(pet.images?.values() ?? [])].filter(
        (i: any) => i?.visible,
      );
      const box = shown.reduce(
        (b: any, i: any) => {
          const r = i.getBounds();
          return {
            left: Math.min(b.left, r.left),
            right: Math.max(b.right, r.right),
          };
        },
        { left: Infinity, right: -Infinity },
      );
      // Court blocks (sorted by their front edge), or the raid's pillars.
      const blocks = [
        ...(scene.courtBlocks.get(scene.activeBlocks) ?? []).map((b: any) => ({
          front: b.o.y + b.o.h,
          left: b.o.x,
          right: b.o.x + b.o.w,
          top: b.o.y,
          depth: b.img.depth,
        })),
      ];
      return {
        at: pet.where() as { x: number; y: number },
        depth: Math.max(...shown.map((i: any) => i.depth)),
        box,
        blocks,
      };
    },
    { me, face },
  );

for (const where of [...COURTS, "raid"])
  test(`a pet at heel stays out of the blocks on ${where} (#1431)`, async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await enter(page, where);
    const list: Rect[] =
      where === "raid"
        ? [...OBSTACLES]
        : (ARENAS as Record<string, { obstacles: Rect[] }>)[where].obstacles;
    const tried = spots(list);
    expect(tried.length).toBe(list.length);
    for (const { block, me, face } of tried) {
      const seen = await standAt(page, me, face);
      const label = `${where} block ${JSON.stringify(block)}, champion at ${me}`;
      // On open ground: never inside a block.
      for (const o of list)
        expect(
          seen.at.x > o.x &&
            seen.at.x < o.x + o.w &&
            seen.at.y > o.y &&
            seen.at.y < o.y + o.h,
          `${label}: pet at ${seen.at.x},${seen.at.y} inside ${JSON.stringify(o)}`,
        ).toBe(false);
      // Where its picture meets a court block it stands behind, it is drawn behind.
      for (const b of seen.blocks)
        if (
          seen.at.y < b.front &&
          seen.at.y > b.top &&
          seen.box.right > b.left &&
          seen.box.left < b.right
        )
          expect(
            seen.depth,
            `${label}: over ${JSON.stringify(b)}`,
          ).toBeLessThan(b.depth);
    }
    await context.close();
  });
