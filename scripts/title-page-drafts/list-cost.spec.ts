import { test } from "@playwright/test";
import { HERE, openTitles } from "./open-titles";

/** 220 titles in the list, every row drawn against only those in sight: what
 *  opening and two seconds of scrolling cost on a phone six times slower. */
const ROWS = 220,
  SLOWER = 6,
  ROUNDS = Number(process.env.ROUNDS ?? 2);
const WAYS = (process.env.WAYS ?? "all,sight,settled,still").split(",");
const middle = (v: number[]) => v.sort((a, b) => a - b)[v.length >> 1];
test("list cost", async ({ browser }) => {
  test.setTimeout(180_000);
  const page = await browser.newPage({
    viewport: { width: 667, height: 375 },
    hasTouch: true,
  });
  await openTitles(page, "vi");
  const client = await page.context().newCDPSession(page);
  await client.send("Performance.enable");
  const read = async () => {
    const { metrics } = await client.send("Performance.getMetrics");
    return (name: string) => metrics.find((m) => m.name === name)!.value;
  };
  await page.evaluate(
    async ({ here }) => {
      await import(/* @vite-ignore */ `${here}/mount.ts`);
    },
    { here: HERE },
  );
  await client.send("Emulation.setCPUThrottlingRate", { rate: SLOWER });
  const rows: Record<string, number[][]> = Object.fromEntries(
    WAYS.map((way) => [way, []]),
  );
  for (let round = 0; round < ROUNDS; round++)
    for (const way of WAYS) {
      const seen = await page.evaluate(
        async ({ here, way, count }) => {
          const { mount } = await import(/* @vite-ignore */ `${here}/mount.ts`);
          const from = performance.now();
          mount("A", {
            lang: "vi",
            kind: "all",
            picked: "Lone Mountain",
            rows: count,
            drawAll: way === "all",
          });
          const list = document.querySelector<HTMLElement>(".tl-list")!;
          void list.offsetHeight;
          const open = performance.now() - from;
          return { open, drawn: list.querySelectorAll(".tl-row").length };
        },
        { here: HERE, way, count: ROWS },
      );
      // "settled": the idle batches are done, as after reading for a while.
      await page.waitForTimeout(way === "settled" ? 6000 : 500);
      const before = await read();
      const frames = await page.evaluate(
        (moves) =>
          new Promise<{ n: number; worst: number }>((done) => {
            const list = document.querySelector<HTMLElement>(".tl-list")!;
            const far = list.scrollHeight - list.clientHeight;
            const start = performance.now();
            let last = start,
              n = 0,
              worst = 0;
            const step = (now: number) => {
              worst = Math.max(worst, now - last);
              last = now;
              n++;
              const t = (now - start) / 2000;
              if (moves) list.scrollTop = far * Math.min(1, t);
              if (t < 1) requestAnimationFrame(step);
              else done({ n, worst });
            };
            requestAnimationFrame(step);
          }),
        way !== "still",
      );
      const after = await read();
      rows[way].push([
        seen.open,
        seen.drawn,
        ((after("TaskDuration") - before("TaskDuration")) * 1000) / frames.n,
        ((after("RecalcStyleDuration") - before("RecalcStyleDuration")) *
          1000) /
          frames.n,
        ((after("LayoutDuration") - before("LayoutDuration")) * 1000) /
          frames.n,
        ((after("ScriptDuration") - before("ScriptDuration")) * 1000) /
          frames.n,
        frames.n / 2,
        frames.worst,
        after("Nodes"),
      ]);
    }
  for (const [way, got] of Object.entries(rows)) {
    const [open, drawn, task, style, layout, script, fps, worst, nodes] =
      got[0].map((_, i) => middle(got.map((r) => r[i])));
    console.log(
      `${way}: open ${open.toFixed(0)} ms, ${drawn} rows drawn, ${task.toFixed(1)} ms of work a frame (style ${style.toFixed(1)}, layout ${layout.toFixed(1)}, script ${script.toFixed(1)}), ${fps.toFixed(0)} fps, longest frame ${worst.toFixed(0)} ms, ${nodes} nodes`,
    );
  }
  await page.close();
});
