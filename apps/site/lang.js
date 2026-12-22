// TussleTails website: the page in the reader's language. Loaded in the head,
// before anything is drawn, so a first visit lands on its language's page
// without a flash of English. As the game does (apps/client/src/i18n,
// deviceLocale): the phone's language at first, the first of its languages
// the site has, any Chinese but Traditional's picks Simplified; once the
// reader picks a language in the footer, that pick is kept on this device.
// Only the English page moves a reader: a link to /vi/ opens Vietnamese for
// anyone it is shared with.
(() => {
  const KEY = "ea-site-lang";
  const SITE = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
  const read = () => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[data-lang]");
    if (!a) return;
    try {
      localStorage.setItem(KEY, a.dataset.lang);
    } catch {
      /* No storage: the pick lasts this visit's links only. */
    }
  });
  if (document.documentElement.lang !== "en") return;
  const go = (lang) =>
    location.replace(`/${lang}/${location.search}${location.hash}`);
  const saved = read();
  if (saved) {
    if (saved !== "en" && SITE.includes(saved)) go(saved);
    return;
  }
  for (const tag of navigator.languages || [navigator.language || "en"]) {
    const lower = String(tag).toLowerCase();
    const base = lower.split("-")[0];
    if (base === "zh") {
      if (/-(hant|tw|hk|mo)\b/.test(lower)) continue;
      return go("zh-Hans");
    }
    if (base === "en") return;
    if (SITE.includes(base)) return go(base);
  }
})();
