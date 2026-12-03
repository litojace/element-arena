// Counts a page view on the website, for the stats page (/stats/). One call
// to the game's database when a page opens (site_visit_record, migration
// 20261201090000_site_visits.sql): which page, and where the visit came from
// (the other site's host, a ?utm_source= tag, or direct). Nothing else is
// sent: no cookie, no id, no account. This device keeps only the Pacific day
// it last counted ("ea-visit-day"), so a visitor counts once a day.
//
// Only on the live site (tussletails.com, or elementarenausa.com until it
// redirects there): local copies, tests and
// automated browsers count nothing. Needs /config.js (tools/write-config.mjs);
// without its Supabase values it does nothing.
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
      p_path: location.pathname.toLowerCase().slice(0, 64),
      p_source: source,
      p_new_today: newToday,
    }),
    credentials: "omit",
    // A page that moves on at once (/iphone/) still sends it.
    keepalive: true,
  }).catch(() => {});
})();
