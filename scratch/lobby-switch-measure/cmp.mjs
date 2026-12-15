import { readFileSync } from "node:fs";
for (const f of process.argv.slice(2)) {
  const ev = JSON.parse(readFileSync(f));
  const cnt = {}; for (const e of ev) if (e.name === "Layout") cnt[e.pid + ":" + e.tid] = (cnt[e.pid + ":" + e.tid] ?? 0) + 1;
  const mt = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0];
  const on = ev.filter((e) => e.pid + ":" + e.tid === mt && e.ph === "X");
  const clicks = on.filter((e) => e.name === "EventDispatch" && e.args?.data?.type === "click").sort((a, b) => a.ts - b.ts);
  const tasks = on.filter((e) => e.name === "RunTask");
  const rows = clicks.map((c) => {
    const task = tasks.find((t) => t.ts <= c.ts && t.ts + t.dur >= c.ts + c.dur);
    const next = tasks.filter((t) => t.ts >= task.ts + task.dur).sort((a, b) => a.ts - b.ts)[0];
    const forced = on.filter((e) => (e.name === "UpdateLayoutTree" || e.name === "Layout") && e.ts >= c.ts && e.ts + e.dur <= c.ts + c.dur).length;
    const win = on.filter((e) => e.name === "UpdateLayoutTree" && e.ts >= c.ts && e.ts < c.ts + 1e6);
    const elems = win.reduce((a, e) => a + (e.args?.elementCount ?? 0), 0);
    const maxEl = Math.max(0, ...win.map((e) => e.args?.elementCount ?? 0));
    return { tap: task.dur / 1000, next: next.dur / 1000, forced, elems, maxEl };
  });
  const med = (k) => { const xs = rows.map((r) => r[k]).sort((a, b) => a - b); return Math.round(xs[xs.length >> 1]); };
  const max = (k) => Math.round(Math.max(...rows.map((r) => r[k])));
  console.log(f, JSON.stringify({ n: rows.length, tapMedian: med("tap"), tapMax: max("tap"), nextFrameMedian: med("next"), nextFrameMax: max("next"), forcedInTapMedian: med("forced"), elementsRestyled1sMedian: med("elems"), biggestRecalcMedian: med("maxEl") }));
}
