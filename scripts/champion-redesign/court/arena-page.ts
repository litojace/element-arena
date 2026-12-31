// A phone in landscape with the running game on it, in one of FIGHTS, today's
// champions or the redesigned ones. The fight itself is scripted here, the
// same for both.
import type { Browser, Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../../tests/visual/helpers";
import type {
  RedesignCast,
  RedesignCrops,
} from "../../../tests/visual/harness/redesign";
import { LEARNED_GENERATION } from "../../../apps/client/src/battle-quality";
import type { Fight } from "./fights";

const PHONE = {
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};
/**
 * Runs `work` on the page once the fight stands ready. There,
 * `__tick()` moves the fight 1/30 s on and hands the game its snapshot, and
 * `__win()` ends the round for the first fighter.
 */
export async function withFight(
  browser: Browser,
  fight: Fight,
  cast: RedesignCast | null,
  work: (page: Page) => Promise<void>,
  {
    crops = {},
    graphics = "high",
    prepare,
  }: {
    crops?: RedesignCrops;
    graphics?: "high" | "medium" | "low";
    prepare?: (page: Page) => Promise<void>;
  } = {},
) {
  const context = await browser.newContext(PHONE);
  try {
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
    await page.addInitScript(
      ({ cast, crops, graphics, learned }) => {
        Object.assign(window, { __redesign: cast, __redesignCrops: crops });
        // Medium is a level only Auto settles on (battle-quality.ts).
        if (graphics === "medium") {
          localStorage.setItem("ea-graphics", "auto");
          localStorage.setItem("ea-battle-quality", graphics);
          localStorage.setItem("ea-battle-learned", learned);
        } else localStorage.setItem("ea-graphics", graphics);
        let seed = 0x5eed;
        Math.random = () => {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          return seed / 4294967296;
        };
      },
      { cast, crops, graphics, learned: LEARNED_GENERATION },
    );
    await exposeBattleGame(page, "__game");
    await prepare?.(page);
    await openHub(page);
    await page.evaluate(
      (mode) => (window as any).__room("pvp", { mode, phase: "playing" }),
      fight.mode,
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(startFight, fight);
    await work(page);
  } finally {
    await context.close();
  }
}

/** In the page: everyone circles their own spot, aims at a rival and casts. */
async function startFight({ mode, court, cast, skins, standing }: Fight) {
  const w = window as any;
  const m = await import("/rooms.ts" as string);
  const a = new m.Arena("PVP123", mode);
  // Carry on the event numbering: the client skips events it has passed.
  a.serial = w.__arena?.serial ?? 0;
  cast.forEach((id, i) => a.add(i ? `p${i}` : "me", `Player ${i + 1}`, id));
  skins?.ids.forEach((skin, i) => {
    a.players[i].championLooks = {
      [cast[i]]: { skin, stage: skins.stage ?? 3 },
    };
  });
  a.fixedCourt = court;
  a.start();
  a.phase = "playing";
  a.deadline = a.time + 1000;
  // Below the middle, clear of the pale court's ice and boulders.
  const spots = cast.map((_, i) =>
    standing
      ? { x: standing.x + i * 85, y: standing.y }
      : {
          x: 690 + (i % 2) * 150 + Math.floor(i / 2) * 50,
          y: 610 + Math.floor(i / 2) * 105,
        },
  );
  a.players.forEach((p: any, i: number) => Object.assign(p, spots[i]));
  let tick = 0;
  /** Standing, they look down, left and up, a second each. */
  const VIEWS = [
    [0, 200],
    [-200, 0],
    [0, -200],
  ];
  w.__tick = () => {
    tick++;
    if (standing) {
      const [x, y] = VIEWS[Math.floor(tick / 30) % VIEWS.length];
      a.players.forEach((p: any) =>
        a.submit(p, {
          ...m.blankInput(),
          seq: p.ack + 1,
          aimX: p.x + x,
          aimY: p.y + y,
        }),
      );
      a.tick();
      w.__snap = m.packSnapshot(a.snapshot());
      w.__push();
      return;
    }
    a.players.forEach((p: any, i: number) => {
      p.hp = Math.max(p.hp, 500);
      p.ult = 100;
      const rival = a.players[(i + 1) % a.players.length];
      const mine = tick - i * 8;
      // Round its own spot, and back to it after a push.
      const turn = tick / 14 + i * 1.7;
      const dx = spots[i].x + Math.cos(turn) * 45 - p.x,
        dy = spots[i].y + Math.sin(turn) * 45 - p.y;
      const far = Math.max(12, Math.hypot(dx, dy));
      a.submit(p, {
        ...m.blankInput(),
        seq: p.ack + 1,
        dx: dx / far,
        dy: dy / far,
        aimX: rival.x,
        aimY: rival.y,
        basic: tick > 60,
        skill:
          mine > 90 && mine % 45 === 0 ? (Math.floor(mine / 45) + i) % 4 : -1,
      });
    });
    a.tick();
    w.__snap = m.packSnapshot(a.snapshot());
    w.__push();
  };
  /** The first fighter, and its team, wins the round: they celebrate. */
  w.__win = () => {
    a.phase = "intermission";
    a.deadline = a.time + 5;
    a.roundWinner = "me";
    a.roundWinnerTeam = a.players[0].team;
  };
  w.__arena = a;
}
