import { expect, test, type Page } from "@playwright/test";
import {
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
  startPractice,
} from "./helpers";

// A pet in battle (docs/pets.md, pets/pet-follow.ts): it trots after its
// champion, smaller than the champion, behind it; its power pops its word
// over it; an ultimate's name sweeps in over the caster. None of it blocks
// the fight: the popups are gone again within about a second and a half.
async function practice(page: Page) {
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch(),
      body = await response.text();
    const marker =
      "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);";
    expect(body).toContain(marker);
    await route.fulfill({
      response,
      body: body.replace(marker, "window.__petGame=gameInstance;" + marker),
    });
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("practice", {
      arena: "classic",
      pos: [900, 640, 1300, 260],
      character: "voltkit",
    }),
  );
  await page.evaluate(() => {
    const me = (window as any).__snap.players.find((p: any) => p.id === "me");
    me.pet = {
      species: "quillpup",
      skin: "pet-quillpup-cometking",
      power: true,
    };
    const them = (window as any).__snap.players.find((p: any) => p.id !== "me");
    if (them)
      them.pet = {
        species: "shellkin",
        skin: "pet-shellkin-bubblewizard",
        power: false,
      };
  });
  await openPlayPanel(page);
  await startPractice(page);
  await pushUntilBattle(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "playing";
    w.__snap.remaining = 90;
    w.__push();
  });
  await page.waitForTimeout(600);
  return errors;
}
/** The scene's pet for the player, where it stands, and the champion's. */
const pet = (page: Page) =>
  page.evaluate(() => {
    const scene = (window as any).__petGame.scene.getScene("arena");
    const follower = scene.pets.get("me");
    const image = follower?.image;
    const me = scene.positions?.get?.("me");
    // Drawn as one picture, or part by part (pet-rig.ts): what shows.
    const parts = [...(follower?.images?.values() ?? [])];
    const shown = [image, ...parts].filter((i: any) => i?.visible);
    const box = shown.reduce(
      (b: any, i: any) => {
        const r = i.getBounds();
        return {
          top: Math.min(b.top, r.top),
          bottom: Math.max(b.bottom, r.bottom),
          left: Math.min(b.left, r.left),
          right: Math.max(b.right, r.right),
        };
      },
      { top: Infinity, bottom: -Infinity, left: Infinity, right: -Infinity },
    );
    return image
      ? {
          visible: shown.length > 0,
          inParts: parts.some((i: any) => i.visible) && !image.visible,
          height: box.bottom - box.top,
          x: (box.left + box.right) / 2,
          me: me ? { x: me.x as number } : null,
          // Popups float on their own or in a group (an ultimate's name
          // rides in a container with its band, kept inside the view).
          texts: scene.children.list
            .flatMap((c: any) =>
              c.type === "Container" && c.active ? c.list : [c],
            )
            .filter((c: any) => c.type === "Text" && c.active).length as number,
        }
      : null;
  });

