import { expect, test } from "@playwright/test";
import { openHub, pushUntilBattle, snap, openPlayPanel, createRoom } from "./helpers";

for(const size of [{width:844,height:390},{width:844,height:280}]) {
  test(`mobile camera reveals themed foreground at the lower court edge ${size.height}`,async({browser},info)=>{
    const context=await browser.newContext({viewport:size,isMobile:true,hasTouch:true,deviceScaleFactor:2});
    try {
      const page=await context.newPage();
      await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/,async(route)=>{
        const response=await route.fetch();
        await route.fulfill({response,body:(await response.text()).replace(
          "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
          "window.__edgeGame=gameInstance;gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
        )});
      });
      const errors=await openHub(page);
      await page.evaluate(()=> (window as any).__room("pvp",{mode:"duel",phase:"playing",arena:"classic",pos:[800,882,1300,300]}));
      await openPlayPanel(page);await createRoom(page);
      await pushUntilBattle(page);
      for(const arena of ["classic","tide-pools","ember-forge","shifting-ruins"]){
        await page.evaluate((arena)=>{
          const w=window as any; w.__snap.arena=arena;w.__snap.remaining=95;
          const me=w.__snap.players.find((p:any)=>p.id==="me");Object.assign(me,{x:800,y:882,vx:0,vy:0,angle:Math.PI/2});
          w.__push();
        },arena);
        await expect.poll(()=>page.evaluate(()=>
          (window as any).__edgeGame.scene.getScene("arena").activeCourt
        )).toBe(arena);
        await expect.poll(()=>page.evaluate(()=>{
          const s=(window as any).__edgeGame.scene.getScene("arena");
          return s.cameras.main.worldView.bottom;
        })).toBeGreaterThan(990);
        const geometry=await page.evaluate(()=>{
          const s=(window as any).__edgeGame.scene.getScene("arena"),c=s.cameras.main;
          return {bottom:c.worldView.bottom,aprons:[...s.courtAprons].filter(([,i]:any)=>i.visible).map(([id,i]:any)=>({id,y:i.y,height:i.displayHeight})),zoom:c.zoomX===c.zoomY};
        });
        expect(geometry.bottom).toBeLessThanOrEqual(996.1);
        expect(geometry.aprons).toEqual([{id:arena,y:900,height:96}]);
        expect(geometry.zoom).toBe(true);
        await snap(page,info,`court-bottom-${arena}-${size.height}`);
      }
      // A different mode must hide all the cached foreground strips.
      expect(await page.evaluate(()=>{
        const w=window as any,s=w.__edgeGame.scene.getScene("arena");
        s.showArena("classic",true);
        return [...s.courtAprons.values()].some((i:any)=>i.visible);
      })).toBe(false);
      expect(errors).toEqual([]);
    } finally {await context.close();}
  });
}

// The PvP badge (and "Ring closing" under it) covers the top of a phone's
// arena, so the camera scrolls up past the stands by its height: what it
// shows there must still be painted (the far tiers, sea, forge wall or
// woods), never the empty background at the top edge.
for (const size of [{ width: 568, height: 320 }, { width: 667, height: 375 }, { width: 852, height: 393 }])
  test(`phone camera shows painted world above the stands at ${size.width}×${size.height}`, async ({ browser }, info) => {
    const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    try {
      const page = await context.newPage();
      await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
        const response = await route.fetch();
        await route.fulfill({
          response,
          body: (await response.text()).replace(
            "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
            "window.__edgeGame=gameInstance;gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
          ),
        });
      });
      const errors = await openHub(page);
      await page.evaluate(() => (window as any).__room("pvp", { mode: "duel", phase: "playing", arena: "classic", pos: [800, 30, 1300, 300] }));
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      for (const arena of ["classic", "tide-pools", "ember-forge", "shifting-ruins"])
        // 95 s left: the badge alone; 3 s left: "Ring closing" under it too.
        for (const remaining of [95, 3]) {
          await page.evaluate(
            ([arena, remaining]) => {
              const w = window as any;
              w.__snap.arena = arena;
              w.__snap.remaining = remaining;
              const me = w.__snap.players.find((p: any) => p.id === "me");
              Object.assign(me, { x: 800, y: 30, vx: 0, vy: 0 });
              w.__push();
            },
            [arena, remaining] as const,
          );
          await expect.poll(() => page.evaluate(() => (window as any).__edgeGame.scene.getScene("arena").activeCourt)).toBe(arena);
          // The camera has reached its top: it scrolled up past the stands.
          await expect
            .poll(() => page.evaluate(() => (window as any).__edgeGame.scene.getScene("arena").cameras.main.worldView.top), {
              message: "the camera scrolls up past the stands under the badge",
            })
            .toBeLessThan(-100);
          await page.waitForTimeout(400);
          const seen = await page.evaluate(() => {
            const s = (window as any).__edgeGame.scene.getScene("arena"),
              view = s.cameras.main.worldView;
            const painted = [...s.stands, ...(s.courtBeyond ?? [])]
              .filter(([, i]: any) => i.visible)
              .map(([, i]: any) => ({ top: i.y, bottom: i.y + i.displayHeight, left: i.x, right: i.x + i.displayWidth }));
            return { top: view.top, left: view.left, right: view.right, painted };
          });
          // Painted from the court's top edge up past the view's top, edge to edge.
          const top = Math.min(...seen.painted.map((p) => p.top));
          expect(top, `${arena} (${remaining} s left): painted up to the view's top`).toBeLessThanOrEqual(seen.top + 0.5);
          expect(seen.painted.length, `${arena}: the stands and the world beyond them are on`).toBe(2);
          expect(Math.max(...seen.painted.map((p) => p.bottom))).toBeGreaterThanOrEqual(0);
          for (const p of seen.painted) {
            expect(p.left).toBeLessThanOrEqual(seen.left);
            expect(p.right).toBeGreaterThanOrEqual(seen.right);
          }
          // The two pictures meet: no gap between the far side and the stands.
          const [a, b] = seen.painted.sort((x, y) => x.top - y.top);
          expect(Math.abs(a.bottom - b.top)).toBeLessThanOrEqual(0.5);
          await snap(page, info, `court-top-${arena}-${remaining}-${size.width}`);
        }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
