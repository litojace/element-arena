/** A match's greeting, its fighting and its celebration, and the Plaza, at
 * each level (README.md). */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  openPlaza,
  pushUntilBattle,
  skipTour,
} from "../../tests/visual/helpers";
import {
  CHAMPION,
  FRIEND,
  LEVELS,
  LOOK,
  PET,
  SIZES,
  SKIN,
  openPlayer,
  wanted,
} from "./player";

const OUT = resolve(process.env.OUT ?? "cosmetic-levels");
const FPS = 30;
/** Seconds into each phase a picture is taken. */
const MOMENTS: Record<string, { phase: string; at: number[] }> = {
  entrance: { phase: "countdown", at: list("ENTRANCE_AT", [0.15, 0.5, 1]) },
  fight: { phase: "playing", at: [1] },
  victory: { phase: "intermission", at: list("VICTORY_AT", [0.15, 0.9, 2]) },
};
function list(name: string, fallback: number[]) {
  const v = process.env[name];
  return v ? v.split(",").map(Number) : fallback;
}

for (const level of wanted("LEVELS", LEVELS))
  for (const size of SIZES)
    test(`fight at ${level}, ${size.width}`, async ({ browser }) => {
      mkdirSync(OUT, { recursive: true });
      const page = await openPlayer(browser, level, size);
      await exposeBattleGame(page, "__battle");
      await page.clock.install();
      await skipTour(page);
      await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("pvp", { mode: "teams", phase: "playing" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await page.evaluate(
        async ({ champion, skin, look, pet, friend, friendX }) => {
          const w = window as any;
          const m = await import("/rooms.ts" as string);
          const a = new m.Arena("PVP123", "teams");
          // Carry on the event numbering (the client skips passed events).
          a.serial = w.__arena?.serial ?? 0;
          a.add("me", "tester", champion);
          a.add("pal", friend.name, friend.character);
          a.add("foe", "Foe", "mossloth");
          a.start();
          a.arenaId = "classic";
          a.deadline = a.time + 185;
          const species = pet.split("-")[1];
          const [me, pal, foe] = a.players;
          Object.assign(me, {
            x: 700,
            y: 500,
            team: 0,
            raidLook: look,
            championLooks: { [champion]: { skin, stage: 3 } },
            pet: { species, skin: pet, power: false },
          });
          Object.assign(pal, {
            // (FRIEND_X: further off, to see one piece by itself.)
            x: friendX,
            y: 500,
            team: 0,
            raidLook: { ...friend.look, victory: "trophy-victory" },
            championLooks: { [friend.character]: friend.skin },
          });
          Object.assign(foe, { x: 1500, y: 610, team: 1 });
          w.__arena = a;
          w.__tick = () => {
            for (const p of a.players) p.hp = Math.max(p.hp, 100);
            a.tick();
            me.angle = pal.angle = Math.PI / 2;
            w.__snap = structuredClone(m.packSnapshot(a.snapshot()));
            w.__push();
          };
        },
        {
          champion: CHAMPION,
          skin: SKIN,
          look: LOOK,
          pet: PET,
          friend: FRIEND,
          friendX: Number(process.env.FRIEND_X ?? 930),
        },
      );
      const step = async (frames: number) => {
        for (let i = 0; i < frames; i++) {
          await page.evaluate(() => (window as any).__tick());
          await page.clock.runFor(1000 / FPS);
        }
      };
      const phase = (name: string) =>
        page.evaluate((name) => {
          const a = (window as any).__arena;
          a.phase = name;
          a.deadline = a.time + 30;
          if (name === "intermission") a.roundWinnerTeam = 0;
        }, name);
      await phase("playing");
      // The fighters' art loads in real time.
      for (let i = 0; i < 3; i++) {
        await step(8);
        await page.waitForTimeout(700);
      }
      await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
      await step(45);
      await page.addStyleTag({
        content: `#arena-overlay, .touch-pad, .touch-pad * { visibility: hidden !important; }`,
      });
      for (const [name, { phase: to, at }] of Object.entries(MOMENTS)) {
        await phase(to);
        let frame = 0;
        for (const s of at) {
          const target = Math.round(s * FPS);
          await step(target - frame);
          frame = target;
          await page.screenshot({
            path: join(
              OUT,
              `${name}-${s.toFixed(2)}__${level}__${size.width}.png`,
            ),
            animations: "allow",
          });
        }
      }
      await page.context().close();
    });

for (const level of wanted("LEVELS", LEVELS))
  for (const size of SIZES)
    test(`plaza at ${level}, ${size.width}`, async ({ browser }) => {
      mkdirSync(OUT, { recursive: true });
      const page = await openPlayer(browser, level, size);
      await skipTour(page);
      await openPlaza(page);
      // Their pet comes along (the server reads it: plaza-appearance.ts).
      await page.evaluate(
        (skin) =>
          (window as any).__plazaWorld.updateProfile("local", {
            pet: { species: skin.split("-")[1], skin },
          }),
        PET,
      );
      await page.waitForTimeout(6000);
      await page.screenshot({
        path: join(OUT, `plaza__${level}__${size.width}.png`),
        animations: "allow",
      });
      await page.context().close();
    });
