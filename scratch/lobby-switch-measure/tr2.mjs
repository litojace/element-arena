import { readFileSync } from "node:fs";
const ev = JSON.parse(readFileSync(process.argv[2]));
const cnt = {}; for (const e of ev) if (e.name === "Layout") cnt[e.pid + ":" + e.tid] = (cnt[e.pid + ":" + e.tid] ?? 0) + 1;
const mt = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0];
const on = ev.filter((e) => e.pid + ":" + e.tid === mt);
const tasks = on.filter((e) => e.ph === "X" && e.name === "RunTask" && e.dur > 120000).sort((a, b) => a.ts - b.ts);
for (const t of tasks.slice(0, 3)) {
  console.log("TASK", (t.dur / 1000).toFixed(0));
  for (const e of on.filter((e) => e.ts >= t.ts && e.ts <= t.ts + t.dur && (e.name === "UpdateLayoutTree" || e.name === "Layout") && e.ph === "X").sort((a,b)=>a.ts-b.ts)) {
    const st = e.args?.beginData?.stackTrace ?? [];
    console.log(` ${e.name} ${(e.dur / 1000).toFixed(1)}ms n=${e.args?.elementCount ?? e.args?.beginData?.dirtyObjects ?? ""}`, st.slice(0, 4).map((f) => `${f.functionName}@${f.url.split("/").pop()}:${f.lineNumber}`).join(" < "));
  }
}
