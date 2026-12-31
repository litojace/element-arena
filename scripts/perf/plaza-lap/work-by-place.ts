/** Reads a trace: the page thread's work, frame by frame, by place. */

interface TraceEvent {
  name: string;
  ph: string;
  ts: number;
  dur?: number;
  pid: number;
  tid: number;
  id?: string;
  args?: any;
}
/** What one place cost, each figure ms a frame unless it says otherwise. */
export interface PlaceWork {
  frames: number;
  /** Frames a second here (this machine's: compare, don't quote). */
  fps: number;
  /** The Plaza's own callback: the worst frame, and the mean. */
  worst: number;
  script: number;
  style: number;
  layout: number;
  paint: number;
  commit: number;
  gc: number;
  /** All of those together: the mean, and the 95th percentile frame. */
  page: number;
  pageP95: number;
  /** Tasks of 50 ms or more on the page's thread: "main busy" counts the
   *  frames these make. How many here, and the longest (ms). */
  longTasks: number;
  longest: number;
  /** The GPU process's main thread. */
  gpuMain: number;
  /** Elements restyled a frame. */
  restyled: number;
  /** The dearest functions by their own time. */
  top: [string, number][];
}
const KINDS: Record<string, keyof PlaceWork> = {
  UpdateLayoutTree: "style",
  Layout: "layout",
  PrePaint: "paint",
  Paint: "paint",
  Layerize: "paint",
  Commit: "commit",
  MinorGC: "gc",
  MajorGC: "gc",
};

/** A long task, as browsers count them (microseconds). */
const LONG_TASK_US = 50_000;

/** The harness's own server and stick, which the game doesn't run. */
const HARNESS =
  /tests\/visual\/harness|apps\/server|packages\/shared\/src\/plaza\.ts.*step|__playwright/;