for (const size of [
  { width: 844, height: 390 },
  { width: 1280, height: 720 },
])
  test(`a pet follows its champion and its power pops at ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const phone = size.height < 500;
    const context = await browser.newContext({
      viewport: size,
      isMobile: phone,
      hasTouch: phone,
    });
    const page = await context.newPage();
    const errors = await practice(page);
    await expect
      .poll(async () => JSON.stringify(await pet(page)), { timeout: 20_000 })
      .toContain('"visible":true');
    // It moves part by part, like its champion (pet-rig.ts), at the
    // battle's usual graphics.
    await expect
      .poll(async () => (await pet(page))?.inParts, { timeout: 20_000 })
      .toBe(true);
    const p = (await pet(page))!;
    // A bit smaller than the champion (who stands about 60 world px).
    expect(p.height).toBeGreaterThan(26);
    expect(p.height).toBeLessThan(60);
    // Alive while it stands: its parts move (breathing, a blink, its tail).
    const pose = () =>
      page.evaluate(() =>
        JSON.stringify(
          (window as any).__petGame.scene.getScene("arena").pets.get("me").anim
            .pose,
        ),
      );
    const first = await pose();
    await expect.poll(pose).not.toBe(first);
    await snap(page, info, `pet-battle-${size.width}-follow`);
    // It turns as its champion goes (owner, 4 Dec: "tướng đi hướng nào nó
    // đi theo hướng đó"): its back trotting up, its side across, its face
    // down; standing, the way its champion faces.
    const views = (dx: number, dy: number) =>
      page.evaluate(
        async ([dx, dy]) => {
          const w = window as any,
            scene = w.__petGame.scene.getScene("arena"),
            follower = scene.pets.get("me"),
            me = w.__snap.players.find((p: any) => p.id === "me"),
            seen = new Set<string>();
          for (let i = 0; i < 16; i++) {
            me.x += dx;
            me.y += dy;
            me.vx = dx * 20;
            me.vy = dy * 20;
            w.__push();
            await new Promise((r) => setTimeout(r, 50));
            seen.add(follower.view);
          }
          me.vx = me.vy = 0;
          w.__push();
          return [...seen];
        },
        [dx, dy],
      );
    // Standing, the way its champion faces. (Your own champion faces where
    // you aim, on your screen: the other player's pet is told by the
    // server alone.) A step first: a champion standing a while has its pet
    // off wandering (pet-roam.ts), checked below.
    const facing = (angle: number) =>
      page.evaluate(async (angle) => {
        const w = window as any,
          them = w.__snap.players.find((p: any) => p.id !== "me"),
          follower = w.__petGame.scene.getScene("arena").pets.get(them.id);
        them.x += 4;
        w.__push();
        await new Promise((r) => setTimeout(r, 100));
        them.angle = angle;
        them.vx = them.vy = 0;
        w.__push();
        await new Promise((r) => setTimeout(r, 1200));
        return follower?.view as string | undefined;
      }, angle);
    expect(await views(0, -12)).toContain("back");
    expect(await views(12, 0)).toContain("side");
    expect(await views(0, 12)).toContain("front");
    expect(await facing(-Math.PI / 2)).toBe("back");
    await snap(page, info, `pet-battle-${size.width}-up`);
    expect(await facing(0)).toBe("side");
    expect(await facing(Math.PI / 2)).toBe("front");
    // A champion standing a while: its pet sits at heel, and now and then
    // goes on a little errand round it, away from its heel, to sniff or do
    // a trick (owner, 4 Dec: "đứng ngoan ngoãn hơn xong rồi lâu lâu làm
    // những hành động cute"). Its heel is where it stands now (it just
    // came back). How long it sits between errands is pet-roam.test.ts's:
    // here its rests are cut short, to see the errands in a real match.
    const roam = () =>
      page.evaluate(() => {
        const w = window as any,
          them = w.__snap.players.find((p: any) => p.id !== "me"),
          f = w.__petGame.scene.getScene("arena").pets.get(them.id),
          at = f.where() ?? { x: NaN, y: NaN };
        if (!f.roam.active) f.roam.nextIn = Math.min(f.roam.nextIn, 0.3);
        return {
          active: f.roam.active as boolean,
          trick: !!f.trick,
          x: at.x as number,
          y: at.y as number,
          // From its champion, in world px.
          gap: Math.hypot(at.x - them.x, at.y - them.y),
        };
      });
    const heel = await roam();
    let sawTrick = false,
      went = 0;
    await expect
      .poll(
        async () => {
          const r = await roam();
          sawTrick ||= r.active && r.trick;
          went = Math.max(went, Math.hypot(r.x - heel.x, r.y - heel.y));
          return r.active && sawTrick && went > 20;
        },
        { timeout: 40_000, intervals: [100] },
      )
      .toBe(true);
    // Never far from its champion: within its ring (46–66 world px).
    expect((await roam()).gap).toBeLessThan(105);
    await snap(page, info, `pet-battle-${size.width}-roam`);
    // Its power, then an ultimate.
    await page.evaluate(() => {
      const w = window as any;
      const me = w.__snap.players.find((p: any) => p.id === "me");
      w.__snap.events = [
        {
          id: 95001,
          kind: "pet",
          owner: "me",
          target: "me",
          power: "thorns",
          x: me.x,
          y: me.y,
          color: 0xff8a5b,
        },
        {
          id: 95002,
          kind: "cast",
          owner: "me",
          abilityId: "thunderstorm",
          x: me.x,
          y: me.y,
          color: 0xffe18b,
        },
      ];
      w.__push();
      w.__snap.events = [];
    });
    await page.waitForTimeout(350);
    // Counted before the picture: a 1280 px shot on this CPU renderer can
    // take longer than the popups last.
    const shown = (await pet(page))!.texts;
    await snap(page, info, `pet-battle-${size.width}-popups`);
    expect(shown).toBeGreaterThanOrEqual(2);
    // Gone again: nothing stays in the way.
    await page.waitForTimeout(1800);
    expect((await pet(page))!.texts).toBeLessThanOrEqual(shown - 2);
    // You take a round: over the break your pet celebrates beside you,
    // facing you (owner, 4 Dec: "cho pet trong trận cũng làm trò khi
    // thắng"), a cheer, a spin round through its sides (its back too: a
    // turn, not a card's flip), a hop and a dance. Watched each frame:
    // CI's slow renderer may look late.
    await page.evaluate(() => {
      const w = window as any,
        f = w.__petGame.scene.getScene("arena").pets.get("me");
      w.__won = { tricks: [] as string[], spinViews: [] as string[] };
      const look = () => {
        const r = w.__won,
          t = f.trick as string | null;
        if (t && r.tricks[r.tricks.length - 1] !== t) r.tricks.push(t);
        if (t === "spin" && !r.spinViews.includes(f.anim.view))
          r.spinViews.push(f.anim.view);
        requestAnimationFrame(look);
      };
      look();
      w.__snap.phase = "intermission";
      w.__snap.roundWinner = "me";
      w.__snap.roundWinnerTeam = 0;
      w.__snap.remaining = 60;
      w.__push();
    });
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const r = (window as any).__won;
            return (
              r.tricks.includes("cheer") &&
              r.tricks.includes("spin") &&
              r.tricks.includes("hop") &&
              ["front", "side", "back"].every((v) => r.spinViews.includes(v))
            );
          }),
        { timeout: 20_000 },
      )
      .toBe(true);
    // Mid-dance, for the eye.
    await expect
      .poll(
        () =>
          page.evaluate(
            () =>
              (window as any).__petGame.scene.getScene("arena").pets.get("me")
                .trick,
          ),
        { timeout: 20_000, intervals: [50] },
      )
      .toBe("dance");
    expect(
      await page.evaluate(
        () =>
          (window as any).__petGame.scene.getScene("arena").pets.get("me").view,
      ),
    ).toBe("front");
    await snap(page, info, `pet-battle-${size.width}-won`);
    // The match won: the results sheet covers the arena, and the pet
    // stops (owner, 4 Dec: only between rounds).
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.phase = "finished";
      w.__snap.winner = "me";
      w.__push();
    });
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            (window as any).__petGame.scene.getScene("arena").pets.get("me")
              .trick,
        ),
      )
      .toBe(null);
    expect(errors).toEqual([]);
    await context.close();
  });
