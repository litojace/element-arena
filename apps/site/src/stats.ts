// The website's stats page (/stats/): visits to tussletails.com, counted
// by visit.js, for the game's admins. Bundled to apps/site/stats/stats.js by
// tools/build-account.mjs (only this page loads it).
//
// Signs in through the session the account page and the game share (the
// cookie on tussletails.com), so there is no form here: a visitor who
// isn't signed in is sent to /account/. The database decides who may read
// the counts (site_visit_stats: admins only, migration 20261201090000).
import { createClient } from "@supabase/supabase-js";
import {
  sessionCookieStorage,
  sessionDomain,
} from "../../../packages/shared/src/session-cookie";

interface SiteConfig {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}
type Row = { name: string; views: number; visitors: number };
type Stats = {
  today: string;
  from: string;
  firstDay: string | null;
  days: { day: string; views: number; visitors: number }[];
  pages: Row[];
  sources: Row[];
};

const config: SiteConfig = (window as any).EA_CONFIG ?? {};
const KEY = "parena-auth"; // the game's storage key (apps/client/src/accounts.ts)
const RANGE_KEY = "ea-stats-days";
const RANGES = [7, 30, 90];
const SVG = "http://www.w3.org/2000/svg";

const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const views = [
  "st-loading",
  "st-off",
  "st-signin",
  "st-denied",
  "st-error",
  "st-on",
];
function show(view: string) {
  for (const v of views) $(v).hidden = v !== view;
}
const fmt = (n: number) => n.toLocaleString("en-US");
/** "2026-12-01" → "Dec 1" (the day as written, no time zone shift). */
function shortDay(day: string, withYear = false) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
}
const PAGE_NAMES: Record<string, string> = {
  "/": "Home",
  "/account/": "Account",
  "/privacy/": "Privacy",
  "/support/": "Support",
  // Its short link, and every tap on the badge or Get the app (visit.js).
  "/iphone/": "To the App Store",
  "/(other)": "Other pages",
};
const SOURCE_NAMES: Record<string, string> = {
  direct: "Direct or an app",
  internal: "This site's other pages",
  qr: "The home page's QR code",
  other: "Other",
};

function table(
  el: HTMLTableElement,
  rows: Row[],
  names: Record<string, string>,
) {
  el.replaceChildren();
  const head = el.createTHead().insertRow();
  for (const [text, num] of [
    ["", false],
    ["Visitors", true],
    ["Views", true],
  ] as const) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = text;
    if (num) th.className = "num";
    head.append(th);
  }
  const body = el.createTBody();
  if (!rows.length) {
    const td = body.insertRow().insertCell();
    td.colSpan = 3;
    td.className = "stats-empty";
    td.textContent = "No visits yet.";
    return;
  }
  for (const r of rows) {
    const tr = body.insertRow();
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = names[r.name] ?? r.name;
    th.title = r.name;
    tr.append(th);
    for (const n of [r.visitors, r.views]) {
      const td = tr.insertCell();
      td.className = "num";
      td.textContent = fmt(n);
    }
  }
}

/** A tidy top for the y axis: 1, 2 or 5 times a power of ten, at least 4. */
function niceMax(n: number) {
  if (n <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(n));
  for (const m of [1, 2, 5, 10]) if (m * p >= n) return m * p;
  return 10 * p;
}

