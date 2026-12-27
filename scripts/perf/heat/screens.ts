/** The screens a player rests on, each opened from a fresh Lobby. */
import type { Browser, Page } from "@playwright/test";
import {
  createRoom,
  hubMenu,
  openPlayPanel,
  openWardrobe,
  playMode,
  pushUntilBattle,
  startPractice,
  waitHubCoverGone,
} from "../../../tests/visual/helpers";
import { shopServer, taking } from "../../../tests/visual/shop-server";

const ME = "11111111-1111-4111-8111-111111111111";
/** The phone of the match report this was written for (Chrome, Android). */
export const PHONE = {
  viewport: { width: 832, height: 384 },
  deviceScaleFactor: Number(process.env.DPR ?? 2.8125),
  isMobile: true,
  hasTouch: true,
  userAgent:
    "Mozilla/5.0 (Linux; Android 16; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36",
};

export interface Screen {
  /** Settings → Graphics (High by default). */
  graphics?: "high" | "low";
  /** Voltkit's skin, or its own look. */
  skin?: string;
  go?: (page: Page) => Promise<void>;
}

const wait = (page: Page, ms: number) => page.waitForTimeout(ms);
const den = (page: Page, id: string) =>
  page.evaluate(async (id) => {
    const dens = await import(
      "/@fs" +
        (window as any).__heatRoot +
        "/apps/client/src/lobby-dens/index.ts"
    );
    const box = document.querySelector<HTMLElement>(".lobby-layer .den-art")!;
    await dens.showDen(box, id);
  }, id);
const party = (page: Page, friends: number) =>
  page.evaluate(
    ([me, friends]) =>
      (window as any).__sock.fire("party", {
        code: "PARTYE",
        leader: me,
        members: [
          { id: me, name: "tester", character: "voltkit" },
          ...["tidefin", "cindrake", "lumoth"]
            .slice(0, friends as number)
            .map((character, i) => ({
              id: `3333333${i}-3333-4333-8333-333333333333`,
              name: `Pal ${i}`,
              character,
            })),
        ],
      }),
    [ME, friends] as const,
  );

interface PlazaView {
  /** The time of day, 0 to 1 (0.42 midday, 0.95 night). */
  tod?: number;
  visitors?: number;
  walk?: boolean;
}
const plaza =
  ({ tod = 0.42, visitors = 0, walk = false }: PlazaView = {}) =>
  async (page: Page) => {
    await page.evaluate(() => {
      localStorage.setItem("ea-plaza-help", "1");
      localStorage.setItem("ea-plaza-gift-hint", "1");
    });
    await page.click('#hub-scenes [data-hub-scene="plaza"]');
    await waitHubCoverGone(page);
    await page.evaluate(
      ([tod, visitors, walk]) => {
        const w = window as any,
          world = w.__plazaWorld;
        w.__plaza.setTod(tod);
        // (The clock runs on after a while: hold it.)
        setInterval(() => w.__plaza.setTod(tod), 2000);
        w.__plazaPosition(1350, 1100);
        w.__plaza.place({ x: 1350, y: 1100, vx: 0, vy: 0 });
        const looks = [
          "voltkit",
          "tidefin",
          "cindrake",
          "astrabun",
          "coilemur",
        ];
        for (let i = 0; i < (visitors as number); i++) {
          const key = `c${i}`;
          world.join(key, `acct-${key}`, {
            name: `Visitor ${i}`,
            title: null,
            titleColor: null,
            level: 12,
            character: looks[i % looks.length],
            skin: null,
          });
          world.visitors.get(key).plaza = 1;
          const a = (i / (visitors as number)) * Math.PI * 2;
          Object.assign(world.bodyOf(key), {
            x: 1350 + Math.cos(a) * 230,
            y: 1100 + Math.sin(a) * 110,
          });
          w.__sock.fire("plaza-profiles", [world.profileOf(key)]);
        }
        if (walk) {
          let right = false;
          const turn = () => {
            for (const [key, type] of [
              [right ? "d" : "a", "keyup"],
              [right ? "a" : "d", "keydown"],
            ])
              dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }));
            right = !right;
          };
          turn();
          setInterval(turn, 2500);
        }
      },
      [tod, visitors, walk] as const,
    );
  };

