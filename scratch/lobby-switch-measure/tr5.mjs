import { readFileSync } from "node:fs";
const ev = JSON.parse(readFileSync(process.argv[2]));
const cnt = {}; for (const e of ev) if (e.name === "Layout") cnt[e.pid + ":" + e.tid] = (cnt[e.pid + ":" + e.tid] ?? 0) + 1;
const mt = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0];
const on = ev.filter((e) => e.pid + ":" + e.tid === mt && e.ph === "X");
const clicks = on.filter((e) => e.name === "EventDispatch" && e.args?.data?.type === "click").sort((a, b) => a.ts - b.ts);
// frame after click: first RunTask starting after click end
for (const c of clicks.slice(0, 4)) {
  const t = on.filter((e) => e.name === "RunTask" && e.ts > c.ts + c.dur).sort((a, b) => a.ts - b.ts)[0];
  const inside = on.filter((e) => e.ts >= t.ts && e.ts + e.dur <= t.ts + t.dur && e !== t && e.dur > 3000).sort((a,b)=>a.ts-b.ts);
  console.log("FRAME", (t.dur / 1000).toFixed(0), inside.map((e) => `${e.name}${e.args?.data?.functionName ? ":" + e.args.data.functionName : ""}=${(e.dur / 1000).toFixed(0)}`).join(" "));
}
