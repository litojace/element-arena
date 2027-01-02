import { expect, test } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";

/**
 * What six titles cost in a fight: six nameplates, each moved every frame as
 * the game moves them, over a real court. Compared in one page, in turns:
 * no title, today's, direction 1, direction 2. Prints main-thread time.
 */
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
const WORN = [
  ["Stormbreaker of the Spire", "#8edfff"],
  ["Lone Mountain", "#c9a46a"],
  ["Mountain Conqueror", "#ffcf66"],
  ["Stormbreaker of the Spire", "#8edfff"],
  ["Lone Mountain", "#c9a46a"],
  ["Cragbreaker", "#e5bc73"],
];
const SECONDS = 3;
test("six titles moving", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "ffa", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(
    async ({ here, worn }) => {
      const load = (p: string) => import(/* @vite-ignore */ p);
      await load(`${here}/titles-page.css`);
      await load(`${here}/places.css`);
      const { dressTitle } = await load(`${here}/titles.ts`);
      const { titleTag } = await load(
        here.replace(
          "scripts/achievement-drafts",
          "apps/client/src/title-tag.ts",
        ),
      );
      const real = document.querySelector<HTMLElement>(".battle-nameplate")!;
      const plates = worn.map(() => {
        const plate = real.cloneNode(true) as HTMLElement;
        plate.removeAttribute("data-fighter");
        real.parentElement!.append(plate);
        return plate;
      });
      const w = window as any;
      w.__wear = (look: string) =>
        plates.forEach((plate, i) => {
          const line = plate.querySelector<HTMLElement>(".player-title")!;
          line.hidden = look === "none";
          line.innerHTML =
            look === "none"
              ? ""
              : titleTag(worn[i][0], worn[i][1], { scene: true });
          if (look === "1" || look === "2")
            dressTitle(line.firstElementChild, Number(look));
        });
      w.__frames = 0;
      const move = (t: number) => {
        w.__frames++;
        plates.forEach((plate, i) => {
          plate.style.transform = `translate3d(${(150 + i * 90 + 60 * Math.sin(t / 700 + i)).toFixed(1)}px, ${(120 + (i % 3) * 70 + 30 * Math.cos(t / 900 + i)).toFixed(1)}px, 0) translate(-50%, -100%)`;
        });
        requestAnimationFrame(move);
      };
      requestAnimationFrame(move);
    },
    { here: HERE, worn: WORN },
  );
  const client = await context.newCDPSession(page);
  await client.send("Performance.enable");
  const read = async () => {
    const { metrics } = await client.send("Performance.getMetrics");
    const of = (n: string) => metrics.find((m) => m.name === n)!.value;
    return {
      task: of("TaskDuration"),
      style: of("RecalcStyleDuration"),
      layout: of("LayoutDuration"),
      nodes: of("Nodes"),
      frames: await page.evaluate(() => (window as any).__frames as number),
    };
  };
  const rows: Record<string, number[][]> = {};
  for (let round = 0; round < 3; round++)
    for (const look of ["none", "today", "1", "2"]) {
      await page.evaluate((l) => (window as any).__wear(l), look);
      await page.waitForTimeout(700);
      const a = await read();
      await page.waitForTimeout(SECONDS * 1000);
      const b = await read(),
        frames = b.frames - a.frames;
      expect(frames).toBeGreaterThan(5);
      (rows[look] ??= []).push([
        ((b.task - a.task) * 1000) / frames,
        ((b.style - a.style) * 1000) / frames,
        ((b.layout - a.layout) * 1000) / frames,
        frames / SECONDS,
      ]);
    }
  for (const [look, runs] of Object.entries(rows)) {
    const middle = [0, 1, 2, 3].map(
      (k) => runs.map((r) => r[k]).sort((x, y) => x - y)[1],
    );
    console.log(
      `COST ${look}: task ${middle[0].toFixed(2)} ms/frame, style ${middle[1].toFixed(3)}, layout ${middle[2].toFixed(3)}, ${middle[3].toFixed(1)} fps`,
    );
  }
  await context.close();
});
