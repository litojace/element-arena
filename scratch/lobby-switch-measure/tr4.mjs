import { readFileSync } from "node:fs";
const ev = JSON.parse(readFileSync(process.argv[2]));
const cnt = {}; for (const e of ev) if (e.name === "Layout") cnt[e.pid + ":" + e.tid] = (cnt[e.pid + ":" + e.tid] ?? 0) + 1;
const mt = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0];
const on = ev.filter((e) => e.pid + ":" + e.tid === mt && e.ph === "X");
const clicks = on.filter((e) => e.name === "EventDispatch" && e.args?.data?.type === "click").sort((a, b) => a.ts - b.ts);
for (const [i, c] of clicks.entries()) {
  const end = clicks[i + 1]?.ts ?? c.ts + 2.5e6;
  const st = on.filter((e) => e.ts >= c.ts && e.ts < end && e.name === "UpdateLayoutTree" && e.dur > 8000).map((e) => `${(e.dur / 1000).toFixed(0)}ms/n${e.args?.elementCount}@${((e.ts - c.ts) / 1000).toFixed(0)}`);
  const lt = on.filter((e) => e.ts >= c.ts && e.ts < end && e.name === "RunTask" && e.dur > 90000).map((e) => `${(e.dur / 1000).toFixed(0)}@${((e.ts - c.ts) / 1000).toFixed(0)}`);
  console.log(i, "click", (c.dur / 1000).toFixed(0), "| style", st.join(" "), "| tasks>90", lt.join(" "));
}
