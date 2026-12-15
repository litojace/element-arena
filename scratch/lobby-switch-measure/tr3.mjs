import { readFileSync } from "node:fs";
const ev = JSON.parse(readFileSync(process.argv[2]));
const cnt = {}; for (const e of ev) if (e.name === "Layout") cnt[e.pid + ":" + e.tid] = (cnt[e.pid + ":" + e.tid] ?? 0) + 1;
const mt = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0];
const on = ev.filter((e) => e.pid + ":" + e.tid === mt && e.ph === "X");
const tasks = on.filter((e) => e.name === "RunTask" && e.dur > 40000).sort((a, b) => a.ts - b.ts);
const t0 = tasks[0].ts; const lim = Number(process.argv[3] ?? 3);
for (const t of tasks.filter((t) => t.ts - t0 < lim * 1e6)) {
  const inside = on.filter((e) => e.ts >= t.ts && e.ts + e.dur <= t.ts + t.dur && e !== t);
  const sum = {};
  for (const e of inside) { let k = e.name; if (["FunctionCall","TimerFire","EventDispatch","FireAnimationFrame"].includes(e.name)) k += ` ${e.args?.data?.functionName ?? e.args?.data?.type ?? ""}@${(e.args?.data?.url??"").split("/").pop()}:${e.args?.data?.lineNumber??""}`; sum[k] = (sum[k] ?? 0) + e.dur / 1000; }
  console.log(`${(t.dur / 1000).toFixed(0)}ms @${((t.ts - t0) / 1e6).toFixed(2)}s`, Object.entries(sum).filter(([, v]) => v > 5).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k}=${v.toFixed(0)}`).join(" | "));
}
