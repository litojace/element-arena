// TussleTails website: the backdrop every page shares (docs/website.md,
// "The backdrop"). No libraries; everything reads without it.
//
// - Behind the page: the game's nine element glyphs
//   (apps/client/src/element-icons.ts; tests/unit/site.test.ts keeps them
//   the same), each in its own --el-* colour, small, faint and hard-edged as
//   Poster draws (no glow, no blur), rising slowly in the page's margins,
//   never across its words.
// - Colour fields ([data-field]: the heroes, the Mobile slab) take an
//   element's colour instead of one flat yellow, with ink glyphs rising on
//   them. data-field="cycle" turns through the elements on its own while on
//   screen; the home page's hero follows its paintings (site.js).
//
// Built once here; backdrop.css moves the glyphs with transform alone, on
// the compositor, so no script runs per frame. The pause switch (site.js,
// on the home page) or the reader's kept choice, else the device's Reduce
// Motion, holds everything still: the still version.
(() => {
  const root = document.documentElement;
  const body = document.body;
  if (!body) return;
  const GLYPHS = {
    earth:
      '<path d="M3 19 8 8l4 5 3-6 6 12Z"/><path d="m8 8 2 6m5-7 1 6" stroke="var(--ink)" stroke-width="1.2" fill="none"/>',
    electric: '<path d="M13 1 4 13h6l-2 10 10-13h-6l3-9Z"/>',
    fire: '<path d="M12 1c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-5 3-7 0 3 1 4 3 4-1-4 0-7 0-10Z"/>',
    water: '<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/>',
    aura: '<path d="M6 10V7a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v8a6 6 0 0 1-6 6H9a5 5 0 0 1-5-5v-3a2 2 0 0 1 2-2Z"/>',
    light: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
    psychic:
      '<path d="M12 4a8 8 0 1 0 8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M12 8a4 4 0 1 0 4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="12" r="1.6"/>',
    shadow:
      '<path d="M5 22V11a7 7 0 0 1 14 0v11l-3-2-2 2-2-2-2 2-2-2Z"/><circle cx="9.5" cy="11" r="1.5" fill="var(--ink)"/><circle cx="14.5" cy="11" r="1.5" fill="var(--ink)"/>',
    nature:
      '<path d="M20 3C9 3 4 9 4 16c0 2 .5 3.5 1 5 1.5-5 5-9 10-11-4 3-7 7-8 12 9 1 13-6 13-19Z"/>',
  };
  // The order a cycling field turns in: neighbours far apart on the wheel,
  // and Electric's yellow last, so a first look is never the old flat page.
  const CYCLE = [
    "psychic",
    "water",
    "fire",
    "nature",
    "shadow",
    "aura",
    "earth",
    "light",
    "electric",
  ];
  const HOLD = 7000; // ms on each colour

  /* ---------- Motion ---------- */
  // The home page's pause switch (site.js) sets html[data-motion]. Pages
  // without it follow the reader's kept choice from that switch, else the
  // device's Reduce Motion (the site has no Settings screen of its own).
  if (!document.querySelector("[data-motion-toggle]")) {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const show = () => {
      let kept = null;
      try {
        kept = localStorage.getItem("ea-site-motion");
      } catch {
        /* No storage: the device decides. */
      }
      root.dataset.motion =
        (kept ?? (calm.matches ? "paused" : "on")) === "paused"
          ? "paused"
          : "on";
    };
    show();
    calm.addEventListener?.("change", show);
  }
  const still = () => root.dataset.motion === "paused";

  /* ---------- The glyphs ---------- */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const names = Object.keys(GLYPHS);
  /** A layer of `n` rising glyphs, `ink` for one on a colour field; `xAt`
   *  picks each one's place across it (a share of its width). */
  function glyphs(n, cls, ink, xAt = () => rnd(0.02, 0.98)) {
    const layer = document.createElement("div");
    layer.className = cls;
    layer.setAttribute("aria-hidden", "true");
    let html = "";
    for (let i = 0; i < n; i++) {
      const el = names[i % names.length];
      const rise = rnd(30, 60); // seconds to cross
      const a = ink ? rnd(0.09, 0.15) : rnd(0.14, 0.26);
      html +=
        `<i style="--x:${(xAt() * 100).toFixed(1)}%;--s:${rnd(18, 36).toFixed(0)}px;` +
        `--a:${a.toFixed(2)};--rise:${rise.toFixed(0)}s;--at:-${rnd(0, rise).toFixed(1)}s` +
        (ink ? "" : `;color:var(--el-${el})`) +
        `"><svg viewBox="0 0 24 24" fill="currentColor">${GLYPHS[el]}</svg></i>`;
    }
    layer.innerHTML = html;
    return layer;
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));
  /** Asleep (held where it is) while off screen or the tab is hidden. */
  function sleepWhenAway(layer, target, awake) {
    let on = true;
    const sync = () =>
      layer.classList.toggle("is-asleep", !on || document.hidden);
    if ("IntersectionObserver" in window)
      new IntersectionObserver(([e]) => {
        on = awake(e);
        sync();
      }).observe(target);
    document.addEventListener("visibilitychange", sync);
  }

  // Behind the page, in the margins only: the glyphs never cross a word
  // (owner, 12 Dec). The page's content column is COLUMN wide (site.css
  // .wrap; legal.css .layout is narrower); a margin under 40 px (phones,
  // small tablets) gets none, and the colour fields carry the colour there.
  // About one glyph per 20,000 px² of margin, 4 to 20, fixed at load;
  // backdrop.css masks the column too, should the window widen.
  const COLUMN = 1140;
  const gap = (innerWidth - COLUMN) / 2 - 16;
  if (gap >= 40) {
    const share = gap / innerWidth;
    const page = glyphs(
      clamp((2 * gap * innerHeight) / 20000, 4, 20),
      "drift is-edges",
      false,
      () => {
        const x = rnd(0.01, share - 0.01);
        return Math.random() < 0.5 ? x : 1 - x;
      },
    );
    body.prepend(page);
    // Asleep while the hero's colour field fills the screen: nothing
    // behind it shows.
    const hero = document.querySelector("main .hero, body > .hero");
    if (hero)
      sleepWhenAway(page, hero, (e) => {
        const view = e.rootBounds ? e.rootBounds.height : innerHeight;
        return e.intersectionRect.height < view - 4;
      });
  }
  root.classList.add("has-drift");

  /* ---------- Colour fields ---------- */
  for (const field of document.querySelectorAll("[data-field]")) {
    // One read of its size, at load: about one glyph per 40,000 px².
    const n = clamp((field.offsetWidth * field.offsetHeight) / 40000, 4, 12);
    const layer = glyphs(n, "drift is-ink", true);
    field.prepend(layer);
    sleepWhenAway(layer, field, (e) => e.isIntersecting);
    if (field.dataset.field === "cycle") cycle(field);
  }

  /** Give a field an element's colour, crossfading (backdrop.css). The
   *  home page's hero calls it too, as its paintings turn (site.js). */
  function paintField(field, el) {
    field.classList.add("is-fading");
    field.style.setProperty("--field", `var(--el-${el})`);
    clearTimeout(field.fadeTimer);
    field.fadeTimer = setTimeout(
      () => field.classList.remove("is-fading"),
      1000,
    );
  }
  window.paintField = paintField;

  /** Turn a field through the elements, one every HOLD ms, while it is on
   *  screen, the tab in view and motion on. */
  function cycle(field) {
    let at = Math.max(0, CYCLE.indexOf(field.dataset.fieldStart));
    let seen = false;
    let timer = 0;
    const paint = () => paintField(field, CYCLE[at]);
    const wait = () => {
      clearTimeout(timer);
      timer = 0;
      if (!seen || document.hidden || still()) return;
      timer = setTimeout(() => {
        at = (at + 1) % CYCLE.length;
        paint();
        wait();
      }, HOLD);
    };
    paint();
    if ("IntersectionObserver" in window)
      new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        wait();
      }).observe(field);
    document.addEventListener("visibilitychange", wait);
    new MutationObserver(wait).observe(root, {
      attributes: true,
      attributeFilter: ["data-motion"],
    });
  }
})();
