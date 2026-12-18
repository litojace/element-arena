/**
 * The previews' fights: the real server simulation run in the page
 * (tests/visual/harness/rooms.ts), every fighter played by the game's own
 * bot (apps/server/src/bot.ts, "hard": the level players meet), one arena
 * tick per filmed frame. Health is held above a floor so nobody is knocked
 * out mid-shot and the round's card never covers the fight.
 */
import type { Page } from "@playwright/test";
import { resolve } from "node:path";
import {
  createRoom,
  openPlayPanel,
  pushUntilBattle,
} from "../../../tests/visual/helpers";

/** The bot module, served by the harness's Vite server from the checkout. */
const BOT_URL = `/@fs${resolve("apps/server/src/bot.ts")}`;

export type Battle = {
  kind: "pvp" | "raid";
  /** pvp: duel, teams or ffa. */
  mode?: "duel" | "teams" | "ffa";
  /** pvp: the court (packages/shared ARENAS). raid: the boss id. */
  arena?: string;
  boss?: string;
  /** [name, champion] by seat; the first is "me", whom the camera follows. */
  fighters: [string, string][];
  /** Health floor as a share of full, by seat (default 0.3). */
  floors?: number[];
  seed?: number;
};

/** Opens the battle screen and swaps in a bot-played arena. */
export async function startBattle(page: Page, b: Battle) {
  await page.evaluate(
    (args) => (window as any).__room(...args),
    b.kind === "raid"
      ? ["raid", { boss: b.boss }]
      : ["pvp", { mode: b.mode, phase: "playing" }],
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(
    async ({ b, botUrl }) => {
      const w = window as any;
      const m = await import("/rooms.ts");
      const { BotBrain } = await import(/* @vite-ignore */ botUrl);
      const a: any =
        b.kind === "raid"
          ? m.createRaidArena("RAID42", b.boss)
          : new m.Arena("PVP123", b.mode);
      // Carry on the event numbering, or the client skips the casts.
      a.serial = (w.__arena?.serial ?? 0) + 5000;
      if (b.arena) a.arenaId = b.arena;
      const seats = ["me", "p2", "p3", "p4"];
      b.fighters.forEach(([name, champion]: [string, string], i: number) => {
        a.add(seats[i], name, champion);
        a.bots.set(
          seats[i],
          new BotBrain(seats[i], "hard", (b.seed ?? 7) * 1009 + i),
        );
      });
      if (b.kind === "raid") a.configure(1);
      a.start();
      a.phase = "playing";
      if (b.kind === "raid") a.raid.gilded = false;
      const heroes = a.players.filter((p: any) => !p.raidBoss);
      const full = heroes.map((p: any) => p.hp);
      w.__arena = a;
      w.__previewUlt = new Set<string>();
      w.__previewTick = () => {
        // A forced ultimate: that seat's bot steps aside for one tick.
        const forced: any[] = [];
        for (const id of w.__previewUlt) {
          const p = a.players.find((q: any) => q.id === id);
          const brain = a.bots.get(id);
          a.bots.delete(id);
          forced.push([id, brain]);
          const foe = a.players
            .filter((q: any) => q !== p && q.team !== p.team && q.hp > 0)
            .sort(
              (x: any, y: any) =>
                Math.hypot(x.x - p.x, x.y - p.y) -
                Math.hypot(y.x - p.x, y.y - p.y),
            )[0];
          p.ult = 100;
          a.submit(p, {
            ...m.blankInput(),
            seq: p.ack + 1,
            aimX: foe?.x ?? p.x,
            aimY: foe?.y ?? p.y,
            skill: m.ULT_SLOT,
          });
        }
        w.__previewUlt.clear();
        a.tick();
        for (const [id, brain] of forced) a.bots.set(id, brain);
        for (const [i, h] of heroes.entries())
          h.hp = Math.max(h.hp, full[i] * (b.floors?.[i] ?? 0.3));
        if (a.deadline !== undefined) a.deadline = a.time + 84;
        w.__snap = m.packSnapshot(a.snapshot());
        w.__push();
      };
    },
    { b, botUrl: BOT_URL },
  );
}

/** One arena tick, then the snapshot to the client. */
export async function tick(page: Page, ultFor: string[] = []) {
  await page.evaluate((ids) => {
    const w = window as any;
    for (const id of ids) w.__previewUlt.add(id);
    w.__previewTick();
  }, ultFor);
}
