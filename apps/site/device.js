// TussleTails website: which way in this device gets. Loaded in the head,
// before anything is drawn, so an iPhone's page never shows another device's
// buttons first and swaps them (owner, 22 Dec 2026: the App Store leads).
// It only names the device, html[data-device]; site.css ("Each device's own
// way in") shows the parts meant for it. Without the script the page is a
// computer's: Play now and the App Store badge both work everywhere.
//
// iPadOS reports a Mac, so a Mac with a touch screen counts as an iPad.
(() => {
  const ua = navigator.userAgent;
  const ios =
    /iP(hone|ad|od)/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  document.documentElement.dataset.device = ios
    ? "ios"
    : /Android/.test(ua)
      ? "android"
      : "computer";
})();