function chart(el: HTMLElement, days: Stats["days"]) {
  el.replaceChildren();
  // Drawn at the box's own width, so its words stay 12 px on a phone too.
  const W = Math.max(280, Math.round(el.clientWidth || 640));
  const H = Math.round(Math.min(240, Math.max(170, W * 0.34)));
  const left = 36;
  const bottom = 26;
  const top = 10;
  const plotW = W - left - 4;
  const plotH = H - top - bottom;
  const max = niceMax(Math.max(0, ...days.map((d) => d.visitors)));
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "img");
  const total = days.reduce((s, d) => s + d.visitors, 0);
  svg.setAttribute(
    "aria-label",
    `Visitors a day from ${shortDay(days[0].day)} to ${shortDay(days.at(-1)!.day)}: ${fmt(total)} in all. The tables below list the pages and sources.`,
  );
  const add = (
    tag: string,
    attrs: Record<string, string | number>,
    parent: Element = svg,
  ) => {
    const node = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    parent.append(node);
    return node;
  };
  // Grid and y labels: 0, half, top.
  for (const v of [0, max / 2, max]) {
    const y = top + plotH - (v / max) * plotH;
    add("line", { x1: left, x2: W, y1: y, y2: y, class: v ? "grid" : "base" });
    add("text", { x: left - 8, y: y + 4, class: "ylab" }).textContent = fmt(v);
  }
  const step = plotW / days.length;
  const gap = Math.min(2, step * 0.25);
  const barW = Math.max(1, step - gap);
  const r = Math.min(4, barW / 2);
  const tip = document.createElement("div");
  tip.className = "stats-tip";
  tip.hidden = true;
  days.forEach((d, i) => {
    const x = left + i * step + gap / 2;
    const h = (d.visitors / max) * plotH;
    const y = top + plotH - h;
    const g = add("g", { class: "bar", tabindex: 0 });
    const label = `${shortDay(d.day, true)}: ${fmt(d.visitors)} visitor${d.visitors === 1 ? "" : "s"}, ${fmt(d.views)} view${d.views === 1 ? "" : "s"}`;
    g.setAttribute("aria-label", label);
    // The hit area: the whole column, taller and wider than the bar.
    add(
      "rect",
      { x: left + i * step, y: top, width: step, height: plotH, class: "hit" },
      g,
    );
    if (h > 0) {
      const rr = Math.min(r, h);
      add(
        "path",
        {
          d: `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + barW - rr}Q${x + barW},${y} ${x + barW},${y + rr}V${y + h}Z`,
          class: "fill",
        },
        g,
      );
    }
    const showTip = () => {
      tip.textContent = label;
      tip.hidden = false;
      const box = el.getBoundingClientRect();
      const colX = ((left + (i + 0.5) * step) / W) * box.width;
      // Centred over its column, kept inside the card.
      const half = tip.offsetWidth / 2;
      tip.style.left = `${Math.min(Math.max(colX, half), box.width - half)}px`;
      g.classList.add("on");
    };
    const hideTip = () => {
      tip.hidden = true;
      g.classList.remove("on");
    };
    g.addEventListener("pointerenter", showTip);
    g.addEventListener("pointerleave", hideTip);
    g.addEventListener("focus", showTip);
    g.addEventListener("blur", hideTip);
  });
  // x labels: first, middle and last day.
  const marks = [0, Math.floor((days.length - 1) / 2), days.length - 1];
  for (const i of [...new Set(marks)]) {
    const anchor = i === 0 ? "start" : i === days.length - 1 ? "end" : "middle";
    const x =
      anchor === "start"
        ? left
        : anchor === "end"
          ? W - 4
          : left + (i + 0.5) * step;
    add("text", {
      x,
      y: H - 6,
      class: "xlab",
      "text-anchor": anchor,
    }).textContent = shortDay(days[i].day);
  }
  el.append(svg, tip);
}

let drawn: Stats["days"] | null = null;
let redraw = 0;
addEventListener("resize", () => {
  cancelAnimationFrame(redraw);
  redraw = requestAnimationFrame(() => {
    if (drawn && !$("st-on").hidden) chart($("st-chart"), drawn);
  });
});

function render(s: Stats, days: number) {
  const sum = (k: "views" | "visitors") => s.days.reduce((t, d) => t + d[k], 0);
  $("st-today").textContent = fmt(s.days.at(-1)?.visitors ?? 0);
  $("st-visitors-label").textContent = `${days}-day visitors`;
  $("st-visitors").textContent = fmt(sum("visitors"));
  $("st-views-label").textContent = `${days}-day page views`;
  $("st-views").textContent = fmt(sum("views"));
  drawn = s.days;
  $("st-since").textContent = s.firstDay
    ? `Counting since ${shortDay(s.firstDay, true)}.`
    : "No visits counted yet: counting starts with the first visit.";
  table($<HTMLTableElement>("st-pages"), s.pages, PAGE_NAMES);
  table($<HTMLTableElement>("st-sources"), s.sources, SOURCE_NAMES);
  for (const b of document.querySelectorAll<HTMLButtonElement>("[data-days]"))
    b.setAttribute("aria-pressed", String(Number(b.dataset.days) === days));
}

if (!config.supabaseUrl || !config.supabaseAnonKey) {
  show("st-off");
} else {
  const domain = sessionDomain(location.hostname);
  const cookie = domain
    ? sessionCookieStorage(document, localStorage, domain)
    : null;
  cookie?.adopt(KEY);
  const client = createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: {
      storage: cookie ?? localStorage,
      storageKey: KEY,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
  let days = 30;
  try {
    const saved = Number(localStorage.getItem(RANGE_KEY));
    if (RANGES.includes(saved)) days = saved;
  } catch {}

  async function load() {
    const { data: auth } = await client.auth.getSession();
    if (!auth.session) return show("st-signin");
    const { data, error } = await client.rpc("site_visit_stats", {
      p_days: days,
    });
    if (error) {
      if (error.code === "42501") return show("st-denied");
      $("st-error-text").textContent = error.message;
      return show("st-error");
    }
    render(data as Stats, days);
    show("st-on");
    // An admin's device: its own visits stop counting (visit.js).
    try {
      localStorage.setItem("ea-visit-skip", "1");
    } catch {}
    // Measured once shown: a hidden box has no width.
    chart($("st-chart"), (data as Stats).days);
  }

  for (const b of document.querySelectorAll<HTMLButtonElement>("[data-days]"))
    b.addEventListener("click", () => {
      days = Number(b.dataset.days);
      try {
        localStorage.setItem(RANGE_KEY, String(days));
      } catch {}
      void load();
    });
  $("st-retry").addEventListener("click", () => void load());
  void load();
}
