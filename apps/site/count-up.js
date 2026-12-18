// TussleTails website: the numbers that count up (owner, 18 Dec: "nhiều
// animation hiện đại"). Each [data-count] holds its real number in the page,
// so it reads right without the script and to a screen reader; when it first
// comes into view it counts from 0 to that number over 0.9 s, changing only
// its own text (no layout read). A paused page (html[data-motion="paused"],
// site.js) shows the number as it is.
(() => {
  const els = document.querySelectorAll("[data-count]");
  if (!els.length || !("IntersectionObserver" in window)) return;
  const paused = () => document.documentElement.dataset.motion === "paused";
  const ease = (t) => 1 - (1 - t) ** 3;

  function run(el) {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end) || paused()) return;
    el.setAttribute("aria-label", String(end));
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 900);
      el.textContent = String(Math.round(end * ease(t)));
      if (t < 1) requestAnimationFrame(step);
      else el.removeAttribute("aria-label");
    };
    requestAnimationFrame(step);
  }

  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        seen.unobserve(e.target);
        run(e.target);
      }
    },
    { threshold: 1 },
  );
  els.forEach((el) => seen.observe(el));
})();