export function workByPlace(events: TraceEvent[]): Record<string, PlaceWork> {
  const marks = events
    .filter((e) => e.name.startsWith("frame:") || e.name === "frame-end")
    .sort((a, b) => a.ts - b.ts);
  if (!marks.length) throw new Error("no frame marks in the trace");
  const main = marks[0];
  const starts = marks.filter((m) => m.name !== "frame-end");
  /** The frame a moment belongs to: from its start to the next one's. */
  const frameAt = (ts: number) => {
    let lo = 0,
      hi = starts.length - 1;
    if (ts < starts[0].ts) return -1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid].ts <= ts) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  const out: Record<
    string,
    PlaceWork & { span: number; by: any; each: Map<number, number> }
  > = {};
  const at = (ts: number) => {
    const i = frameAt(ts);
    if (i < 0) return;
    const place = starts[i].name.slice(6);
    if (!place) return;
    return (out[place] ??= {
      frames: 0,
      fps: 0,
      worst: 0,
      script: 0,
      style: 0,
      layout: 0,
      paint: 0,
      commit: 0,
      gc: 0,
      page: 0,
      pageP95: 0,
      longTasks: 0,
      longest: 0,
      gpuMain: 0,
      restyled: 0,
      top: [],
      span: 0,
      by: {},
      each: new Map(),
    });
  };
  /** Add `ms` of the page's work to the frame at `ts`. */
  const work = (o: { each: Map<number, number> }, ts: number, ms: number) => {
    const i = frameAt(ts);
    o.each.set(i, (o.each.get(i) ?? 0) + ms);
  };
  for (let i = 0; i < marks.length; i++) {
    if (marks[i].name === "frame-end") continue;
    const o = at(marks[i].ts);
    if (!o) continue;
    const end = marks[i + 1];
    o.frames++;
    if (end?.name === "frame-end") {
      const ms = (end.ts - marks[i].ts) / 1000;
      o.script += ms;
      work(o, marks[i].ts, ms);
      o.worst = Math.max(o.worst, ms);
    }
    const next = marks.slice(i + 1, i + 3).find((m) => m.name !== "frame-end");
    if (next) o.span += (next.ts - marks[i].ts) / 1000;
  }
  const gpuPid = events.find(
    (e) => e.name === "process_name" && /GPU/i.test(e.args?.name ?? ""),
  )?.pid;
  const gpuMainTid = events.find(
    (e) =>
      e.name === "thread_name" &&
      e.pid === gpuPid &&
      e.args?.name === "CrGpuMain",
  )?.tid;
  for (const e of events) {
    if (e.ph !== "X" || !e.dur) continue;
    if (e.pid === main.pid && e.tid === main.tid && KINDS[e.name]) {
      const o = at(e.ts);
      if (!o) continue;
      (o as any)[KINDS[e.name]] += e.dur / 1000;
      work(o, e.ts, e.dur / 1000);
      if (e.name === "UpdateLayoutTree")
        o.restyled += e.args?.elementCount ?? 0;
    }
    if (
      e.pid === main.pid &&
      e.tid === main.tid &&
      e.dur >= LONG_TASK_US &&
      /RunTask$/.test(e.name)
    ) {
      const o = at(e.ts);
      if (!o) continue;
      o.longTasks++;
      o.longest = Math.max(o.longest, +(e.dur / 1000).toFixed(1));
    }
    if (e.pid === gpuPid && e.tid === gpuMainTid && /RunTask$/.test(e.name)) {
      const o = at(e.ts);
      if (o) o.gpuMain += e.dur / 1000;
    }
  }
  // The sampling profiler's chunks: self time by function.
  for (const p of events.filter(
    (e) => e.name === "Profile" && e.pid === main.pid,
  )) {
    let ts = p.args.data.startTime as number;
    const nodes = new Map<number, { name: string; url: string; up?: number }>();
    for (const c of events.filter(
      (e) => e.name === "ProfileChunk" && e.id === p.id && e.pid === p.pid,
    )) {
      const d = c.args.data;
      for (const n of d.cpuProfile?.nodes ?? [])
        nodes.set(n.id, {
          name: `${n.callFrame.functionName || "(anonymous)"} ${(n.callFrame.url ?? "").split("/").pop()?.split("?")[0]}:${n.callFrame.lineNumber ?? ""}`,
          url: n.callFrame.url ?? "",
          up: n.parent,
        });
      const samples = d.cpuProfile?.samples ?? [];
      for (let i = 0; i < samples.length; i++) {
        const dt = d.timeDeltas[i];
        ts += dt;
        const o = at(ts);
        if (!o) continue;
        const node = nodes.get(samples[i]);
        if (!node || /^\((idle|root)\)/.test(node.name)) continue;
        let harness = false;
        for (
          let n: typeof node | undefined = node;
          n;
          n = n.up === undefined ? undefined : nodes.get(n.up)
        )
          if (HARNESS.test(n.url)) harness = true;
        const key = harness ? "(the harness)" : node.name;
        o.by[key] = (o.by[key] ?? 0) + dt / 1000;
      }
    }
  }
  for (const o of Object.values(out)) {
    const n = Math.max(1, o.frames),
      r = (x: number) => +(x / n).toFixed(2);
    o.fps = +((1000 * n) / o.span).toFixed(1);
    for (const k of [
      "script",
      "style",
      "layout",
      "paint",
      "commit",
      "gc",
      "gpuMain",
      "restyled",
    ] as const)
      o[k] = r(o[k]);
    const each = [...o.each.values()].sort((a, b) => a - b);
    o.page = r(each.reduce((a, b) => a + b, 0));
    o.pageP95 = +(each[Math.floor(each.length * 0.95)] ?? 0).toFixed(1);
    o.worst = +o.worst.toFixed(1);
    o.top = Object.entries<number>(o.by)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 14)
      .map(([k, v]) => [k, r(v)]);
    delete (o as any).by;
    delete (o as any).each;
    delete (o as any).span;
  }
  return out;
}
