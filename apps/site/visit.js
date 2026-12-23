// Counts a page view on the website, for the stats page (/stats/). One call
// to the game's database when a page opens (site_visit_record, migration
// 20261201090000_site_visits.sql): which page, and where the visit came from
// (the other site's host, a ?utm_source= tag, or direct). Nothing else is
// sent: no cookie, no id, no account. This device keeps only the Pacific day
// it last counted ("ea-visit-day"), so a visitor counts once a day.
//
// Only on the live site (tussletails.com, or elementarenausa.com until it
// redirects there): local copies, tests and automated browsers count
// nothing. Needs /config.js (tools/write-config.mjs); without its Supabase
// values it does nothing.
//
// People, not robots (owner, 4 Dec 2026: the counts ran far above the
// players who came). Search engines, link previews, AI assistants (Claude
// among them) and site scanners open pages in real browsers that run this
// script, each with empty storage, so each read as a new visitor. So:
//   - a crawler's or assistant's browser says so in its user agent: skipped;
//   - a page counts only once someone touches it (a tap, a click, a key, a
//     wheel or the mouse moving), which robots that only render never do.
//     /iphone/ is the exception: it moves on to the App Store in a second, and
//     the person who opened it already tapped a link to get there;
//   - a tap on a link to the App Store (the badge, Get the app) counts as a
//     visit to /iphone/ from this site, as when those links went through that
//     page: the same line on the stats page, and nothing more is sent;
//   - the admins' own devices: opening /stats/ marks the device
//     ("ea-visit-skip"), and its visits stop counting.
(() => {
  const config = window.EA_CONFIG || {};
  const url = config.supabaseUrl;
  const key = config.supabaseAnonKey;
  const host = location.hostname;
  // The website itself (the game at play.tussletails.com is a source).
  const ours = (h) =>
    ["tussletails.com", "elementarenausa.com"].includes(
      h.replace(/^www\./, ""),
    );
  if (!url || !key || !ours(host) || navigator.webdriver) return;
  // Browsers that say they are a robot: search and AI crawlers, assistants
  // fetching for a person (Claude, ChatGPT, Perplexity), link previews,
  // headless and testing browsers, SEO tools. ("Cubot" is a phone brand.)
  const robot =
    /bot\b|bot\/|crawl|spider|slurp|googleother|google-|mediapartners|feedfetcher|headless|lighthouse|pagespeed|phantomjs|puppeteer|playwright|selenium|facebookexternalhit|meta-external|facebookcatalog|claude|anthropic|chatgpt|openai|perplexity|bytespider|bingpreview|yandex|baidu|semrush|ahrefs|dataforseo|screaming frog/i;
  if (robot.test((navigator.userAgent || "").replace(/cubot/gi, ""))) return;
  try {
    if (localStorage.getItem("ea-visit-skip") === "1") return;
  } catch {}

  const SHORT_LINK = "/iphone/";
  const APP_STORE = "https://apps.apple.com/";

  /** Where this page's visit came from. */
  const cameFrom = () => {
    const clean = (s) =>
      String(s || "")
        .toLowerCase()
        .replace(/^www\./, "")
        .replace(/[^a-z0-9._-]/g, "")
        .slice(0, 60);
    let source = "";
    try {
      source = clean(new URLSearchParams(location.search).get("utm_source"));
    } catch {}
    if (!source && document.referrer) {
      try {
        const from = new URL(document.referrer).hostname;
        source = ours(from) ? "internal" : clean(from);
      } catch {}
    }
    return source;
  };

  const count = (path, source) => {
    // The day in the game's time zone, as the database counts it.
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Los_Angeles",
    }).format(new Date());
    let newToday = true;
    try {
      newToday = localStorage.getItem("ea-visit-day") !== today;
      localStorage.setItem("ea-visit-day", today);
    } catch {}

    const headers = { "content-type": "application/json", apikey: key };
    // An older JWT anon key goes in Authorization too; a publishable key not.
    if (key.startsWith("eyJ")) headers.authorization = `Bearer ${key}`;
    fetch(`${url}/rest/v1/rpc/site_visit_record`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        p_path: path.toLowerCase().slice(0, 64),
        p_source: source,
        p_new_today: newToday,
      }),
      credentials: "omit",
      // A page that moves on at once (/iphone/, a link's tap) still sends it.
      keepalive: true,
    }).catch(() => {});
  };

  if (/^\/iphone(\/|$)/i.test(location.pathname))
    return count(location.pathname, cameFrom());

  // On its way to the App Store. (Not on /iphone/ itself, counted above.)
  document.addEventListener("click", (e) => {
    const link = e.target.closest?.("a[href]");
    if (link?.href.startsWith(APP_STORE)) count(SHORT_LINK, "internal");
  });

  // The first sign of a person counts the page, once. Not "scroll": opening
  // a link to a section (/#champions) scrolls the page with nobody there.
  const SIGNS = [
    "pointerdown",
    "pointermove",
    "touchstart",
    "keydown",
    "wheel",
  ];
  const opts = { capture: true, passive: true };
  const once = () => {
    for (const e of SIGNS) removeEventListener(e, once, opts);
    count(location.pathname, cameFrom());
  };
  for (const e of SIGNS) addEventListener(e, once, opts);
})();
