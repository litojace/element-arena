/* The 1.0 client given what the new server may send it: a "knockout" slot. */
import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openLobby,
  openPlayPanel,
  openWardrobe,
  pushUntilBattle,
  settle,
} from "./helpers";

const FINISH = "woolly-boulder-finish";
const watch = (page: Page) => {
  const bad: string[] = [];
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) bad.push(m.text());
    if (m.text().includes("finish")) bad.push(`said: ${m.text()}`);
  });
  page.on("request", (r) => {
    if (r.url().includes("finish")) bad.push(`asked: ${r.url()}`);
  });
  return bad;
};

for (const [name, knockout] of [
  ["null", null],
  ["a finish", FINISH],
] as const)
  test(`lobby, wardrobe, profile and friends with knockout ${name}`, async ({
    page,
  }) => {
    const bad = watch(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.addInitScript(
      ({ knockout }) => {
        const w = window as any;
        const loadout = {
          skin: null,
          aura: "mountain-aura",
          entrance: null,
          frame: null,
          victory: null,
          knockout,
        };
        w.__economyPatch = { owned: knockout ? [knockout] : [] };
        w.__raids = {
          clears: 0,
          totalClears: 0,
          highestPeril: 0,
          bestSeconds: null,
          titles: [],
          cosmetics: ["mountain-aura"],
          earned: ["mountain-aura"],
          bosses: {},
          loadout,
        };
        w.__friends = {
          code: "ABCDEF12",
          friends: [
            {
              id: "00000000-0000-4000-8000-0000000000aa",
              name: "Kai",
              online: true,
              activity: "menu",
              fighter: "tidefin",
              look: loadout,
            },
          ],
          incoming: [],
          outgoing: [],
        };
      },
      { knockout },
    );
    const errors = await openLobby(page);
    await openWardrobe(page);
    await settle(page);
    const slots = await page
      .locator(".fit-room [data-fit-slot]")
      .evaluateAll((e) => e.map((x) => x.getAttribute("data-fit-slot")));
    console.log("slots", name, slots.join(","));
    expect(slots).toContain("aura");
    expect(slots).not.toContain("knockout");
    await page.screenshot({ path: `${process.env.SHOTS}/v1-wardrobe-${name}.png` });
    expect(errors).toEqual([]);
    console.log("console", name, JSON.stringify(bad));
    expect(bad.filter((b) => /finish|knockout/i.test(b))).toEqual([]);
  });

for (const [name, knockout] of [
  ["none", undefined],
  ["null", null],
  ["a finish", FINISH],
] as const)
  test(`a duel's knockout, both fighters with knockout ${name}`, async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const bad = watch(page);
    await page.setViewportSize({ width: 844, height: 390 });
    const errors = await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(async (knockout) => {
      const w = window as any;
      const m = await import("/rooms.ts" as string);
      const a = new m.Arena("PVP123", "duel");
      a.serial = w.__arena?.serial ?? 0;
      a.add("me", "Player 1", "voltkit");
      a.add("foe", "Dummy", "cindrake");
      a.start();
      a.phase = "playing";
      a.deadline = a.time + 150;
      for (const p of a.players)
        p.raidLook = knockout === undefined ? {} : { aura: "mountain-aura", knockout };
      w.__arena = a;
      w.__tick = () => {
        a.tick();
        w.__snap = structuredClone(m.packSnapshot(a.snapshot()));
        w.__push();
      };
    }, knockout);
    const run = async (ticks: number) => {
      for (let i = 0; i < ticks; i++) {
        await page.evaluate(() => (window as any).__tick());
        await page.waitForTimeout(33);
      }
    };
    await run(30);
    await page.evaluate(() => {
      const a = (window as any).__arena;
      a.players[1].hp = 1;
      a.damage(a.players[1], 30, a.players[0].id);
    });
    console.log("toast", name, await page.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => !e.children.length && /selection is unavailable/.test(e.textContent ?? "")).length));
    await run(8);
    await page.screenshot({ path: `${process.env.SHOTS}/v1-ko-${name}.png` });
    await run(45);
    const after = await page.evaluate(() => ({
      phase: (window as any).__arena.phase,
      looks: (window as any).__arena.players.map((p: any) => p.raidLook),
      overlay: document.querySelector("#arena-overlay")?.textContent?.trim().slice(0, 80),
    }));
    console.log("after", name, JSON.stringify(after));
    expect(after.phase).toBe("intermission");
    expect(after.overlay).toBeTruthy();
    // On into the next round.
    await page.evaluate(() => {
      const a = (window as any).__arena;
      for (let i = 0; i < 4000 && a.phase !== "playing"; i++) a.tick();
    });
    await run(20);
    expect(await page.evaluate(() => (window as any).__arena.phase)).toBe("playing");
    expect(errors).toEqual([]);
    console.log("console", name, JSON.stringify(bad));
    expect(bad.filter((b) => /finish|knockout/i.test(b))).toEqual([]);
  });
