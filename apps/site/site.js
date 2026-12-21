// TussleTails website: the small amount of behaviour the page has.
// Everything reads without it; this adds the pause switch for everything
// that moves, the skin loops (played only while on screen), the element
// filter, the champion panel (data/champions.json, made from the game's
// code), the raid and Shop pickers, and panel transitions (View
// Transitions where the browser has them). No libraries.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  root.classList.add("js");

  /* ---------- The page's language ---------- */
  // English is the page as written; a language's page (/<lang>/, written by
  // tools/site-i18n.ts) carries the script's own words in #site-lines and
  // sits a folder down (html[data-base] = "../"). T(english, { n })
  // gives the line in the page's language, English where it has none.
  const LINES = (() => {
    try {
      return JSON.parse($("#site-lines")?.textContent || "{}");
    } catch {
      return {};
    }
  })();
  const T = (en, params = {}) =>
    (LINES[en] ?? en).replace(/\{(\w+)\}/g, (all, k) =>
      k in params ? String(params[k]) : all,
    );
  const BASE = root.dataset.base || "";

  /* ---------- The phone's own way in: iPhone beta, Android install ---------- */
  // The hero offers the TestFlight beta on an iPhone or iPad (owner, 3 Dec
  // 2026), and on an Android phone the steps to install the game from Chrome
  // (owner, 21 Dec 2026), each in place of Meet the champions; every other
  // device keeps the page as it was. iPadOS reports a Mac, so a Mac with a
  // touch screen counts as an iPad.
  const ua = navigator.userAgent;
  const ios =
    /iP(hone|ad|od)/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = !ios && /Android/.test(ua);
  const showFor = (on, name) => {
    if (!on) return;
    document
      .querySelectorAll(`[data-${name}]`)
      .forEach((el) => (el.hidden = false));
    document
      .querySelectorAll(`[data-not-${name}]`)
      .forEach((el) => (el.hidden = true));
  };
  showFor(ios, "ios");
  showFor(android, "android");

  /* ---------- Motion: one switch for every loop (WCAG 2.2.2) ---------- */
  // Paused when the reader pressed pause, or when the device asks for less
  // motion and the reader hasn't pressed play. The choice is kept on this
  // device; without storage it lasts the visit.
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const KEY = "ea-site-motion";
  const saved = () => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  };
  let paused = (saved() ?? (calm.matches ? "paused" : "on")) === "paused";
  const videos = new Set();
  const seen = new WeakMap();
  const wanted = (v) =>
    !paused && !document.hidden && seen.get(v) && !v.closest("[hidden]");
  function syncVideos() {
    for (const v of videos) {
      if (wanted(v)) {
        if (v.paused)
          v.play().catch((e) => {
            // Low Power Mode and data savers refuse to start a loop on
            // their own: show the play button, which a tap can start.
            if (e && e.name === "NotAllowedError" && !paused) {
              paused = true;
              showMotion();
            }
          });
      } else if (!v.paused) v.pause();
    }
  }
  function showMotion() {
    root.dataset.motion = paused ? "paused" : "on";
    for (const b of $$("[data-motion-toggle]"))
      b.setAttribute(
        "aria-label",
        paused ? T("Play motion") : T("Pause motion"),
      );
    syncVideos();
  }
  const watch =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            for (const e of entries) seen.set(e.target, e.isIntersecting);
            syncVideos();
          },
          { rootMargin: "120px 0px" },
        )
      : null;
  const addVideo = (v) => {
    videos.add(v);
    if (watch) watch.observe(v);
    else seen.set(v, true);
  };
  $$(".stage video").forEach(addVideo);
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-motion-toggle]")) return;
    paused = !paused;
    try {
      localStorage.setItem(KEY, paused ? "paused" : "on");
    } catch {
      /* No storage: for this visit only. */
    }
    showMotion();
    turners.forEach((turn) => turn());
  });
  calm.addEventListener?.("change", () => {
    if (saved()) return;
    paused = calm.matches;
    showMotion();
  });
  document.addEventListener("visibilitychange", syncVideos);
  showMotion();

  /* ---------- Panel transitions ---------- */
  // document.startViewTransition where the browser has it (Chrome, Edge,
  // Safari 18, Firefox 144): the old and new look are captured and site.css
  // animates between them on the compositor. `kind` sets html[data-vt] so
  // site.css picks the animation; `named` are elements that take part only
  // in this transition (a name on them always would put them in every one).
  let vtToken = 0;
  const bar = $(".bar");
  // A phone with few cores or little memory swaps at once: a view
  // transition captures the page twice, which cost such phones frames.
  const lowEnd =
    (navigator.hardwareConcurrency || 8) <= 4 ||
    (navigator.deviceMemory || 8) <= 4;
  function transition(kind, update, named = []) {
    if (
      paused ||
      lowEnd ||
      typeof document.startViewTransition !== "function"
    ) {
      update();
      return Promise.resolve(false);
    }
    const token = ++vtToken;
    root.dataset.vt = kind;
    // The page's own content moving: the fixed bar takes part too, so the
    // moving panel stays under it, as on the page.
    if (kind === "filter") named = [...named, [bar, "bar"]];
    for (const [el, name] of named) el.style.viewTransitionName = name;
    const done = () => {
      for (const [el] of named) el.style.viewTransitionName = "";
      if (token === vtToken) delete root.dataset.vt;
    };
    try {
      const t = document.startViewTransition(update);
      t.finished.then(done, done);
      // A transition skipped by the next one (a quick second tap) rejects
      // `ready`: expected, not an error.
      t.ready.catch(() => {});
      return t.updateCallbackDone.then(
        () => true,
        () => false,
      );
    } catch {
      done();
      update();
      return Promise.resolve(false);
    }
  }
  const slash = (stage) => {
    if (!stage || paused) return;
    stage.classList.remove("slash");
    void stage.offsetWidth; // restart the cut
    stage.classList.add("slash");
  };

  /* ---------- Swapping pictures: decoded first, then a crossfade ----------
     (owner, 4 Dec: "switching between pictures goes black and isn't
     smooth"). Every stage that swaps one panel for another (the raid boss,
     the Shop's pieces, the Plaza's places, the pets, the dens, the tabs)
     waits for the next panel's pictures to be downloaded and decoded, so it
     never shows an empty frame, then lays it over the last and fades
     between them. A slow network waits at most a few seconds. */
  const decodeIn = (panel, ms = 4000) => {
    if (!panel) return Promise.resolve();
    const jobs = $$("img", panel).map((img) => {
      img.loading = "eager";
      return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    });
    for (const v of $$("video[poster]", panel))
      jobs.push(
        new Promise((done) => {
          const still = new Image();
          still.onload = still.onerror = done;
          still.src = v.poster;
        }),
      );
    return Promise.race([
      Promise.all(jobs),
      new Promise((done) => setTimeout(done, ms)),
    ]);
  };
  const FADE = 420;
  /** Show `to` over `from`, fading between them (at once when paused). */
  const crossfade = (from, to) => {
    if (from === to) return;
    for (const el of [from, to]) el?.classList.remove("leaving", "arriving");
    if (!from || paused) {
      if (from) from.hidden = true;
      to.hidden = false;
      return;
    }
    from.classList.add("leaving");
    to.hidden = false;
    to.classList.add("arriving");
    clearTimeout(from.fadeTimer);
    from.fadeTimer = setTimeout(() => {
      from.hidden = true;
      from.classList.remove("leaving");
      to.classList.remove("arriving");
    }, FADE);
  };

  /* ---------- Scroll reveals, where CSS can't drive them ---------- */
  if (
    !paused &&
    !(window.CSS && CSS.supports("animation-timeline: view()")) &&
    "IntersectionObserver" in window
  ) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const fold = innerHeight;
    $$(".head, .roster > li, .stores > li").forEach((el, i) => {
      if (el.getBoundingClientRect().top < fold) return;
      el.classList.add("reveal");
      el.style.setProperty("--d", `${(i % 6) * 60}ms`);
      io.observe(el);
    });
  }

  /* ---------- The bar marks the section on screen ---------- */
  const navLinks = $$('.nav a[href^="#"]');
  if (navLinks.length && "IntersectionObserver" in window) {
    const byId = new Map(navLinks.map((a) => [a.hash.slice(1), a]));
    const spy = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const a = byId.get(e.target.id);
          if (!a) continue;
          if (e.isIntersecting) {
            navLinks.forEach((l) => l.removeAttribute("aria-current"));
            a.setAttribute("aria-current", "true");
          } else if (a.getAttribute("aria-current")) {
            a.removeAttribute("aria-current");
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of byId.keys()) {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    }
  }

  /* ---------- Element filter: the cards move to their new places ---------- */
  const chips = $(".chips");
  const cards = $$(".roster > li");
  if (chips) {
    chips.hidden = false;
    chips.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-filter]");
      if (!chip) return;
      const f = chip.dataset.filter;
      const near = (el) => {
        const r = el.getBoundingClientRect();
        return r.bottom > -200 && r.top < innerHeight + 200;
      };
      // Only cards near the screen take part: fewer pictures to capture.
      const named = cards
        .filter((c) => !c.hidden && near(c))
        .map((c) => [
          c,
          `mon-${c.querySelector("[data-champion]").dataset.champion}`,
        ]);
      const shownAfter = cards.filter((c) => f === "all" || c.dataset.el === f);
      for (const c of shownAfter)
        if (!named.some(([n]) => n === c))
          named.push([
            c,
            `mon-${c.querySelector("[data-champion]").dataset.champion}`,
          ]);
      transition(
        "filter",
        () => {
          for (const c of $$("[data-filter]", chips))
            c.setAttribute("aria-pressed", String(c === chip));
          for (const card of cards)
            card.hidden = f !== "all" && card.dataset.el !== f;
        },
        named,
      );
    });
  }

  /* ---------- Raid bosses: pick one for the stage ---------- */
  const picks = $$(".raid-picks .pick");
  if (picks.length) {
    const panels = picks.map((d) => $(`#${d.getAttribute("aria-controls")}`));
    let raidStep = 0;
    const show = (i, focus = false) => {
      picks.forEach((d, j) => {
        d.setAttribute("aria-selected", String(i === j));
        d.tabIndex = i === j ? 0 : -1;
      });
      if (focus) picks[i].focus();
      const mine = ++raidStep;
      decodeIn(panels[i]).then(() => {
        if (mine !== raidStep) return;
        crossfade(
          panels.find((p) => !p.hidden && !p.classList.contains("leaving")),
          panels[i],
        );
      });
    };
    // A boss the reader is about to pick downloads before the tap.
    for (const [j, d] of picks.entries())
      for (const ev of ["pointerenter", "focus"])
        d.addEventListener(ev, () => decodeIn(panels[j]), { once: true });
    $(".raid-picks").addEventListener("click", (e) => {
      const d = e.target.closest(".pick");
      if (d && d.getAttribute("aria-selected") !== "true")
        show(picks.indexOf(d));
    });
    $(".raid-picks").addEventListener("keydown", (e) => {
      const i = picks.indexOf(document.activeElement);
      if (i < 0) return;
      const n = picks.length;
      const to = {
        ArrowRight: (i + 1) % n,
        ArrowLeft: (i + n - 1) % n,
        Home: 0,
        End: n - 1,
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      show(to, true);
    });
  }

  /* ---------- Turning pickers: pick one; they turn on their own ---------- */
  // The Shop spotlight and the Plaza's places: tabs over panels, the next
  // panel every few seconds while the picker is on screen, the page in view
  // and motion on; for good once the reader picks. A reader's pick cuts in
  // with a view transition; the turn on its own uses the CSS entrance, so it
  // never captures the page while the reader is scrolling past. `wrap` and
  // `name` are the panel's frame and its view-transition name; `shown`
  // runs as a panel comes on (`now`) and once it is in.
  const turners = [];
  const turning = ({ show, pickSel, shown = () => {} }) => {
    const picks = $$(pickSel, show);
    if (!picks.length) return;
    const box = picks[0].parentElement;
    const panels = picks.map((b) => $(`#${b.getAttribute("aria-controls")}`));
    const TURN = 7000;
    let at = 0;
    let timer = 0;
    let stopped = false;
    let visible = false;
    let step = 0;
    const pick = (i, focus = false) => {
      at = (i + panels.length) % panels.length;
      const to = panels[at];
      picks.forEach((b, j) => {
        b.setAttribute("aria-selected", String(j === at));
        b.tabIndex = j === at ? 0 : -1;
      });
      if (focus) picks[at].focus();
      const mine = ++step;
      decodeIn(to).then(() => {
        if (mine !== step) return;
        crossfade(
          panels.find((p) => !p.hidden && !p.classList.contains("leaving")),
          to,
        );
        shown(to, true);
        shown(to, false);
        // The one after it downloads while this one is on show.
        decodeIn(panels[(at + 1) % panels.length]);
      });
    };
    for (const [j, b] of picks.entries())
      for (const ev of ["pointerenter", "focus"])
        b.addEventListener(ev, () => decodeIn(panels[j]), { once: true });
    const turn = () => {
      const on = visible && !document.hidden && !paused && !stopped;
      clearInterval(timer);
      timer = 0;
      show.classList.toggle("turning", on);
      if (!on) return;
      show.style.setProperty("--turn-ms", `${TURN}ms`);
      // The next one is ready before its turn.
      decodeIn(panels[(at + 1) % panels.length]);
      timer = setInterval(() => {
        pick(at + 1, false);
        // Restart the bar under the new one.
        show.classList.remove("turning");
        void show.offsetWidth;
        show.classList.add("turning");
      }, TURN);
    };
    const stop = () => {
      stopped = true;
      turn();
    };
    turners.push(turn);
    if ("IntersectionObserver" in window)
      new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
        turn();
      }).observe(show);
    document.addEventListener("visibilitychange", turn);
    box.addEventListener("click", (e) => {
      const b = e.target.closest(pickSel);
      if (!b) return;
      stop();
      if (b.getAttribute("aria-selected") !== "true") pick(picks.indexOf(b));
    });
    box.addEventListener("keydown", (e) => {
      const i = picks.indexOf(document.activeElement);
      if (i < 0) return;
      const to = {
        ArrowRight: i + 1,
        ArrowLeft: i - 1,
        Home: 0,
        End: picks.length - 1,
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      stop();
      pick(to, true);
    });
  };
  // Each Shop stage (skins, heritage sets) and each picture stage (the
  // Plaza's places, the pets, the dens).
  for (const shopShow of $$(".shop-show"))
    turning({
      show: shopShow,
      pickSel: ".shop-pick",
      // The look's loop plays as it comes on, and its stage slashes in.
      shown: (panel, now) => (now ? syncVideos() : slash($(".stage", panel))),
    });
  for (const plazaShow of $$(".plaza-show"))
    turning({
      show: plazaShow,
      pickSel: ".plaza-pick",
    });

  /* ---------- Tabs: Ways to play and the Shop ---------- */
  // A row of tabs over panels (owner, 4 Dec: one band for every mode, one
  // stage for the Shop). A link to a panel's id (#pets, #raids, the hero's
  // New strip) opens its tab and brings the tabs into view.
  const tabOf = new Map();
  for (const row of $$(".tabs")) {
    const tabs = $$("[role=tab]", row);
    let tabStep = 0;
    const panelOf = (o) =>
      document.getElementById(o.getAttribute("aria-controls"));
    const select = (t, focus = false) => {
      for (const o of tabs) {
        const on = o === t;
        o.setAttribute("aria-selected", String(on));
        o.tabIndex = on ? 0 : -1;
      }
      if (focus) t.focus();
      const mine = ++tabStep;
      // Only the first picture of the panel need be ready: the one on show.
      const into = panelOf(t);
      const first = into?.querySelector(
        ".raid:not([hidden]), .spot:not([hidden]), .plaza-scene:not([hidden]), .way-art, .cup-board",
      );
      return decodeIn(first || into).then(() => {
        if (mine !== tabStep) return;
        for (const o of tabs) {
          const panel = panelOf(o);
          if (!panel) continue;
          const on = o === t;
          panel.hidden = !on;
          panel.classList.remove("enter");
          if (on && !paused) {
            void panel.offsetWidth; // restart the entrance
            panel.classList.add("enter");
          }
        }
        syncVideos();
      });
    };
    for (const o of tabs)
      for (const ev of ["pointerenter", "focus"])
        o.addEventListener(
          ev,
          () => {
            const panel = panelOf(o);
            decodeIn(
              panel?.querySelector(
                ".raid:not([hidden]), .spot:not([hidden]), .plaza-scene:not([hidden]), .way-art",
              ) || panel,
            );
          },
          { once: true },
        );
    for (const t of tabs)
      tabOf.set(t.getAttribute("aria-controls"), [t, select, row]);
    row.addEventListener("click", (e) => {
      const t = e.target.closest("[role=tab]");
      if (t && t.getAttribute("aria-selected") !== "true") select(t);
    });
    row.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const n = tabs.length;
      const to = {
        ArrowRight: (i + 1) % n,
        ArrowLeft: (i + n - 1) % n,
        Home: 0,
        End: n - 1,
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select(tabs[to], true);
    });
  }
  const openTab = (id) => {
    const hit = tabOf.get(id);
    if (!hit) return false;
    const [t, select, row] = hit;
    select(t);
    row.scrollIntoView({
      block: "start",
      behavior: paused ? "instant" : "smooth",
    });
    return true;
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (openTab(a.hash.slice(1))) {
      e.preventDefault();
      history.replaceState(null, "", a.hash);
    }
  });
  if (location.hash) openTab(location.hash.slice(1));

  /* ---------- Hero gallery: the loading paintings in turn ---------- */
  // The hero painting first, then the game's other loading paintings, one
  // every few seconds while the hero is on screen, the page in view and
  // motion on. A painting is downloaded only just before its turn (its
  // data-src/data-srcset become real), and shown only once it has decoded,
  // so a slow phone never fades into an empty frame. Previous and next (or
  // a swipe) step at once and start the wait again.
  const heroArt = $(".hero-art");
  const heroSlides = heroArt ? $$(".hero-slide", heroArt) : [];
  if (heroSlides.length > 1) {
    const HOLD = 6500;
    const atLabel = $(".hero-at", heroArt);
    $(".hero-of", heroArt).textContent = String(heroSlides.length);
    let at = 0;
    let timer = 0;
    let visible = true;
    let step = 0; // the latest step, so a late decode can't jump back
    const fetchSlide = (slide) => {
      if (slide.ready) return slide.ready;
      for (const el of $$("[data-srcset]", slide)) {
        el.srcset = el.dataset.srcset;
        el.removeAttribute("data-srcset");
      }
      const img = $("img", slide);
      if (img.dataset.src) {
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
      }
      slide.ready = (img.decode ? img.decode() : Promise.resolve()).catch(
        () => {},
      );
      return slide.ready;
    };
    const wait = () => {
      clearTimeout(timer);
      timer = 0;
      const on = visible && !document.hidden && !paused;
      heroArt.classList.remove("turning");
      if (!on) return;
      heroArt.style.setProperty("--turn-ms", `${HOLD}ms`);
      void heroArt.offsetWidth; // restart the bar
      heroArt.classList.add("turning");
      timer = setTimeout(() => go(at + 1), HOLD);
    };
    const go = (to) => {
      const n = heroSlides.length;
      const next = ((to % n) + n) % n;
      if (next === at) return;
      const mine = ++step;
      fetchSlide(heroSlides[next]).then(() => {
        if (mine !== step) return;
        const from = heroSlides[at];
        const into = heroSlides[next];
        for (const sl of heroSlides) sl.classList.remove("was-on");
        from.classList.remove("is-on");
        from.classList.add("was-on");
        from.setAttribute("aria-hidden", "true");
        into.removeAttribute("aria-hidden");
        void into.offsetWidth; // start its fade and drift afresh
        into.classList.add("is-on");
        at = next;
        atLabel.textContent = String(at + 1);
        // The next one downloads while this one is on show.
        fetchSlide(heroSlides[(at + 1) % n]);
        setTimeout(() => {
          if (mine === step) from.classList.remove("was-on");
        }, 1200);
        wait();
      });
    };
    turners.push(wait);
    if ("IntersectionObserver" in window)
      new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
        // The embers and light (polish.css) sleep off screen.
        heroArt.classList.toggle("in-view", visible);
        wait();
      }).observe(heroArt);
    document.addEventListener("visibilitychange", wait);
    heroArt.addEventListener("click", (e) => {
      const b = e.target.closest(".hero-step");
      if (b) go(at + Number(b.dataset.turn));
    });
    // A sideways swipe on the painting steps too; an upright one scrolls.
    let x0 = null;
    let y0 = 0;
    heroArt.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" || e.target.closest("button")) return;
      x0 = e.clientX;
      y0 = e.clientY;
    });
    heroArt.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      const dy = e.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5)
        go(at + (dx < 0 ? 1 : -1));
    });
    heroArt.addEventListener("pointercancel", () => (x0 = null));
    // The second painting comes once the page has loaded, never before the
    // hero, so it doesn't slow the first paint.
    const warm = () => setTimeout(() => fetchSlide(heroSlides[1]), 600);
    if (document.readyState === "complete") warm();
    else addEventListener("load", warm, { once: true });
    wait();
  }

  /* ---------- Champion select ---------- */
  // The roster is a fighting game's select screen (owner, 18 Dec: "A kết
  // hợp C"): a card picks its champion and the stage and details under the
  // cards show them. The first champion (or the one a link names) is on
  // show from the start; its loop plays only while on screen.
  const dialog = $("#champ");
  if (!dialog) return;
  const video = $("#champ-video");
  addVideo(video);
  // The corner's "back to top" (to-top.js) would sit on the stage's skill
  // tabs on a narrow screen; it steps aside while the select screen shows.
  // A phone lays #champ out as display: contents (it has no box), so its
  // stage and its details are watched themselves.
  cornerStepsAside(
    "is-picking",
    dialog.querySelectorAll(".champ-stage, .champ-info"),
  );
  // It steps aside the same way while any row of tabs is in the bottom
  // fifth of the window, where it sits: on a phone it lay over the Shop's
  // "Dens" tab while Ways to play was being read (20 Dec).
  cornerStepsAside(
    "is-on-tabs",
    document.querySelectorAll('[role="tablist"]'),
    "-80% 0px 0px 0px",
  );
  /**
   * Set `className` on the page while any of `parts` is in the window
   * (shrunk by `rootMargin`); site.css hides the corner's button under it.
   */
  function cornerStepsAside(className, parts, rootMargin = "0px") {
    if (!("IntersectionObserver" in window)) return;
    const onScreen = new Set();
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target);
        root.classList.toggle(className, onScreen.size > 0);
      },
      { rootMargin },
    );
    for (const part of parts) watch.observe(part);
  }
  let data = null;
  let loading = null;
  let current = -1;
  let tab = 0;
  const load = () =>
    // Relative on purpose: a language's page (/<lang>/) reads its own
    // translated copy (site-i18n.ts writes /<lang>/data/champions.json).
    (loading ??= fetch("data/champions.json")
      .then((r) => r.json())
      .then((d) => (data = d)));
  // Warm the data once the page is idle, so the first tap opens at once.
  (window.requestIdleCallback || setTimeout)(() => load().catch(() => {}), {
    timeout: 3000,
  });

  const STATUS = {
    burn: T("Burns"),
    paralysis: T("Paralyzes"),
    slow: T("Slows"),
    stun: T("Stuns"),
    freeze: T("Freezes"),
    silence: T("Silences"),
    root: T("Roots"),
    blind: T("Blinds"),
    confuse: T("Confuses"),
    taunt: T("Taunts"),
    leash: T("Leashes"),
    grounded: T("Grounds"),
  };
  const RARITY = {
    mythical: T("Mythical"),
    legendary: T("Legendary"),
    epic: T("Epic"),
    rare: T("Rare"),
    common: T("Common"),
  };
  // What each loop plays (the fitting room's showcase, skins.spec.ts).
  const PLAYS = {
    mythical: T("casting its ultimate at Stage III"),
    legendary: T("playing its victory"),
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const range = (key) => {
    const v = data.map((c) => c[key]);
    return [Math.min(...v), Math.max(...v)];
  };
  const reachWord = (r) =>
    r <= 200 ? T("Close") : r <= 500 ? T("Mid") : T("Long");

  const skillIcon = (m, cls) => {
    const img = el("img", cls);
    img.src = `${BASE}img/skills/${m.icon}.svg`;
    img.alt = "";
    img.width = img.height = 128;
    img.decoding = "async";
    return img;
  };

  function moves(c) {
    return [
      { slot: T("Basic"), basic: true, ...c.basic },
      ...c.skills.map((s, i) => ({ slot: T("Skill {n}", { n: i + 1 }), ...s })),
      { slot: T("Ultimate"), ult: true, ...c.ultimate },
    ];
  }

  function showMove(c, i) {
    tab = i;
    const list = moves(c);
    $$("#champ-tabs [role=tab]").forEach((t, j) => {
      t.setAttribute("aria-selected", String(j === i));
      t.tabIndex = j === i ? 0 : -1;
    });
    const m = list[i];
    const box = $("#champ-move");
    box.replaceChildren();
    box.setAttribute("aria-labelledby", `champ-tab-${i}`);
    // The move's own icon, as the game draws it (img/skills/, gen-data.ts).
    const head = el("div", "move-head");
    const titles = el("div", "move-titles");
    titles.append(el("p", "move-slot", m.slot), el("h4", "move-name", m.name));
    head.append(skillIcon(m, "move-icon"), titles);
    box.append(head, el("p", "move-desc", m.description));
    const facts = el("ul", "move-facts");
    if (m.damage) facts.append(el("li", "", T("{n} damage", { n: m.damage })));
    if (m.interval)
      facts.append(el("li", "", T("every {n}s", { n: m.interval })));
    if (m.cooldown && !m.ult)
      facts.append(el("li", "", T("{n}s cooldown", { n: m.cooldown })));
    if (m.ult) facts.append(el("li", "", T("Charges from the ultimate meter")));
    if (m.status && STATUS[m.status])
      facts.append(el("li", "", STATUS[m.status]));
    if (facts.children.length) box.append(facts);
    box.classList.remove("pop");
    void box.offsetWidth; // restart the entrance (only on a tab change)
    box.classList.add("pop");
  }

  // The look on the stage: the loop of the fitting room playing it.
  function wear(c, skin) {
    const name = skin ? skin.id : c.id;
    const show = $("#champ-show");
    show.className = `stage${skin ? ` r-${skin.rarity}` : ""}`;
    video.poster = `${BASE}img/skins/${name}.webp`;
    // The loop starts after the swap's frame, not in it (its first fetch
    // and decode cost that frame on a slow phone); the poster shows first.
    const loop = `${BASE}media/skins/${name}.mp4`;
    clearTimeout(wear.later);
    wear.later = setTimeout(() => {
      video.src = loop;
      syncVideos();
    }, 120);
    video.setAttribute(
      "aria-label",
      skin
        ? T("{name} in {skin}, {plays}", {
            name: c.name,
            skin: skin.name,
            plays: PLAYS[skin.rarity] ?? T("in the game's fitting room"),
          })
        : T(
            "{name}, the Classic look, playing its entrance and then its victory",
            {
              name: c.name,
            },
          ),
    );
    const look = $("#champ-look");
    look.replaceChildren(
      el("b", "", skin ? RARITY[skin.rarity] : T("Classic")),
      document.createTextNode(skin ? skin.name : c.name),
    );
    $$("#champ-skins button").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.look === name)),
    );
    syncVideos();
  }

  function render(i, { quiet = false } = {}) {
    current = (i + data.length) % data.length;
    const c = data[current];
    dialog.style.setProperty("--el", `var(--el-${c.elementId})`);
    $("#champ-big").textContent = c.name;
    $("#champ-el").textContent = c.element;
    $("#champ-name").textContent = c.name;
    $("#champ-role").textContent = c.role;
    $("#champ-desc").textContent = c.description;

    const stats = $("#champ-stats");
    stats.replaceChildren();
    for (const [label, key, text] of [
      [T("Health"), "health", c.health],
      [T("Speed"), "speed", c.speed],
      [T("Reach"), "reach", `${reachWord(c.reach)} · ${c.reach}`],
    ]) {
      const [lo, hi] = range(key);
      const share = 0.18 + (0.82 * (c[key] - lo)) / (hi - lo || 1);
      const row = el("div", "stat");
      const bar = el("span", "meter");
      bar.style.setProperty("--v", share.toFixed(3));
      bar.setAttribute("aria-hidden", "true");
      row.append(el("dt", "", label), el("dd", "", String(text)), bar);
      stats.append(row);
    }
    const passive = $("#champ-passive");
    passive.hidden = !c.passive;
    passive.textContent = c.passive
      ? T("Passive: {text}", { text: c.passive })
      : "";

    const tabs = $("#champ-tabs");
    tabs.replaceChildren();
    moves(c).forEach((m, j) => {
      const t = el("button", m.ult ? "mv ult" : "mv");
      t.type = "button";
      t.id = `champ-tab-${j}`;
      t.setAttribute("role", "tab");
      t.setAttribute("aria-controls", "champ-move");
      t.append(
        skillIcon(m, "mv-i"),
        el("span", "mv-k", m.ult ? T("Ult") : m.basic ? T("Basic") : String(j)),
        el("span", "mv-n", m.name),
      );
      t.addEventListener("click", () => showMove(c, j));
      tabs.append(t);
    });
    showMove(c, 0);

    // The skins: Classic first, then the featured ones (rarest first),
    // each a still of its own loop.
    const skins = $("#champ-skins");
    skins.replaceChildren();
    const looks = [null, ...c.skins];
    for (const s of looks) {
      const li = el("li");
      const b = el("button", s ? `skin r-${s.rarity}` : "skin");
      b.type = "button";
      b.dataset.look = s ? s.id : c.id;
      b.title = s ? `${s.name} (${RARITY[s.rarity]})` : T("Classic");
      b.setAttribute("aria-pressed", "false");
      b.append(
        Object.assign(new Image(), {
          src: `${BASE}img/skins/${s ? s.id : c.id}-thumb.webp`,
          alt: "",
          width: 384,
          height: 384,
          decoding: "async",
        }),
        el(
          "span",
          "skin-n",
          s ? `${s.name}, ${RARITY[s.rarity]}` : T("Classic"),
        ),
      );
      b.addEventListener("click", () => {
        if (b.getAttribute("aria-pressed") === "true") return;
        transition("look", () => wear(c, s)).then(() =>
          slash($("#champ-show")),
        );
      });
      li.append(b);
      skins.append(li);
    }
    $("#champ-count").textContent = T(
      "Showing {shown} of {total} skins · see them all in the Shop",
      {
        shown: c.skins.length,
        total: c.skinCount,
      },
    );
    wear(c, null);
    // Their element's colour washes over the stage (polish.css).
    const stage = $(".champ-stage");
    if (!paused && stage.animate)
      stage.animate(
        [{ opacity: 0 }, { opacity: 0.55, offset: 0.3 }, { opacity: 0 }],
        {
          duration: 700,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          pseudoElement: "::after",
        },
      );
    $$(".roster [data-champion]").forEach((a) => {
      if (a.dataset.champion === c.id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    // The next and previous champions' posters and thumbnails, fetched while
    // the page is idle, so their swap draws from the cache.
    (window.requestIdleCallback || setTimeout)(() => {
      for (const n of [
        data[(current + 1) % data.length],
        data[(current + data.length - 1) % data.length],
      ])
        for (const s of [null, ...n.skins]) {
          new Image().src = `${BASE}img/skins/${s ? s.id : n.id}-thumb.webp`;
          if (!s) new Image().src = `${BASE}img/skins/${n.id}.webp`;
        }
    });
    if (!quiet && location.hash !== `#champion-${c.id}`)
      history.replaceState(null, "", `#champion-${c.id}`);
  }

  // Bring the stage into view when it is off screen (a link from the New
  // strip or elsewhere, or a card picked below it on a phone).
  function reveal() {
    const stage = $(".champ-stage");
    const r = stage.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.6)
      stage.scrollIntoView({
        block: "start",
        behavior: paused ? "auto" : "smooth",
      });
  }

  async function select(id, { show = false } = {}) {
    try {
      await load();
    } catch {
      return false; // no data: the cards stay as they are
    }
    const i = data.findIndex((c) => c.id === id);
    if (i < 0) return false;
    if (i !== current)
      await transition(i > current ? "next" : "prev", () => render(i));
    if (show) reveal();
    return true;
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-champion]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    void select(a.dataset.champion, { show: true });
  });
  dialog.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    if (step) {
      const by = Number(step.dataset.step);
      transition(by > 0 ? "next" : "prev", () => render(current + by));
    }
  });
  dialog.addEventListener("keydown", (e) => {
    const inTabs = e.target.closest?.("#champ-tabs");
    if (inTabs && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      const n = $$("#champ-tabs [role=tab]").length;
      showMove(
        data[current],
        (tab + (e.key === "ArrowRight" ? 1 : -1) + n) % n,
      );
      $("#champ-tabs [aria-selected=true]").focus();
    }
  });
  // A shared link straight to a champion (#champion-voltkit) shows them;
  // otherwise the first champion is on show once the data is in.
  const deep = location.hash.match(/^#champion-([a-z]+)$/);
  load()
    .then(() => {
      const i = deep ? data.findIndex((c) => c.id === deep[1]) : -1;
      render(Math.max(i, 0), { quiet: !deep });
      if (deep && i >= 0) reveal();
    })
    .catch(() => {});
})();