/** A duel in the page (its simulation costs the page too: compare duels). */
const duel = async (page: Page) => {
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(async () => {
    const w = window as any,
      m = await import("/rooms.ts" as string),
      a = new m.Arena("PVP123", "duel");
    a.add("me", "Player 1", "voltkit");
    a.add("p2", "Player 2", "cindrake");
    a.start();
    a.phase = "playing";
    a.deadline = a.time + 1e6;
    a.players.forEach((p: any, i: number) => {
      p.x = 520 + i * 520;
      p.y = 300;
    });
    let tick = 0,
      cursor = 0,
      stepped = 0;
    const from = performance.now();
    setInterval(() => {
      const due = Math.floor(((performance.now() - from) * 30) / 1000);
      stepped = Math.max(stepped, due - 10);
      while (stepped++ < due) {
        tick++;
        a.players.forEach((p: any, i: number) => {
          p.hp = Math.max(p.hp, 60);
          const to = a.players[1 - i];
          a.submit(p, {
            ...m.blankInput(),
            seq: p.ack + 1,
            dx: Math.cos(tick / 20 + i),
            dy: Math.sin(tick / 20 + i),
            aimX: to.x,
            aimY: to.y,
            basic: true,
            skill: (tick + i * 11) % 90 === 0 ? ((tick / 90) | 0) % 3 : -1,
          });
        });
        a.tick();
        const s = a.snapshot();
        s.events = s.events.filter((e: any) => e.id > cursor);
        if (s.events.length) cursor = s.events.at(-1).id;
        w.__snap = m.packSnapshot(s);
        w.__push();
      }
      stepped--;
    }, 1000 / 30);
  });
  await wait(page, 4000);
};

const search = async (page: Page) => {
  await page.evaluate(() => {
    const w = window as any,
      base = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "quick-join"
        ? { ok: true, queued: true, online: 2 }
        : ev === "quick-leave"
          ? { ok: true }
          : base?.(ev, data);
  });
  await playMode(page, "quick");
  await page.locator("#quick-search").waitFor();
};

/**
 * What the game itself still does once the page says it is hidden. The
 * browser goes on showing it here, so its own savings (no frames, slower
 * timers) are not in this: a real hidden tab costs less.
 */
const hidden = (page: Page) =>
  page.evaluate(() => {
    for (const [key, value] of [
      ["hidden", true],
      ["visibilityState", "hidden"],
    ])
      Object.defineProperty(document, key as string, {
        configurable: true,
        get: () => value,
      });
    document.dispatchEvent(new Event("visibilitychange"));
  });

/** The results of a match won, its last court behind them. */
const results = async (page: Page) => {
  await page.evaluate(() => (window as any).__room("practice"));
  await openPlayPanel(page);
  await startPractice(page);
  await pushUntilBattle(page);
  await page.evaluate(() => {
    const w = window as any;
    delete w.__snap.practice;
    Object.assign(w.__snap, {
      phase: "finished",
      matchId: "heat",
      winner: "me",
      vsBot: true,
      scores: { me: 3, "target-ABC123": 0 },
    });
    w.__push();
  });
  await page.locator(".action-overlay h2").waitFor();
};

export const SCREENS: Record<string, Screen> = {
  lobby: {},
  "lobby-still-den": {
    go: (p) =>
      p.evaluate(() =>
        document
          .querySelector(".lobby-layer .den-art")!
          .classList.add("is-still"),
      ),
  },
  "lobby-hidden": { go: hidden },
  "lobby-goldmend": { skin: "voltkit-goldmend" },
  "lobby-friends": { go: (p) => party(p, 3) },
  "lobby-low": { graphics: "low" },
  "lobby-beach": { go: (p) => den(p, "beach") },
  "lobby-dojo": { go: (p) => den(p, "dojo") },
  "lobby-space": { go: (p) => den(p, "space") },
  shop: { go: (p) => hubMenu(p, "shop") },
  wardrobe: { go: openWardrobe },
  fighters: { go: (p) => hubMenu(p, "fighters") },
  settings: {
    go: (p) =>
      p.evaluate(() => document.getElementById("home-settings")!.click()),
  },
  search: { go: search },
  plaza: { go: plaza() },
  "plaza-night": { go: plaza({ tod: 0.95 }) },
  "plaza-walk": { go: plaza({ walk: true }) },
  "plaza-crowd": { go: plaza({ visitors: 20 }) },
  "plaza-low": { graphics: "low", go: plaza() },
  "plaza-settings": {
    go: async (p) => {
      await plaza()(p);
      await p.evaluate(() => document.getElementById("home-settings")!.click());
    },
  },
  "plaza-shop": {
    go: async (p) => {
      await plaza()(p);
      await p.click("#account-coins");
    },
  },
  "plaza-hidden": {
    go: async (p) => {
      await plaza()(p);
      await hidden(p);
    },
  },
  duel: { go: duel },
  results: { go: results },
};

/** A page as the phone's, dressed for `screen`, before it loads the game. */
export async function openPhone(browser: Browser, screen: Screen) {
  const context = await browser.newContext(PHONE);
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await page.addInitScript(
    ([graphics, root]) => {
      localStorage.setItem("ea-graphics", graphics);
      const w = window as any;
      w.__savedFighter = "voltkit";
      w.__heatRoot = root;
    },
    [screen.graphics ?? "high", process.cwd()] as const,
  );
  await shopServer(page, {
    ...taking("pet-quillpup-classic"),
    looks: screen.skin ? { voltkit: { skin: screen.skin, stage: 3 } } : {},
    cleared: screen.skin ? [] : ["voltkit"],
    owned: screen.skin ? [screen.skin] : [],
  });
  return { context, page };
}
