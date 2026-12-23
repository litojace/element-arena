// The website's stats page (/stats/): visits to tussletails.com, counted
// by visit.js, for the game's admins. Bundled to apps/site/stats/stats.js by
// tools/build-account.mjs (only this page loads it).
//
// Signs in through the session the account page and the game share (the
// cookie on tussletails.com), so there is no form here: a visitor who
// isn't signed in is sent to /account/. The database decides who may read
// the counts (site_visit_stats: admins only, migration 20261201090000).
//
// This file signs in, loads and fills the page; stats/ holds the rest, a job
// a file: names.ts (what pages and sources are called), tiles.ts (the four
// numbers), chart.ts, lists.ts, icons.ts and format.ts.
import { createClient } from "@supabase/supabase-js";
import {
  sessionCookieStorage,
  sessionDomain,
} from "../../../packages/shared/src/session-cookie";
import { chart, shownDays } from "./stats/chart";
import { shortDay } from "./stats/format";
import { drawIcons } from "./stats/icons";
import { split, table } from "./stats/lists";
import { namePages, nameSources, sourceShares } from "./stats/names";
import { tiles, type Tiles } from "./stats/tiles";
import type { Day, Stats } from "./stats/types";

interface SiteConfig {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}

const config: SiteConfig = (window as any).EA_CONFIG ?? {};
const KEY = "parena-auth"; // the game's storage key (apps/client/src/accounts.ts)
const RANGE_KEY = "ea-stats-days";
const RANGES = [7, 30, 90];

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
let drawn: Day[] | null = null;
let redraw = 0;
addEventListener("resize", () => {
  cancelAnimationFrame(redraw);
  redraw = requestAnimationFrame(() => {
    if (drawn && !$("st-on").hidden) chart($("st-chart"), drawn);
  });
});

function render(s: Stats, days: number) {
  const numbers = tiles(s);
  for (const key of Object.keys(numbers) as (keyof Tiles)[]) {
    $(`st-${key}`).textContent = numbers[key].value;
    $(`st-${key}-note`).textContent = numbers[key].note;
  }
  drawn = shownDays(s.days, s.firstDay);
  $("st-since").textContent = s.firstDay
    ? `Counting since ${shortDay(s.firstDay, { year: "numeric" })}.`
    : "No visits counted yet: counting starts with the first visit.";
  table($<HTMLTableElement>("st-pages"), namePages(s.pages), {
    heading: "Page",
    lead: "views",
  });
  const sources = nameSources(s.sources);
  split($("st-split"), sourceShares(sources));
  table($<HTMLTableElement>("st-sources"), sources, {
    heading: "Source",
    lead: "visitors",
  });
  for (const b of document.querySelectorAll<HTMLButtonElement>("[data-days]"))
    b.setAttribute("aria-pressed", String(Number(b.dataset.days) === days));
}

drawIcons(document);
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
    const asked = days;
    const { data, error } = await client.rpc("site_visit_stats", {
      p_days: asked,
    });
    // Another period was picked meanwhile: its own answer is on the way.
    if (asked !== days) return;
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
    if (drawn) chart($("st-chart"), drawn);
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
