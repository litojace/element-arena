import { expect, test, type Page } from "@playwright/test";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";
import { RULES } from "../../packages/shared/src/index";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/**
 * In a match, everything that lies on the ground under a fighter stays at
 * its shadow's level while a jump lifts the body (owner, 16 Dec: "aura luôn
 * được pin down ở mặt đất ngang level với shadow"). The match draws the
 * body at `y - jump` and hands the rig the shadow's centre (feetY,
 * battle/arena-scene.ts); before, a skin's floor rings rose with the jump
 * while the shadow and the Aura stayed down. This drives a real duel with
 * "me" held at three heights of a jump, wearing a Mythical at its last
 * stage and the Founder aura, and checks that the ground the skin's
 * effects are handed is the shadow's. VISUAL_SHOTS keeps each frame, with
 * a cyan line along the shadow's centre (GROUND_LINE), for a person to
 * look at.
 */
const SIZES = [
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;
/** Two Mythicals whose Awakening rings lie on the floor. */
const LOOKS = [
  { champion: "shadopus", skin: "shadopus-nebula" },
  { champion: "voltkit", skin: "voltkit-stormcrown" },
];
/** Time left in the air (s) for no lift, half a jump's height and its top
 * (the match's arc: sin((1 - left / jumpDuration) * PI) * 45). */
const AIRBORNE = [0, RULES.jumpDuration * 0.837, RULES.jumpDuration / 2];
/** Set while the frames are taken: a cyan line along the shadow's centre. */
const GROUND_LINE = process.env.GROUND_LINE === "1";

/** Record what the match hands its ground and its skin effects, per frame. */
async function instrument(page: Page) {
  await page.route(/\/skins\/skin-fx\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch(),
      body = await response.text(),
      marker = "  if (!art) return;\n  trail(ctx, art);";
    expect(body, "skin-fx.ts: drawSkinFx's start").toContain(marker);
    await route.fulfill({
      response,
      body: body.replace(
        marker,
        "  if (art) globalThis.__groundSeen = groundY(ctx);\n" + marker,
      ),
    });
  });
  await page.route(/\/battle\/arena-scene\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch(),
      body = await response.text(),
      // Served after Vite's transform: the colour may come as decimal.
      marker =
        /g\.fillStyle\((?:0x081f19|532249), SHADOW_ALPHA \* shown\)\.fillEllipse\(/;
    expect(body, "arena-scene.ts: the shadow's fill").toMatch(marker);
    const line = GROUND_LINE
      ? "g.lineStyle(1, 0x00ffff, 1).lineBetween(x - 70, feetY, x + 70, feetY);"
      : "";
    await route.fulfill({
      response,
      body: body.replace(
        marker,
        (fill) =>
          `if (p.id === "me") { globalThis.__shadowSeen = feetY; globalThis.__liftSeen = jump; ${line} }` +
          fill,
      ),
    });
  });
}

/** A duel where "me" wears `look` and stands still in the air, `left`
 * seconds before landing; snapshots go out at 30 Hz. */
async function hold(page: Page, look: (typeof LOOKS)[number], left: number) {
  await page.evaluate(
    async ({ look, left, aura }) => {
      const w = window as any;
      clearInterval(w.__hold);
      const m = await import("/rooms.ts");
      const a = new m.Arena("PVP123", "duel");
      a.serial = w.__arena?.serial ?? 0;
      a.add("me", "Player 1", look.champion);
      a.add(
        "dummy",
        "Dummy",
        look.champion === "voltkit" ? "cindrake" : "voltkit",
      );
      a.start();
      a.phase = "playing";
      a.deadline = a.time + 1e6;
      const [me, dummy] = a.players;
      me.championLooks = { [look.champion]: { skin: look.skin, stage: 3 } };
      me.raidLook = { aura };
      me.x = 650;
      me.y = 450;
      me.angle = Math.PI / 2;
      dummy.x = 1100;
      dummy.y = 450;
      w.__arena = a;
      w.__hold = setInterval(() => {
        me.jumpUntil = left > 0 ? a.time + left : 0;
        me.vx = me.vy = 0;
        w.__snap = m.packSnapshot(a.snapshot());
        w.__push();
      }, 1000 / 30);
    },
    { look, left, aura: FOUNDER_PACK.auraId },
  );
}

/** What the last frames recorded, once the held pose has settled. */
async function seen(page: Page, left: number) {
  const lift =
    left > 0 ? Math.sin((1 - left / RULES.jumpDuration) * Math.PI) * 45 : 0;
  await expect
    .poll(() => page.evaluate(() => (window as any).__liftSeen as number), {
      timeout: 30_000,
    })
    .toBeCloseTo(lift, 1);
  // The new fighter's skin art loads, then its effects draw.
  await expect
    .poll(() => page.evaluate(() => typeof (window as any).__groundSeen), {
      timeout: 30_000,
    })
    .toBe("number");
  await page.waitForTimeout(400);
  return page.evaluate(() => {
    const w = window as any;
    return {
      ground: w.__groundSeen as number,
      shadow: w.__shadowSeen as number,
      lift: w.__liftSeen as number,
    };
  });
}

for (const size of SIZES)
  test(`a skin's floor stays on the shadow through a jump at ${label(size)}`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
      deviceScaleFactor: size.phone ? 3 : 2,
    });
    try {
      const page = await context.newPage();
      await instrument(page);
      const errors = await openHub(page);
      if (size.island) await setInsets(page, ISLAND);
      await page.evaluate(() =>
        (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      const measured: string[] = [];
      for (const look of LOOKS)
        for (const left of AIRBORNE) {
          await page.evaluate(() => {
            delete (window as any).__groundSeen;
            delete (window as any).__liftSeen;
          });
          await hold(page, look, left);
          const s = await seen(page, left);
          measured.push(
            `${look.skin} lifted ${s.lift.toFixed(1)}: ground ${s.ground.toFixed(2)}, shadow ${s.shadow.toFixed(2)}`,
          );
          await snap(
            page,
            info,
            `ground-pinned-${look.skin}-lift${Math.round(s.lift)}-${label(size)}`,
          );
          // Soft: every height is looked at and kept, then the test fails.
          expect
            .soft(
              Math.abs(s.ground - s.shadow),
              `${look.skin} lifted ${s.lift.toFixed(1)} px: the floor's ground vs the shadow's`,
            )
            .toBeLessThan(0.01);
        }
      await info.attach("measured", { body: measured.join("\n") });
      await page.evaluate(() => clearInterval((window as any).__hold));
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
