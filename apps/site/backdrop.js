// TussleTails website: the backdrop every page shares (docs/website.md,
// "The backdrop"). No libraries; everything reads without it.
//
// The game's nine element glyphs (apps/client/src/element-icons.ts;
// tests/unit/site.test.ts keeps them the same), each in its own --el-*
// colour, small, faint and hard-edged as Poster draws (no glow, no blur),
// rising slowly behind the page, and never across a word or a control
// (owner, 12 Dec):
// - where the page has margins beside its content column (desktops), in
//   those margins, on every page;
// - on narrower screens, on the home page only, inside each dark band, with
//   every block of words and every control masked out, so they drift only
//   through the gaps. The other pages (Support, Privacy, Account) have
//   none there: their text fills the screen.
//
// Built once here (and re-measured when the layout changes); backdrop.css
// moves the glyphs with transform alone, on the compositor, so no script
// runs per frame. The pause switch (site.js, on the home page) or the
// reader's kept choice, else the device's Reduce Motion, holds everything
// still: the still version.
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
  /** A layer of `n` rising glyphs. `xAt` picks each one's place across it
   *  (a share of its width); `rise` its seconds to cross. */
  function glyphs(n, cls, xAt, rise) {
    const layer = document.createElement("div");
    layer.className = cls;
    layer.setAttribute("aria-hidden", "true");
    let html = "";
    for (let i = 0; i < n; i++) {
      const el = names[i % names.length];
      const t = rise();
      html +=
        `<i style="--x:${(xAt() * 100).toFixed(1)}%;--s:${rnd(18, 36).toFixed(0)}px;` +
        `--a:${rnd(0.14, 0.26).toFixed(2)};--rise:${t.toFixed(0)}s;--at:-${rnd(0, t).toFixed(1)}s;` +
        `color:var(--el-${el})"><svg viewBox="0 0 24 24" fill="currentColor">${GLYPHS[el]}</svg></i>`;
    }
    layer.innerHTML = html;
    return layer;
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));
  /** Asleep (held where it is) while `awake` says no or the tab is hidden. */
  function sleepWhenAway(layer, target, awake, options) {
    let on = true;
    const sync = () =>
      layer.classList.toggle("is-asleep", !on || document.hidden);
    if ("IntersectionObserver" in window)
      new IntersectionObserver(([e]) => {
        on = awake(e);
        sync();
      }, options).observe(target);
    document.addEventListener("visibilitychange", sync);
  }
  root.classList.add("has-drift");

  /* ---------- Desktops: in the margins ---------- */
  // The content column: on site.css's pages it runs gutter to gutter
  // (.wrap's padding is the gutter); on legal.css's pages it is COLUMN wide.
  // backdrop.css masks the same column, and fades the glyphs out over the
  // 40 px nearest it, so a margin holds them only from MARGIN_MIN wide;
  // narrower, the home page has them in its bands instead (below). About
  // one glyph per 20,000 px² of margin, 4 to 20, fixed at load.
  const COLUMN = 1140;
  const MARGIN_MIN = 80;
  const wrap = document.querySelector(".wrap");
  const gap =
    (wrap
      ? parseFloat(getComputedStyle(wrap).paddingLeft)
      : (innerWidth - COLUMN) / 2) - 16;
  if (gap >= MARGIN_MIN) {
    const share = gap / innerWidth;
    const page = glyphs(
      clamp((2 * gap * innerHeight) / 20000, 4, 20),
      "drift is-edges",
      () => {
        const x = rnd(0.01, share - 0.01);
        return Math.random() < 0.5 ? x : 1 - x;
      },
      () => rnd(30, 60),
    );
    body.prepend(page);
    // Asleep while the yellow hero fills the screen: nothing behind it
    // shows.
    const hero = document.querySelector("main .hero, body > .hero");
    if (hero)
      sleepWhenAway(
        page,
        hero,
        (e) => {
          const view = e.rootBounds ? e.rootBounds.height : innerHeight;
          return e.intersectionRect.height < view - 4;
        },
        { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
      );
    return;
  }

  /* ---------- Narrower screens: in the home page's bands' gaps ---------- */
  const bands = [...document.querySelectorAll("main > .band, body > .foot")];
  if (!document.querySelector("main > .band")) return;
  // What a glyph must never cross: every element with words of its own,
  // every control and every picture, measured by layout (offsets, so a
  // scroll entrance caught half-way doesn't move the hole), with room round.
  const SOLID =
    "button, a, input, select, textarea, img, video, canvas, picture, [role=tab], .btn";
  const PAD = 16;
  function holes(band) {
    const out = [];
    for (const el of band.querySelectorAll("*")) {
      if (el.closest(".drift") || el instanceof SVGElement) continue;
      if (!el.offsetParent && getComputedStyle(el).position !== "fixed")
        continue; // hidden
      let words = el.matches(SOLID);
      if (!words)
        for (const n of el.childNodes)
          if (n.nodeType === 3 && n.nodeValue.trim()) {
            words = true;
            break;
          }
      if (!words) continue;
      let x = 0;
      let y = 0;
      let at = el;
      while (at && at !== band) {
        x += at.offsetLeft;
        y += at.offsetTop;
        at = at.offsetParent;
      }
      if (at !== band) {
        // Positioned against something outside the band: by its box.
        const r = el.getBoundingClientRect();
        const b = band.getBoundingClientRect();
        x = r.left - b.left;
        y = r.top - b.top;
      }
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) continue;
      out.push([x - PAD, y - PAD, w + 2 * PAD, h + 2 * PAD]);
    }
    // Drop holes inside other holes.
    return out.filter(
      (a, i) =>
        !out.some(
          (b, j) =>
            j !== i &&
            b[0] <= a[0] &&
            b[1] <= a[1] &&
            b[0] + b[2] >= a[0] + a[2] &&
            b[1] + b[3] >= a[1] + a[3] &&
            (b[2] * b[3] > a[2] * a[3] || j < i),
        ),
    );
  }
  /** Mask the band's glyphs: the whole band, less every hole. */
  function mask(band, layer) {
    const list = holes(band);
    const fill = "linear-gradient(#000,#000)";
    const images = [fill, ...list.map(() => fill)].join(",");
    const sizes = ["100% 100%", ...list.map((r) => `${r[2]}px ${r[3]}px`)];
    const places = ["0 0", ...list.map((r) => `${r[0]}px ${r[1]}px`)];
    const st = layer.style;
    for (const p of ["mask", "webkitMask"]) {
      st[`${p}Image`] = images;
      st[`${p}Size`] = sizes.join(",");
      st[`${p}Position`] = places.join(",");
      st[`${p}Repeat`] = "no-repeat";
    }
    // The whole band (top layer) minus the holes added together below it.
    st.maskComposite = ["subtract", ...list.map(() => "add")].join(",");
    st.webkitMaskComposite = [
      "source-out",
      ...list.map(() => "source-over"),
    ].join(",");
  }
  for (const band of bands) {
    const h = band.offsetHeight;
    // About one glyph per 25,000 px² of band, 4 to 16 (the holes hide
    // many); each rises at 14 to 28 px a second, so a tall band isn't
    // crossed in a rush.
    const layer = glyphs(
      clamp((band.offsetWidth * h) / 25000, 4, 16),
      "drift in-band",
      () => rnd(0.03, 0.97),
      () => Math.max(20, h / rnd(14, 28)),
    );
    band.append(layer);
    sleepWhenAway(layer, band, (e) => e.isIntersecting);
    let timer = 0;
    const again = (ms = 250) => {
      clearTimeout(timer);
      timer = setTimeout(() => mask(band, layer), ms);
    };
    mask(band, layer);
    if ("ResizeObserver" in window)
      new ResizeObserver(() => again()).observe(band);
    // A tab or a pick changes what is shown: measure once it has settled.
    band.addEventListener("click", () => again(600));
  }
  // Fonts change every word's size: measure again once they are in.
  document.fonts?.ready.then(() =>
    bands.forEach((band) => {
      const layer = band.querySelector(":scope > .drift");
      if (layer) mask(band, layer);
    }),
  );
})();
