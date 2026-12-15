import { readFileSync } from "node:fs";
const p = JSON.parse(readFileSync(process.argv[2]));
const root = process.argv[3]; const minMs = Number(process.argv[4] ?? 20);
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const selfT = new Map();
p.samples.forEach((id, i) => selfT.set(id, (selfT.get(id) ?? 0) + (p.timeDeltas[i + 1] ?? 0) / 1000));
const tot = (n) => (n._t ??= (selfT.get(n.id) ?? 0) + (n.children ?? []).reduce((a, c) => a + tot(byId.get(c)), 0));
const name = (n) => `${n.callFrame.functionName || "(anon)"} ${n.callFrame.url.split("/").slice(-2).join("/")}:${n.callFrame.lineNumber}`;
// merge all nodes matching root
const print = (n, d) => { if (tot(n) < minMs || d > 14) return; console.log(`${"  ".repeat(d)}${tot(n).toFixed(0)} ${name(n)}`); for (const c of (n.children ?? []).map((c) => byId.get(c)).sort((a, b) => tot(b) - tot(a))) print(c, d + 1); };
for (const n of p.nodes) if (name(n).startsWith(root)) print(n, 0);
