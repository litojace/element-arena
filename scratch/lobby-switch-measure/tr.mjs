import { readFileSync } from "node:fs";
const ev = JSON.parse(readFileSync(process.argv[2]));
const main = ev.filter((e) => e.name === "RunTask" && e.dur > 100000);
// find main renderer thread: thread with most Layout events
const cnt = {}; for (const e of ev) if (e.name === "Layout") cnt[e.pid + ":" + e.tid] = (cnt[e.pid + ":" + e.tid] ?? 0) + 1;
const mt = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0];
const on = ev.filter((e) => e.pid + ":" + e.tid === mt && e.ph === "X");
const tasks = on.filter((e) => e.name === "RunTask" && e.dur > 120000).sort((a, b) => a.ts - b.ts);
for (const t of tasks) {
  const inside = on.filter((e) => e.ts >= t.ts && e.ts + e.dur <= t.ts + t.dur && e !== t);
  const sum = {};
  for (const e of inside) { const k = e.name + (e.name === "FunctionCall" || e.name === "TimerFire" || e.name === "EventDispatch" ? ` ${e.args?.data?.functionName ?? e.args?.data?.type ?? ""}` : ""); sum[k] = (sum[k] ?? 0) + e.dur / 1000; }
  console.log(`TASK ${(t.dur / 1000).toFixed(0)}ms @${((t.ts - tasks[0].ts) / 1e6).toFixed(2)}s`, Object.entries(sum).filter(([, v]) => v > 8).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k}=${v.toFixed(0)}`).join(" | "));
}
